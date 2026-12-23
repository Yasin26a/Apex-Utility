// Cloudflare Pages Function: POST /api/metadata
// Accepts sampled preview frames from /tools/stock-metadata-studio (never full videos),
// validates method & payload, applies hash+preset caching (KV or Cache API) + rate limiting,
// and returns strict JSON { title, description, keywords, category, ... } with CORS headers.

interface KVLikeNamespace {
  get(key: string): Promise<string | null>;
  put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
}

interface Env {
  GEMINI_API_KEY?: string;
  METADATA_CACHE?: KVLikeNamespace;
}

interface PagesContext {
  request: Request;
  env: Env;
  waitUntil?(promise: Promise<unknown>): void;
}

interface MetadataPayload {
  title: string;
  description: string;
  keywords: string[];
  category: string;
  suggestedCategory: string;
  reviewNote: string;
  cached: boolean;
  source: 'cf-ai' | 'cf-kv-cache' | 'cf-edge-cache';
  hash: string;
}

const ALLOWED_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_FRAME_COUNT = 6;
const MAX_SINGLE_FRAME_BYTES = 350 * 1024;
const MAX_TOTAL_FRAME_BYTES = 2 * 1024 * 1024;
const CACHE_TTL_SECONDS = 6 * 60 * 60; // 6 hours
const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const RATE_LIMIT_MAX_PER_MIN = 12;

const isolateRateLimit = new Map<string, number[]>();

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Max-Age': '86400',
};

function jsonResponse(
  body: Record<string, unknown>,
  status = 200,
  extraHeaders: Record<string, string> = {}
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...CORS_HEADERS,
      ...extraHeaders,
    },
  });
}

function estimateBase64Bytes(base64: string): number {
  const clean = base64.replace(/=+$/, '');
  return Math.floor((clean.length * 3) / 4);
}

async function sha256Hex(input: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function normalizeKeywords(raw: unknown): string[] {
  const items = Array.isArray(raw)
    ? raw
    : typeof raw === 'string'
      ? raw.split(/[,\n;]+/)
      : [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of items) {
    if (typeof item !== 'string') continue;
    const clean = item.trim().toLowerCase().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, ' ');
    if (!clean || clean.length < 2 || seen.has(clean)) continue;
    seen.add(clean);
    out.push(clean);
    if (out.length >= 50) break;
  }
  return out;
}

function sanitizeTitle(raw: unknown): string {
  return String(raw || '')
    .replace(/[,;:"'!?@#$%^&*()=+[\]{}|\\/<>~`]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 70);
}

function getEdgeCache(): Cache | null {
  try {
    const cfCaches = (globalThis as { caches?: { default?: Cache } }).caches;
    return cfCaches?.default ?? null;
  } catch {
    return null;
  }
}

async function checkRateLimit(clientIp: string, env: Env): Promise<{ allowed: boolean; retryAfter: number }> {
  const now = Date.now();
  const recent = (isolateRateLimit.get(clientIp) || []).filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
  if (recent.length >= RATE_LIMIT_MAX_PER_MIN) {
    const retryAfter = Math.max(1, Math.ceil((RATE_LIMIT_WINDOW_MS - (now - recent[0])) / 1000));
    return { allowed: false, retryAfter };
  }

  // Optional distributed KV counter when METADATA_CACHE KV is bound
  if (env.METADATA_CACHE) {
    try {
      const bucket = Math.floor(now / RATE_LIMIT_WINDOW_MS);
      const rlKey = `rl:${clientIp}:${bucket}`;
      const existing = Number((await env.METADATA_CACHE.get(rlKey)) || '0');
      if (existing >= RATE_LIMIT_MAX_PER_MIN) {
        return { allowed: false, retryAfter: 30 };
      }
      await env.METADATA_CACHE.put(rlKey, String(existing + 1), { expirationTtl: 120 });
    } catch {
      // Fail open to isolate window if KV write limit is hit
    }
  }

  recent.push(now);
  isolateRateLimit.set(clientIp, recent);
  return { allowed: true, retryAfter: 0 };
}

export async function onRequest(context: PagesContext): Promise<Response> {
  const { request, env } = context;
  const method = request.method.toUpperCase();

  if (method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  if (method !== 'POST') {
    return jsonResponse(
      {
        error: `Method ${method} not allowed on /api/metadata. Use POST with JSON body.`,
        code: 'METHOD_NOT_ALLOWED',
        endpoint: '/api/metadata',
      },
      405,
      { Allow: 'POST, OPTIONS' }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return jsonResponse({ error: 'Invalid JSON request body.', code: 'INVALID_JSON' }, 400);
  }

  const rawFrames = body.frames;
  if (!Array.isArray(rawFrames) || rawFrames.length === 0 || rawFrames.length > MAX_FRAME_COUNT) {
    return jsonResponse(
      { error: `Provide between 1 and ${MAX_FRAME_COUNT} lightweight preview frames.`, code: 'INVALID_FRAMES' },
      400
    );
  }

  const parsedFrames: Array<{ mime_type: string; data: string }> = [];
  let totalBytes = 0;

  for (const frame of rawFrames) {
    if (typeof frame !== 'string' || frame.length < 32) {
      return jsonResponse({ error: 'Each frame must be a valid base64 image string.', code: 'INVALID_FRAME' }, 400);
    }

    let mimeType = 'image/jpeg';
    let base64Data = frame.trim();
    const match = base64Data.match(/^data:([^;]+);base64,(.+)$/s);
    if (match) {
      mimeType = match[1].toLowerCase().trim();
      base64Data = match[2].replace(/\s+/g, '');
    }

    if (!ALLOWED_MIMES.has(mimeType)) {
      return jsonResponse({ error: 'Only JPEG, PNG, or WebP frames are allowed.', code: 'UNSUPPORTED_MIME' }, 400);
    }

    if (!/^[A-Za-z0-9+/]+={0,2}$/.test(base64Data)) {
      return jsonResponse({ error: 'Malformed base64 frame payload.', code: 'INVALID_BASE64' }, 400);
    }

    const byteLen = estimateBase64Bytes(base64Data);
    if (byteLen > MAX_SINGLE_FRAME_BYTES) {
      return jsonResponse({ error: 'A preview frame exceeds the 350 KB limit.', code: 'FRAME_TOO_LARGE' }, 413);
    }

    totalBytes += byteLen;
    if (totalBytes > MAX_TOTAL_FRAME_BYTES) {
      return jsonResponse({ error: 'Combined frame payload exceeds the 2 MB limit.', code: 'PAYLOAD_TOO_LARGE' }, 413);
    }

    parsedFrames.push({ mime_type: mimeType, data: base64Data });
  }

  const rawPreset = typeof body.preset === 'string' ? body.preset.toLowerCase() : 'adobe-stock';
  const safePreset = ['adobe-stock', 'shutterstock', 'vecteezy'].includes(rawPreset) ? rawPreset : 'adobe-stock';

  const suppliedHash =
    typeof body.hash === 'string' && /^[a-f0-9_-]{8,128}$/i.test(body.hash)
      ? body.hash.toLowerCase()
      : typeof body.frameHash === 'string' && /^[a-f0-9_-]{8,128}$/i.test(body.frameHash)
        ? body.frameHash.toLowerCase()
        : '';

  const baseHash = suppliedHash
    ? await sha256Hex(`${suppliedHash}|${safePreset}`)
    : await sha256Hex(`${safePreset}|${parsedFrames.map((f) => `${f.mime_type}:${f.data.slice(0, 512)}:${f.data.length}`).join('|')}`);

  const cacheKey = `meta:${baseHash}:${safePreset}`;

  // 1. Check Cloudflare KV cache if bound
  if (env.METADATA_CACHE) {
    try {
      const kvHit = await env.METADATA_CACHE.get(cacheKey);
      if (kvHit) {
        const parsedHit = JSON.parse(kvHit) as Omit<MetadataPayload, 'cached' | 'source' | 'hash'>;
        return jsonResponse({
          ...parsedHit,
          category: parsedHit.category || parsedHit.suggestedCategory || '',
          suggestedCategory: parsedHit.suggestedCategory || parsedHit.category || '',
          cached: true,
          source: 'cf-kv-cache',
          hash: baseHash,
        });
      }
    } catch {
      // Proceed on cache read failure
    }
  }

  // 2. Check Cloudflare Cache API (zero-config cross-request edge cache)
  const edgeCache = getEdgeCache();
  const edgeCacheUrl = new Request(`https://cache.apexutility.live/api/metadata/${encodeURIComponent(cacheKey)}`, {
    method: 'GET',
  });
  if (edgeCache) {
    try {
      const hit = await edgeCache.match(edgeCacheUrl);
      if (hit) {
        const parsedHit = (await hit.json()) as Omit<MetadataPayload, 'cached' | 'source' | 'hash'>;
        return jsonResponse({
          ...parsedHit,
          category: parsedHit.category || parsedHit.suggestedCategory || '',
          suggestedCategory: parsedHit.suggestedCategory || parsedHit.category || '',
          cached: true,
          source: 'cf-edge-cache',
          hash: baseHash,
        });
      }
    } catch {
      // Proceed on cache API miss/error
    }
  }

  // 3. Enforce per-IP rate limiting before calling upstream Gemini API
  const clientIp =
    request.headers.get('cf-connecting-ip') ||
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    'unknown';
  const rateCheck = await checkRateLimit(clientIp, env);
  if (!rateCheck.allowed) {
    return jsonResponse(
      {
        error: 'Rate limit reached on /api/metadata. Wait briefly, use your session BYO API key, or keep the local draft.',
        code: 'RATE_LIMITED',
        retryAfterSeconds: rateCheck.retryAfter,
        fallbackSuggested: true,
      },
      429,
      { 'Retry-After': String(rateCheck.retryAfter) }
    );
  }

  const apiKey = env.GEMINI_API_KEY;
  if (!apiKey) {
    return jsonResponse(
      {
        error: 'GEMINI_API_KEY is not configured on /api/metadata. Set it in Cloudflare secrets or use your session-only BYO API key.',
        code: 'KEY_UNAVAILABLE',
        endpoint: '/api/metadata',
        fallbackSuggested: true,
      },
      503
    );
  }

  const rawFilename =
    typeof body.filename === 'string'
      ? body.filename
      : typeof body.fileName === 'string'
        ? body.fileName
        : 'video';
  const safeFilename = rawFilename.slice(0, 160).replace(/[\r\n]/g, ' ');

  const rawDuration = typeof body.duration === 'number' ? body.duration : body.durationSec;
  const safeDuration =
    typeof rawDuration === 'number' && Number.isFinite(rawDuration) && rawDuration > 0
      ? `${rawDuration.toFixed(1)}s`
      : 'unknown duration';

  const safeDimensions =
    typeof body.width === 'number' && typeof body.height === 'number' && body.width > 0 && body.height > 0
      ? `${Math.round(body.width)}x${Math.round(body.height)}`
      : typeof body.dimensions === 'string'
        ? body.dimensions.slice(0, 40)
        : 'unknown resolution';

  const promptText = `You are a commercial stock footage metadata specialist.
Analyze these ${parsedFrames.length} chronological preview frames from "${safeFilename}" (${safeDimensions}, ${safeDuration}) for ${safePreset}.
Return strict JSON with keys:
- "title": plain text only, NO commas or special symbols, max 70 characters.
- "description": 1 factual sentence between 25 and 185 characters describing visible subjects, framing/motion, lighting, and setting.
- "keywords": array of 20 to 35 unique lowercase keywords ordered most important first. NO brand names, NO trademarks, NO filler words ("4k", "hd", "stock", "video", "footage", "royalty free", "best").
- "category": single short category name (e.g. Nature, Business, Technology, Lifestyle, Food and drink, Travel, Abstract).
- "reviewNote": brief reminder ONLY if recognizable people, private property, logos/trademarks, or editorial scenes appear; otherwise "".`;

  const parts: Array<Record<string, unknown>> = parsedFrames.map((f) => ({
    inline_data: { mime_type: f.mime_type, data: f.data },
  }));
  parts.push({ text: promptText });

  try {
    const upstreamRes = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-helium:generateContent',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          contents: [{ parts }],
          generationConfig: { responseMimeType: 'application/json' },
        }),
      }
    );

    if (upstreamRes.status === 429) {
      return jsonResponse(
        {
          error: 'AI quota or rate limit reached upstream. Use your session-only BYO key or local draft.',
          code: 'RATE_LIMITED',
          retryAfterSeconds: 30,
          fallbackSuggested: true,
        },
        429,
        { 'Retry-After': '30' }
      );
    }

    if (!upstreamRes.ok) {
      return jsonResponse(
        {
          error: `Upstream AI service returned HTTP ${upstreamRes.status} on /api/metadata.`,
          code: 'UPSTREAM_ERROR',
          endpoint: '/api/metadata',
          fallbackSuggested: true,
        },
        502
      );
    }

    const data = (await upstreamRes.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    if (!rawText) {
      throw new Error('Empty upstream AI response');
    }

    const parsed = JSON.parse(rawText) as Record<string, unknown>;
    const cleanTitle = sanitizeTitle(parsed.title);
    const cleanDescription = String(parsed.description || '').replace(/\s+/g, ' ').trim().slice(0, 200);
    const cleanKeywords = normalizeKeywords(parsed.keywords);
    const category = String(parsed.category || parsed.suggestedCategory || '').trim().slice(0, 50);
    const reviewNote = typeof parsed.reviewNote === 'string' ? parsed.reviewNote.trim().slice(0, 180) : '';

    if (!cleanTitle && !cleanDescription && cleanKeywords.length === 0) {
      throw new Error('Model returned no usable metadata fields');
    }

    const cacheValue = {
      title: cleanTitle,
      description: cleanDescription,
      keywords: cleanKeywords,
      category,
      suggestedCategory: category,
      reviewNote,
    };

    const serialized = JSON.stringify(cacheValue);
    const writeTasks: Promise<unknown>[] = [];

    if (env.METADATA_CACHE) {
      writeTasks.push(
        env.METADATA_CACHE.put(cacheKey, serialized, { expirationTtl: CACHE_TTL_SECONDS }).catch(() => undefined)
      );
    }

    if (edgeCache) {
      writeTasks.push(
        edgeCache
          .put(
            edgeCacheUrl,
            new Response(serialized, {
              status: 200,
              headers: {
                'Content-Type': 'application/json; charset=utf-8',
                'Cache-Control': `public, max-age=${CACHE_TTL_SECONDS}`,
              },
            })
          )
          .catch(() => undefined)
      );
    }

    if (context.waitUntil && writeTasks.length) {
      context.waitUntil(Promise.all(writeTasks));
    } else if (writeTasks.length) {
      await Promise.all(writeTasks);
    }

    return jsonResponse({
      ...cacheValue,
      cached: false,
      source: 'cf-ai',
      hash: baseHash,
    });
  } catch {
    return jsonResponse(
      {
        error: 'Error generating metadata from sampled frames on /api/metadata.',
        code: 'UPSTREAM_ERROR',
        endpoint: '/api/metadata',
        fallbackSuggested: true,
      },
      502
    );
  }
}
