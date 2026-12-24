import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import ExifReader from 'exifreader';
import { zipSync, strToU8 } from 'fflate';
import {
  UploadCloud,
  FileSpreadsheet,
  FileCode2,
  Copy,
  Check,
  Download,
  Trash2,
  Wand2,
  AlertTriangle,
  CheckCircle2,
  ShieldCheck,
  KeyRound,
  Sparkles,
  Image as ImageIcon,
  Film,
  PenTool,
  HelpCircle,
  ListChecks,
  Search,
  Replace,
  Plus,
  Loader2,
  Info,
  Archive,
  ChevronDown,
  ChevronUp,
  X,
  Scissors,
  SlidersHorizontal,
  Database,
  RefreshCw,
  Terminal,
} from 'lucide-react';
import AdSlot from './AdSlot';

export type MarketplacePresetId = 'adobe-stock' | 'shutterstock' | 'vecteezy' | 'generic';

interface MarketplacePreset {
  id: MarketplacePresetId;
  label: string;
  shortLabel: string;
  headers: string[];
  minKeywords: number;
  maxKeywords: number;
  description: string;
}

const SUPPORTED_FORMATS = ['JPG', 'PNG', 'WebP', 'SVG', 'EPS', 'AI', 'MP4', 'MOV', 'WebM'];

const MARKETPLACE_PRESETS: Record<MarketplacePresetId, MarketplacePreset> = {
  'adobe-stock': {
    id: 'adobe-stock',
    label: 'Adobe Stock CSV',
    shortLabel: 'Adobe Stock',
    headers: ['Filename', 'Title', 'Keywords', 'Category', 'Releases'],
    minKeywords: 5,
    maxKeywords: 50,
    description:
      'Filename (≤30 chars), plain-text Title with no commas or special chars (≤70 chars), max 50 keywords ordered by importance, Category 1–21, Releases (≤30 chars). Max 5,000 rows / 1 MB.',
  },
  shutterstock: {
    id: 'shutterstock',
    label: 'Shutterstock CSV',
    shortLabel: 'Shutterstock',
    headers: ['Filename', 'Description', 'Keywords', 'Categories', 'Illustration', 'Mature Content', 'Editorial'],
    minKeywords: 7,
    maxKeywords: 50,
    description:
      'Exact Filename, Description (5–200 chars), 7–50 comma-separated keywords, 1–2 named Categories, and Yes/No agency flags.',
  },
  vecteezy: {
    id: 'vecteezy',
    label: 'Vecteezy CSV',
    shortLabel: 'Vecteezy',
    headers: ['Filename', 'Title', 'Description', 'Keywords'],
    minKeywords: 5,
    maxKeywords: 50,
    description:
      '4-column UTF-8 CSV. Toggle file extension off for FTP uploads or on for Add Data web uploads.',
  },
  generic: {
    id: 'generic',
    label: 'Generic CSV',
    shortLabel: 'Generic',
    headers: ['Filename', 'Title', 'Description', 'Keywords', 'Category'],
    minKeywords: 5,
    maxKeywords: 50,
    description:
      'Universal 5-column RFC-4180 UTF-8 CSV compatible with custom DAMs, spreadsheets, and contributor portals.',
  },
};

const ADOBE_CATEGORIES: Array<{ id: string; label: string }> = [
  { id: '', label: 'Select category (1–21)' },
  { id: '1', label: '1 – Animals' },
  { id: '2', label: '2 – Buildings & Architecture' },
  { id: '3', label: '3 – Business' },
  { id: '4', label: '4 – Drinks' },
  { id: '5', label: '5 – The Environment' },
  { id: '6', label: '6 – States of Mind' },
  { id: '7', label: '7 – Food' },
  { id: '8', label: '8 – Graphic Resources' },
  { id: '9', label: '9 – Hobbies & Leisure' },
  { id: '10', label: '10 – Industry' },
  { id: '11', label: '11 – Landscape' },
  { id: '12', label: '12 – Lifestyle' },
  { id: '13', label: '13 – People' },
  { id: '14', label: '14 – Plants & Flowers' },
  { id: '15', label: '15 – Culture & Religion' },
  { id: '16', label: '16 – Science' },
  { id: '17', label: '17 – Social Issues' },
  { id: '18', label: '18 – Sports' },
  { id: '19', label: '19 – Technology' },
  { id: '20', label: '20 – Transport' },
  { id: '21', label: '21 – Travel' },
];

const SHUTTERSTOCK_CATEGORIES = [
  'Abstract',
  'Animals/Wildlife',
  'Arts',
  'Backgrounds/Textures',
  'Beauty/Fashion',
  'Buildings/Landmarks',
  'Business/Finance',
  'Celebrities',
  'Education',
  'Food and drink',
  'Healthcare/Medical',
  'Holidays',
  'Industrial',
  'Interiors',
  'Miscellaneous',
  'Nature',
  'Objects',
  'Parks/Outdoor',
  'People',
  'Religion',
  'Science',
  'Signs/Symbols',
  'Sports/Recreation',
  'Technology',
  'Transportation',
  'Vintage',
];

const FAQ_ITEMS = [
  {
    question: 'Are my images, vectors, or large videos uploaded or bundled into exports?',
    answer:
      'No. Full video files—including 500 MB and 2 GB+ clips—never leave your device and are never bundled into browser ZIP downloads. Parsing, frame sampling, editing, validation, RFC-4180 CSV export, and .xmp sidecar generation run strictly on text/metadata locally in your browser. Only sampled preview frames (when you opt in) are sent for AI metadata suggestions.',
  },
  {
    question: 'Can I use the same CSV file for Adobe Stock and Shutterstock?',
    answer:
      'No. Each marketplace expects exact header names and rules—Adobe Stock requires Filename, Title, Keywords, Category (1–21), and Releases, while Shutterstock requires Filename, Description, Keywords (7–50), Categories (named), Illustration, Mature Content, and Editorial. Export a separate CSV for each preset from the same batch.',
  },
  {
    question: 'Why should I upload my media files before uploading the CSV?',
    answer:
      'Stock portals match CSV rows to media files already waiting in your upload queue using the exact Filename column. If you import the CSV first, rows for un-uploaded files are ignored or fail validation.',
  },
  {
    question: 'Do I need an account or paid API key to export CSV or XMP files?',
    answer:
      'No. All core editing, filename-to-title generation, keyword cleaning, Find & Replace, validation warnings, CSV exports, and single or ZIP XMP sidecar downloads are 100% free with no login, credits, or API key required.',
  },
];

type AssetKind = 'image' | 'vector' | 'video' | 'other';
type YesNo = 'No' | 'Yes';
type ReplaceTargetField = 'all' | 'title' | 'description' | 'keywords';
type AiStatus =
  | 'idle'
  | 'queued'
  | 'frames-ready'
  | 'filled'
  | 'needs-review'
  | 'large-opt-in'
  | 'filename-ready'
  | 'oversized-skip'
  | 'offline-draft';
type AiSource = 'server-ai' | 'server-cache' | 'local-cache' | 'byo' | 'filename-fallback' | 'heuristic-offline';
type VideoSizeTier = 'standard' | 'medium' | 'large' | 'oversized';

interface LocalFrameCacheEntry {
  title: string;
  description: string;
  keywords: string[];
  suggestedCategory?: string;
  reviewNote?: string;
  cachedAt: number;
}

interface StockRow {
  id: string;
  selected: boolean;
  fileName: string;
  sizeBytes: number;
  kind: AssetKind;
  previewUrl?: string;
  dimensions?: string;
  durationSec?: number;
  metaNote?: string;
  title: string;
  description: string;
  keywords: string;
  category: string;
  releases: string;
  illustration: YesNo;
  matureContent: YesNo;
  editorial: YesNo;
  videoTier?: VideoSizeTier;
  extractProgress?: { current: number; total: number };
  aiStatus?: AiStatus;
  aiSource?: AiSource;
  aiMessage?: string;
  aiReviewNote?: string;
  extractedFrames?: string[];
  frameHash?: string;
  isExtractingFrames?: boolean;
  isAnalyzingFrames?: boolean;
}

interface KeywordAnalysis {
  rawCount: number;
  cleaned: string[];
  duplicates: string[];
  duplicatesRemoved: number;
  hasUppercase: boolean;
  cleanedString: string;
}

interface RowValidationIssue {
  field: 'filename' | 'title' | 'description' | 'keywords' | 'category' | 'releases';
  level: 'error' | 'warn';
  message: string;
}

const MAX_ADOBE_ROWS = 5000;
const MAX_ADOBE_BYTES = 1024 * 1024; // 1 MB
const SPECIAL_TITLE_REGEX = /[,;:"'!?@#$%^&*()=+[\]{}|\\/<>~`]/g;

// Client-side perceptual/hash metadata cache (never stores image/video bytes or API keys)
const METADATA_ENDPOINT = '/api/metadata';
const LOCAL_FRAME_CACHE_KEY = 'apex_sms_frame_cache_v1';
const MAX_LOCAL_CACHE_ENTRIES = 60;
const LOCAL_CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const FRAME_MAX_WIDTH = 512;
const FRAME_JPEG_QUALITY = 0.65;
const FRAME_SEEK_TIMEOUT_MS = 7000;
const VIDEO_METADATA_TIMEOUT_MS = 7000;
const VIDEO_TIER_STANDARD_MAX = 250 * 1024 * 1024; // 250 MB
const VIDEO_TIER_MEDIUM_MAX = 1024 * 1024 * 1024; // 1 GB
const VIDEO_TIER_LARGE_MAX = 2 * 1024 * 1024 * 1024; // 2 GB
const inMemoryFrameCache = new Map<string, LocalFrameCacheEntry>();

// Single reusable offscreen canvases to avoid per-frame allocations on large videos
let sharedVideoCanvas: HTMLCanvasElement | null = null;
let sharedHashCanvas: HTMLCanvasElement | null = null;

function getSharedVideoCanvas(width: number, height: number): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D | null } {
  if (!sharedVideoCanvas) {
    sharedVideoCanvas = document.createElement('canvas');
  }
  if (sharedVideoCanvas.width !== width) sharedVideoCanvas.width = width;
  if (sharedVideoCanvas.height !== height) sharedVideoCanvas.height = height;
  return { canvas: sharedVideoCanvas, ctx: sharedVideoCanvas.getContext('2d') };
}

function getSharedHashCanvas(): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D | null } {
  if (!sharedHashCanvas) {
    sharedHashCanvas = document.createElement('canvas');
    sharedHashCanvas.width = 8;
    sharedHashCanvas.height = 8;
  }
  return { canvas: sharedHashCanvas, ctx: sharedHashCanvas.getContext('2d') };
}

function classifyVideoSizeTier(sizeBytes: number): VideoSizeTier {
  if (sizeBytes > VIDEO_TIER_LARGE_MAX) return 'oversized';
  if (sizeBytes > VIDEO_TIER_MEDIUM_MAX) return 'large';
  if (sizeBytes > VIDEO_TIER_STANDARD_MAX) return 'medium';
  return 'standard';
}

function readLocalCacheStore(): Record<string, LocalFrameCacheEntry> {
  try {
    const raw = window.localStorage.getItem(LOCAL_FRAME_CACHE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function readLocalFrameCache(hash: string | undefined): LocalFrameCacheEntry | null {
  if (!hash) return null;
  const now = Date.now();
  const memHit = inMemoryFrameCache.get(hash);
  if (memHit && now - memHit.cachedAt < LOCAL_CACHE_TTL_MS) {
    return memHit;
  }
  const store = readLocalCacheStore();
  const diskHit = store[hash];
  if (diskHit && now - diskHit.cachedAt < LOCAL_CACHE_TTL_MS) {
    inMemoryFrameCache.set(hash, diskHit);
    return diskHit;
  }
  return null;
}

function writeLocalFrameCache(hash: string | undefined, entry: Omit<LocalFrameCacheEntry, 'cachedAt'>): void {
  if (!hash) return;
  const record: LocalFrameCacheEntry = {
    title: entry.title,
    description: entry.description,
    keywords: entry.keywords.slice(0, 50),
    suggestedCategory: entry.suggestedCategory || '',
    reviewNote: entry.reviewNote || '',
    cachedAt: Date.now(),
  };
  inMemoryFrameCache.set(hash, record);
  if (inMemoryFrameCache.size > MAX_LOCAL_CACHE_ENTRIES) {
    const oldest = inMemoryFrameCache.keys().next().value;
    if (oldest) inMemoryFrameCache.delete(oldest);
  }
  try {
    const store = readLocalCacheStore();
    store[hash] = record;
    const entries = Object.entries(store)
      .filter(([, v]) => v && typeof v.cachedAt === 'number' && Date.now() - v.cachedAt < LOCAL_CACHE_TTL_MS)
      .sort((a, b) => b[1].cachedAt - a[1].cachedAt)
      .slice(0, MAX_LOCAL_CACHE_ENTRIES);
    const compacted: Record<string, LocalFrameCacheEntry> = {};
    for (const [k, v] of entries) {
      compacted[k] = v;
    }
    window.localStorage.setItem(LOCAL_FRAME_CACHE_KEY, JSON.stringify(compacted));
  } catch {
    // Ignore storage quota or private-browsing errors
  }
}

function mapSuggestedCategory(suggested: string | undefined, preset: MarketplacePresetId): string {
  if (!suggested) return '';
  const low = suggested.trim().toLowerCase();
  if (!low) return '';
  if (preset === 'adobe-stock') {
    const match = ADOBE_CATEGORIES.find((c) => {
      if (!c.id) return false;
      const name = c.label.split('–')[1]?.trim().toLowerCase() || '';
      return name === low || name.includes(low) || low.includes(name);
    });
    if (match) return match.id;
    if (/nature|forest|ocean|mountain|beach|water/.test(low)) return '11';
    if (/tech|ai|cyber|data|computer|software/.test(low)) return '19';
    if (/food|meal|cooking|coffee|drink/.test(low)) return '7';
    if (/business|office|finance|work/.test(low)) return '3';
    if (/abstract|pattern|background|texture/.test(low)) return '8';
    return '';
  }
  const shutterMatch = SHUTTERSTOCK_CATEGORIES.find(
    (c) => c.toLowerCase() === low || c.toLowerCase().includes(low) || low.includes(c.toLowerCase())
  );
  return shutterMatch || '';
}

function computeFramePerceptualHash(sourceCanvas: HTMLCanvasElement): string {
  const { ctx } = getSharedHashCanvas();
  if (!ctx) return '0000000000000000';
  ctx.clearRect(0, 0, 8, 8);
  ctx.drawImage(sourceCanvas, 0, 0, 8, 8);
  const { data } = ctx.getImageData(0, 0, 8, 8);
  const gray: number[] = [];
  let sum = 0;
  for (let i = 0; i < data.length; i += 4) {
    const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    gray.push(lum);
    sum += lum;
  }
  const avg = sum / gray.length;
  let bits = '';
  for (let i = 0; i < gray.length; i++) {
    bits += gray[i] >= avg ? '1' : '0';
  }
  let hex = '';
  for (let i = 0; i < bits.length; i += 4) {
    hex += parseInt(bits.slice(i, i + 4), 2).toString(16);
  }
  return hex;
}

function hammingDistanceHex(a: string, b: string): number {
  if (a.length !== b.length) return 64;
  let dist = 0;
  for (let i = 0; i < a.length; i++) {
    let x = parseInt(a[i], 16) ^ parseInt(b[i], 16);
    while (x > 0) {
      dist += x & 1;
      x >>= 1;
    }
  }
  return dist;
}

async function computeSha256Hex(input: string): Promise<string> {
  try {
    if (window.crypto?.subtle) {
      const encoded = new TextEncoder().encode(input);
      const buf = await window.crypto.subtle.digest('SHA-256', encoded);
      return Array.from(new Uint8Array(buf))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
  } catch {
    // Fallback to deterministic hash below
  }
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < input.length; i++) {
    const c = input.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= c + i;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  return `${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`;
}

function parseDataUrlToInlineData(dataUrl: string): { mime_type: string; data: string } | null {
  const match = dataUrl.match(/^data:([^;]+);base64,(.+)$/s);
  if (!match) return null;
  return { mime_type: match[1].toLowerCase().trim(), data: match[2] };
}

function parseDimensionsPair(dimensions?: string): { width?: number; height?: number } {
  if (!dimensions) return {};
  const match = dimensions.match(/(\d+)\s*[x×]\s*(\d+)/i);
  if (!match) return {};
  const width = Number(match[1]);
  const height = Number(match[2]);
  return width > 0 && height > 0 ? { width, height } : {};
}

const HEURISTIC_STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'from', 'into', 'over', 'under', 'near', 'this', 'that',
  'your', 'our', 'are', 'was', 'were', 'has', 'have', 'had', 'not', 'but', 'all', 'any',
  'img', 'vid', 'mov', 'mp4', 'webm', 'mvi', 'dsc', 'clip', 'file', 'raw', 'copy', 'final',
  'edit', 'edited', 'export', 'render', 'v1', 'v2', 'v3', 'hd', 'fhd', 'uhd', '4k', '8k',
  '1080p', '2160p', '720p', 'fps', '60fps', '30fps', '24fps', 'stock', 'footage', 'best',
  'free', 'royalty', 'video',
]);

async function analyzeFrameVisualCues(frames: string[]): Promise<string[]> {
  if (!frames.length) return [];
  const sample = frames[Math.floor(frames.length / 2)] || frames[0];
  return new Promise((resolve) => {
    const img = new Image();
    const timer = window.setTimeout(() => resolve([]), 1500);
    img.onload = () => {
      window.clearTimeout(timer);
      try {
        const { ctx } = getSharedHashCanvas();
        if (!ctx) {
          resolve([]);
          return;
        }
        ctx.clearRect(0, 0, 8, 8);
        ctx.drawImage(img, 0, 0, 8, 8);
        const { data } = ctx.getImageData(0, 0, 8, 8);
        let sumLum = 0;
        let sumWarm = 0;
        let sumSat = 0;
        const pixels = data.length / 4;
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          sumLum += 0.299 * r + 0.587 * g + 0.114 * b;
          sumWarm += r - b;
          const maxC = Math.max(r, g, b);
          const minC = Math.min(r, g, b);
          sumSat += maxC > 0 ? (maxC - minC) / maxC : 0;
        }
        const avgLum = sumLum / pixels;
        const avgWarm = sumWarm / pixels;
        const avgSat = sumSat / pixels;
        const cues: string[] = [];
        if (avgLum >= 170) cues.push('bright lighting', 'daylight');
        else if (avgLum <= 80) cues.push('low light', 'moody lighting');
        else cues.push('natural light');
        if (avgWarm >= 18) cues.push('warm tones');
        else if (avgWarm <= -18) cues.push('cool tones');
        if (avgSat >= 0.42) cues.push('vibrant color');
        else if (avgSat <= 0.16) cues.push('minimal palette');
        resolve(cues);
      } catch {
        resolve([]);
      }
    };
    img.onerror = () => {
      window.clearTimeout(timer);
      resolve([]);
    };
    img.src = sample;
  });
}

function inferCategoryFromTokens(tokens: string[]): string {
  const joined = tokens.join(' ');
  if (/(forest|mountain|ocean|beach|lake|river|nature|tree|sunset|sky|landscape|cloud|waterfall)/.test(joined)) return 'Nature';
  if (/(office|business|meeting|finance|chart|desk|team|corporate|workplace)/.test(joined)) return 'Business';
  if (/(tech|code|laptop|server|network|data|cyber|robot|circuit|screen|software)/.test(joined)) return 'Technology';
  if (/(coffee|food|meal|kitchen|cooking|restaurant|drink|fruit|bread|tea)/.test(joined)) return 'Food and drink';
  if (/(city|street|road|traffic|car|bridge|building|architecture|drone|urban|travel)/.test(joined)) return 'Travel';
  if (/(fitness|workout|run|sport|gym|yoga|athlete|bicycle)/.test(joined)) return 'Sports';
  if (/(abstract|gradient|wave|particle|texture|background|loop|neon|glow)/.test(joined)) return 'Abstract';
  if (/(people|person|woman|man|child|family|portrait|hand|walk)/.test(joined)) return 'People';
  return 'Miscellaneous';
}

async function generateLocalHeuristicDraft(
  row: { fileName: string; title: string; description: string; keywords: string; dimensions?: string; durationSec?: number; extractedFrames?: string[] },
  preset: MarketplacePresetId
): Promise<{ title: string; description: string; keywords: string[]; suggestedCategory: string }> {
  const baseName = stripExtension(row.fileName);
  const rawTokens = baseName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .split(/\s+/)
    .filter((tok) => tok.length >= 3 && !/^\d+$/.test(tok) && !HEURISTIC_STOP_WORDS.has(tok));

  const { width, height } = parseDimensionsPair(row.dimensions);
  const orientation =
    width && height
      ? width > height
        ? 'horizontal'
        : height > width
          ? 'vertical'
          : 'square'
      : '';

  const visualCues = await analyzeFrameVisualCues(row.extractedFrames || []);
  const durationLabel =
    row.durationSec && Number.isFinite(row.durationSec) && row.durationSec > 0
      ? row.durationSec <= 12
        ? 'short clip'
        : 'b roll'
      : 'scene';

  const fallbackSubject = rawTokens.length
    ? rawTokens.slice(0, 6).join(' ')
    : 'visual scene';

  const descriptorPool = [
    ...rawTokens,
    ...visualCues,
    orientation === 'vertical' ? 'vertical framing' : orientation === 'horizontal' ? 'wide shot' : '',
    orientation,
    durationLabel,
    'motion',
    'background',
    'editorial ready',
    'commercial use',
    'cinematic look',
    'contemporary',
    preset === 'shutterstock' ? 'creative media' : 'copy space',
  ];

  // Clean, deduplicate, and target 8–15 concise lowercase tags
  const seen = new Set<string>();
  const keywords: string[] = [];
  for (const item of descriptorPool) {
    const clean = item.trim().toLowerCase().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, ' ');
    if (!clean || clean.length < 2 || seen.has(clean)) continue;
    seen.add(clean);
    keywords.push(clean);
    if (keywords.length >= 14) break;
  }

  const extras = ['visual story', 'ambient', 'atmosphere', 'scene', 'backdrop', 'modern', 'sequence', 'frame'];
  for (const ex of extras) {
    if (keywords.length >= 10) break;
    if (!seen.has(ex)) {
      seen.add(ex);
      keywords.push(ex);
    }
  }

  const titleCandidate = row.title.trim() ? row.title.trim() : filenameToTitle(row.fileName);
  const safeTitle = preset === 'adobe-stock' ? sanitizeAdobeTitle(titleCandidate, 70) : titleCandidate.slice(0, 120);

  const orientPhrase = orientation ? `${orientation} ` : '';
  const durPhrase =
    row.durationSec && Number.isFinite(row.durationSec) && row.durationSec > 0
      ? ` (${Math.round(row.durationSec)}s)`
      : '';
  const tonePhrase = visualCues.length ? ` with ${visualCues.slice(0, 2).join(' and ')}` : '';
  const starterDesc = `${orientPhrase}clip showing ${fallbackSubject}${tonePhrase}${durPhrase}. Review and refine this local draft before submission.`
    .replace(/\s+/g, ' ')
    .trim();
  const formattedDesc = starterDesc.charAt(0).toUpperCase() + starterDesc.slice(1, 195);

  return {
    title: safeTitle,
    description: formattedDesc,
    keywords: keywords.slice(0, 15),
    suggestedCategory: inferCategoryFromTokens(rawTokens),
  };
}

function formatDurationBadge(seconds?: number): string | null {
  if (!seconds || !Number.isFinite(seconds) || seconds <= 0) return null;
  const mins = Math.floor(seconds / 60);
  const secs = Math.round(seconds % 60);
  if (mins > 0) return `${mins}:${String(secs).padStart(2, '0')}`;
  return `${seconds.toFixed(1)}s`;
}

function AutoGrowTextarea(
  props: React.TextareaHTMLAttributes<HTMLTextAreaElement>
) {
  const ref = useRef<HTMLTextAreaElement | null>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [props.value]);

  return (
    <textarea
      {...props}
      ref={ref}
      rows={1}
      className={`${props.className || ''} overflow-hidden resize-none`}
    />
  );
}

function classifyAssetKind(fileName: string, mimeType: string): AssetKind {
  const lower = fileName.toLowerCase();
  if (mimeType.startsWith('video/') || /\.(mp4|mov|webm|mkv|m4v|avi)$/.test(lower)) return 'video';
  if (mimeType === 'image/svg+xml' || /\.(svg|eps|ai|cdr|pdf)$/.test(lower)) return 'vector';
  if (mimeType.startsWith('image/') || /\.(jpe?g|png|webp|tiff?|avif|gif|heic)$/.test(lower)) return 'image';
  return 'other';
}

function getFileExtensionBadge(fileName: string): string {
  const match = fileName.match(/\.([^/.]+)$/);
  return match ? match[1].toUpperCase().slice(0, 5) : 'FILE';
}

function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

function stripExtension(fileName: string): string {
  return fileName.replace(/\.[^/.]+$/, '');
}

function trimFilenameKeepingExt(fileName: string, maxLen: number): string {
  if (fileName.length <= maxLen) return fileName;
  const extMatch = fileName.match(/(\.[^/.]+)$/);
  const ext = extMatch ? extMatch[1] : '';
  const base = ext ? fileName.slice(0, -ext.length) : fileName;
  const allowedBaseLen = Math.max(1, maxLen - ext.length);
  const trimmedBase = base.slice(0, allowedBaseLen).replace(/[-_\s]+$/, '');
  return `${trimmedBase || base.slice(0, allowedBaseLen)}${ext}`;
}

function sanitizeAdobeTitle(title: string, maxLen = 70): string {
  const cleaned = title.replace(SPECIAL_TITLE_REGEX, ' ').replace(/\s+/g, ' ').trim();
  if (cleaned.length <= maxLen) return cleaned;
  return cleaned.slice(0, maxLen).replace(/\s+\S*$/, '').trim() || cleaned.slice(0, maxLen).trim();
}

function filenameToTitle(fileName: string): string {
  const base = stripExtension(fileName);
  const cleaned = base
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return base;
  const minor = new Set(['a', 'an', 'and', 'as', 'at', 'by', 'for', 'in', 'of', 'on', 'or', 'the', 'to', 'with']);
  return cleaned
    .split(' ')
    .map((word, idx) => {
      const low = word.toLowerCase();
      if (idx > 0 && minor.has(low)) return low;
      return low.charAt(0).toUpperCase() + low.slice(1);
    })
    .join(' ');
}

function analyzeKeywords(raw: string): KeywordAnalysis {
  const parts = raw
    .split(/[,\n;]+/)
    .map((k) => k.trim())
    .filter(Boolean);
  const seen = new Set<string>();
  const cleaned: string[] = [];
  const duplicates: string[] = [];
  let duplicatesRemoved = 0;
  let hasUppercase = false;

  for (const part of parts) {
    if (part !== part.toLowerCase()) hasUppercase = true;
    const normalized = part.toLowerCase();
    if (seen.has(normalized)) {
      duplicatesRemoved += 1;
      if (!duplicates.includes(normalized)) duplicates.push(normalized);
    } else {
      seen.add(normalized);
      cleaned.push(normalized);
    }
  }

  return {
    rawCount: parts.length,
    cleaned,
    duplicates,
    duplicatesRemoved,
    hasUppercase,
    cleanedString: cleaned.join(', '),
  };
}

function escapeCsvCell(value: string): string {
  const str = String(value ?? '');
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function escapeXml(value: string): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function formatVecteezyFilename(fileName: string, includeExtension: boolean): string {
  return includeExtension ? fileName : stripExtension(fileName);
}

function buildXmpSidecar(row: StockRow): string {
  const { cleaned: keywords } = analyzeKeywords(row.keywords);
  const kwXml = keywords
    .map((kw) => `          <rdf:li>${escapeXml(kw)}</rdf:li>`)
    .join('\n');

  return `<?xpacket begin="\uFEFF" id="W5M0MpCehiHzreSzNTczkc9d"?>
<x:xmpmeta xmlns:x="adobe:ns:meta/">
  <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
    <rdf:Description rdf:about=""
      xmlns:dc="http://purl.org/dc/elements/1.1/"
      xmlns:photoshop="http://ns.adobe.com/photoshop/1.0/"
      xmlns:xmp="http://ns.adobe.com/xap/1.0/">
      <dc:title>
        <rdf:Alt>
          <rdf:li xml:lang="x-default">${escapeXml(row.title)}</rdf:li>
        </rdf:Alt>
      </dc:title>
      <dc:description>
        <rdf:Alt>
          <rdf:li xml:lang="x-default">${escapeXml(row.description)}</rdf:li>
        </rdf:Alt>
      </dc:description>
      <photoshop:Headline>${escapeXml(row.title)}</photoshop:Headline>
${row.category ? `      <photoshop:Category>${escapeXml(row.category)}</photoshop:Category>\n` : ''}      <dc:subject>
        <rdf:Bag>
${kwXml}
        </rdf:Bag>
      </dc:subject>
    </rdf:Description>
  </rdf:RDF>
</x:xmpmeta>
<?xpacket end="w"?>`;
}

function validateRow(row: StockRow, preset: MarketplacePresetId): RowValidationIssue[] {
  const issues: RowValidationIssue[] = [];
  const kw = analyzeKeywords(row.keywords);

  if (!row.fileName.trim()) {
    issues.push({ field: 'filename', level: 'error', message: 'Filename is required' });
  }

  if (preset === 'adobe-stock') {
    if (row.fileName.length > 30) {
      issues.push({
        field: 'filename',
        level: 'warn',
        message: `Filename > 30 chars (${row.fileName.length}/30)`,
      });
    }
    if (!row.title.trim()) {
      issues.push({ field: 'title', level: 'warn', message: 'Missing Title' });
    } else {
      if (row.title.length > 70) {
        issues.push({
          field: 'title',
          level: 'warn',
          message: `Title > 70 chars (${row.title.length}/70)`,
        });
      }
      if (/[,;:"'!?@#$%^&*()=+[\]{}|\\/<>~`]/.test(row.title)) {
        issues.push({
          field: 'title',
          level: 'warn',
          message: 'Remove commas & special characters',
        });
      }
    }
    if (kw.cleaned.length > 50) {
      issues.push({
        field: 'keywords',
        level: 'error',
        message: `Keywords > 50 (${kw.cleaned.length}/50)`,
      });
    } else if (kw.cleaned.length < 5 && kw.cleaned.length > 0) {
      issues.push({
        field: 'keywords',
        level: 'warn',
        message: `Only ${kw.cleaned.length} keywords`,
      });
    }
    if (row.category.trim()) {
      const catNum = Number(row.category.trim());
      if (!Number.isInteger(catNum) || catNum < 1 || catNum > 21) {
        issues.push({ field: 'category', level: 'error', message: 'Category must be 1–21' });
      }
    }
    if (row.releases.length > 30) {
      issues.push({
        field: 'releases',
        level: 'warn',
        message: `Releases > 30 chars (${row.releases.length}/30)`,
      });
    }
  } else if (preset === 'shutterstock') {
    const descLen = row.description.trim().length;
    if (descLen < 5 || descLen > 200) {
      issues.push({
        field: 'description',
        level: 'error',
        message: `Description must be 5–200 chars (${descLen}/200)`,
      });
    }
    if (kw.cleaned.length < 7 || kw.cleaned.length > 50) {
      issues.push({
        field: 'keywords',
        level: 'error',
        message: `Keywords must be 7–50 (${kw.cleaned.length}/50)`,
      });
    }
    if (row.category.trim()) {
      const cats = row.category
        .split(',')
        .map((c) => c.trim())
        .filter(Boolean);
      if (cats.length > 2) {
        issues.push({
          field: 'category',
          level: 'error',
          message: `Max 2 categories (${cats.length})`,
        });
      }
    }
  } else {
    if (!row.title.trim()) {
      issues.push({ field: 'title', level: 'warn', message: 'Missing Title' });
    }
    if (kw.cleaned.length > 50) {
      issues.push({
        field: 'keywords',
        level: 'warn',
        message: `Keywords > 50 (${kw.cleaned.length}/50)`,
      });
    }
  }

  return issues;
}

function buildCsv(
  rows: StockRow[],
  preset: MarketplacePresetId,
  vecteezyIncludeExt: boolean
): string {
  const headerLine = MARKETPLACE_PRESETS[preset].headers.map(escapeCsvCell).join(',');

  const dataLines = rows.map((row) => {
    const cleanKeywords = analyzeKeywords(row.keywords).cleaned.slice(0, 50).join(', ');
    if (preset === 'adobe-stock') {
      const safeTitle = row.title.replace(/,/g, ' ').replace(/\s+/g, ' ').trim();
      return [row.fileName, safeTitle, cleanKeywords, row.category.trim(), row.releases.trim()]
        .map(escapeCsvCell)
        .join(',');
    }
    if (preset === 'shutterstock') {
      return [
        row.fileName,
        row.description.trim(),
        cleanKeywords,
        row.category.trim(),
        row.illustration,
        row.matureContent,
        row.editorial,
      ]
        .map(escapeCsvCell)
        .join(',');
    }
    if (preset === 'generic') {
      return [
        row.fileName,
        row.title.trim(),
        row.description.trim(),
        cleanKeywords,
        row.category.trim(),
      ]
        .map(escapeCsvCell)
        .join(',');
    }
    return [
      formatVecteezyFilename(row.fileName, vecteezyIncludeExt),
      row.title.trim(),
      row.description.trim(),
      cleanKeywords,
    ]
      .map(escapeCsvCell)
      .join(',');
  });

  return [headerLine, ...dataLines].join('\n');
}

function extractStringTag(tags: Record<string, any>, keys: string[]): string {
  for (const key of keys) {
    const entry = tags[key];
    if (!entry) continue;
    const raw = Array.isArray(entry) ? entry : entry.description ?? entry.value;
    if (typeof raw === 'string' && raw.trim()) return raw.trim();
    if (Array.isArray(raw)) {
      const vals = raw
        .map((e) => (typeof e === 'string' ? e : e?.description ?? e?.value ?? ''))
        .map((v) => String(v).trim())
        .filter(Boolean);
      if (vals.length) return vals.join(', ');
    }
  }
  return '';
}

interface ExtractedVideoResult {
  width: number;
  height: number;
  duration: number;
  frames: string[];
  frameHash: string;
  aborted?: boolean;
  errorReason?: string;
}

interface ExtractVideoOptions {
  targetFrameCount: number;
  onProgress?: (current: number, total: number) => void;
  shouldAbort?: () => boolean;
}

function seekVideoElement(
  video: HTMLVideoElement,
  targetTime: number,
  timeoutMs = FRAME_SEEK_TIMEOUT_MS
): Promise<void> {
  return new Promise((resolve, reject) => {
    const onSeeked = () => {
      cleanup();
      resolve();
    };
    const onError = () => {
      cleanup();
      reject(new Error('Frame seek failed'));
    };
    const timer = window.setTimeout(() => {
      cleanup();
      reject(new Error(`Frame seek timed out after ${Math.round(timeoutMs / 1000)}s`));
    }, timeoutMs);
    const cleanup = () => {
      window.clearTimeout(timer);
      video.removeEventListener('seeked', onSeeked);
      video.removeEventListener('error', onError);
    };
    video.addEventListener('seeked', onSeeked, { once: true });
    video.addEventListener('error', onError, { once: true });
    video.currentTime = targetTime;
  });
}

async function extractVideoFrames(
  file: File,
  options: ExtractVideoOptions
): Promise<ExtractedVideoResult> {
  const { targetFrameCount, onProgress, shouldAbort } = options;
  const clampedCount = Math.max(1, Math.min(6, Math.round(targetFrameCount)));

  if (shouldAbort?.()) {
    return { width: 0, height: 0, duration: 0, frames: [], frameHash: '', aborted: true };
  }

  const url = URL.createObjectURL(file);
  const video = document.createElement('video');
  video.preload = 'metadata';
  video.muted = true;
  video.playsInline = true;

  let drawCtx: CanvasRenderingContext2D | null = null;
  let drawW = 0;
  let drawH = 0;

  try {
    await new Promise<void>((resolve, reject) => {
      const timer = window.setTimeout(
        () => reject(new Error('Timed out reading video metadata (7s).')),
        VIDEO_METADATA_TIMEOUT_MS
      );
      video.onloadedmetadata = () => {
        window.clearTimeout(timer);
        resolve();
      };
      video.onerror = () => {
        window.clearTimeout(timer);
        reject(new Error('Unsupported video codec or unreadable container in this browser.'));
      };
      video.src = url;
    });

    if (shouldAbort?.()) {
      return { width: video.videoWidth || 0, height: video.videoHeight || 0, duration: 0, frames: [], frameHash: '', aborted: true };
    }

    const width = video.videoWidth || 0;
    const height = video.videoHeight || 0;
    const duration = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 0;

    if (!width || !height || duration <= 0) {
      return {
        width,
        height,
        duration,
        frames: [],
        frameHash: '',
        errorReason: 'Missing video dimensions or duration metadata.',
      };
    }

    const scale = Math.min(1, FRAME_MAX_WIDTH / width);
    drawW = Math.max(64, Math.round(width * scale));
    drawH = Math.max(36, Math.round(height * scale));
    const { canvas, ctx } = getSharedVideoCanvas(drawW, drawH);
    drawCtx = ctx;
    if (!ctx) {
      return {
        width,
        height,
        duration,
        frames: [],
        frameHash: '',
        errorReason: 'Canvas 2D context unavailable.',
      };
    }

    // Build evenly spaced preview timestamps across 10%–90% of clip duration
    const candidateTimestamps: number[] = [];
    for (let i = 0; i < clampedCount; i++) {
      const frac = clampedCount === 1 ? 0.5 : 0.1 + (0.8 * i) / (clampedCount - 1);
      candidateTimestamps.push(Math.min(Math.max(0.05, duration * frac), Math.max(0.05, duration - 0.05)));
    }

    const frames: string[] = [];
    const hashes: string[] = [];
    let seekTimeoutCount = 0;

    for (let idx = 0; idx < candidateTimestamps.length; idx++) {
      if (shouldAbort?.()) {
        return { width, height, duration, frames, frameHash: '', aborted: true };
      }
      onProgress?.(idx + 1, candidateTimestamps.length);
      try {
        await seekVideoElement(video, candidateTimestamps[idx], FRAME_SEEK_TIMEOUT_MS);
        if (shouldAbort?.()) {
          return { width, height, duration, frames, frameHash: '', aborted: true };
        }
        ctx.clearRect(0, 0, drawW, drawH);
        ctx.drawImage(video, 0, 0, drawW, drawH);
        const aHash = computeFramePerceptualHash(canvas);
        const isNearDuplicate =
          clampedCount > 3 &&
          hashes.length > 0 &&
          hammingDistanceHex(hashes[hashes.length - 1], aHash) <= 2;
        if (!isNearDuplicate || frames.length < Math.min(2, clampedCount)) {
          frames.push(canvas.toDataURL('image/jpeg', FRAME_JPEG_QUALITY));
          hashes.push(aHash);
        }
      } catch (seekErr) {
        if (seekErr instanceof Error && /timed out/i.test(seekErr.message)) {
          seekTimeoutCount += 1;
        }
        // Continue trying remaining timestamps unless all seeks fail
      }
    }

    const durationBucket = Math.round(duration);
    const frameHash = hashes.length
      ? await computeSha256Hex(`${durationBucket}|${width}x${height}|${hashes.join('-')}`)
      : '';

    return {
      width,
      height,
      duration,
      frames,
      frameHash,
      errorReason:
        frames.length === 0
          ? seekTimeoutCount > 0
            ? 'Video seeking timed out (7s per frame). Use Filename/Manual editing instead.'
            : 'No decodable frames found in this video codec.'
          : undefined,
    };
  } catch (err) {
    return {
      width: 0,
      height: 0,
      duration: 0,
      frames: [],
      frameHash: '',
      errorReason:
        err instanceof Error ? err.message : 'Unsupported video codec or decode failure.',
    };
  } finally {
    if (drawCtx && drawW > 0 && drawH > 0) {
      drawCtx.clearRect(0, 0, drawW, drawH);
    }
    video.pause();
    video.onloadedmetadata = null;
    video.onerror = null;
    video.removeAttribute('src');
    video.load();
    URL.revokeObjectURL(url);
  }
}

async function parseFileToRow(
  file: File,
  options: { autoTagActive: boolean; filenameOnlyMode: boolean }
): Promise<StockRow> {
  const kind = classifyAssetKind(file.name, file.type);
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  let previewUrl: string | undefined;
  let dimensions: string | undefined;
  let durationSec: number | undefined;
  let metaNote: string | undefined;
  let title = '';
  let description = '';
  let keywords = '';
  let videoTier: VideoSizeTier | undefined;
  let aiStatus: AiStatus = 'idle';
  let aiMessage: string | undefined;
  let isExtractingFrames = false;

  if (kind === 'image') {
    previewUrl = URL.createObjectURL(file);
    try {
      const buffer = await file.arrayBuffer();
      const tags = ExifReader.load(buffer, { expanded: false }) as Record<string, any>;
      const w = tags['Image Width']?.value || tags['PixelXDimension']?.value;
      const h = tags['Image Height']?.value || tags['PixelYDimension']?.value;
      if (w && h) dimensions = `${w}×${h}`;
      title = extractStringTag(tags, ['title', 'Title', 'Object Name', 'Headline', 'XPTitle']);
      description = extractStringTag(tags, ['description', 'ImageDescription', 'Caption/Abstract', 'XPComment']);
      keywords = extractStringTag(tags, ['subject', 'Keywords', 'XPKeywords']);
      metaNote = title || description || keywords ? 'Embedded tags read' : 'No embedded tags';
    } catch {
      metaNote = 'No readable header';
    }
  } else if (kind === 'vector' && (file.type === 'image/svg+xml' || file.name.toLowerCase().endsWith('.svg'))) {
    previewUrl = URL.createObjectURL(file);
    try {
      const text = await file.text();
      const doc = new DOMParser().parseFromString(text, 'image/svg+xml');
      title = doc.querySelector('title')?.textContent?.trim() || '';
      description = doc.querySelector('desc')?.textContent?.trim() || '';
      const vb = doc.querySelector('svg')?.getAttribute('viewBox');
      if (vb) {
        const parts = vb.trim().split(/[\s,]+/);
        if (parts.length === 4) dimensions = `${parts[2]}×${parts[3]}`;
      }
      metaNote = title || description ? 'SVG tags read' : 'SVG loaded';
    } catch {
      metaNote = 'SVG loaded';
    }
  } else if (kind === 'video') {
    videoTier = classifyVideoSizeTier(file.size);
    if (videoTier === 'oversized') {
      aiStatus = 'oversized-skip';
      metaNote = 'CSV/XMP ready';
      aiMessage =
        'File exceeds 2 GB — automatic frame extraction skipped to protect browser memory and avoid codec stalls. Metadata editing and CSV/XMP export work normally.';
    } else if (options.filenameOnlyMode) {
      aiStatus = 'filename-ready';
      metaNote = 'Filename-Only mode';
      aiMessage =
        'Frame sampling skipped (Filename-Only mode). Row is ready for manual editing, Filename-to-Title, CSV, and XMP export.';
    } else if (videoTier === 'large') {
      aiStatus = 'large-opt-in';
      metaNote = 'CSV/XMP ready';
      aiMessage =
        'Large file (1–2 GB). Click "Extract 2 Frames" only if you want optional preview sampling for AI tagging.';
    } else if (videoTier === 'medium') {
      aiStatus = 'queued';
      isExtractingFrames = true;
      metaNote = 'Queued (3 frames)';
      aiMessage = 'Waiting for sequential 3-frame sampler (250 MB–1 GB guardrail).';
    } else {
      // standard <= 250 MB
      if (options.autoTagActive) {
        aiStatus = 'queued';
        isExtractingFrames = true;
        metaNote = 'Queued (up to 6 frames)';
        aiMessage = 'Queued for local frame extraction (<=250 MB, max 512px wide).';
      } else {
        aiStatus = 'filename-ready';
        metaNote = 'CSV/XMP ready';
        aiMessage =
          'AI auto-fill is off. Row is ready for manual/CSV editing, or click "Extract 6 Frames" to sample frames locally.';
      }
    }
  } else {
    metaNote = 'CSV/XMP ready';
  }

  return {
    id,
    selected: true,
    fileName: file.name,
    sizeBytes: file.size,
    kind,
    previewUrl,
    dimensions,
    durationSec,
    metaNote,
    title: title || filenameToTitle(file.name),
    description: description || '',
    keywords: keywords ? analyzeKeywords(keywords).cleanedString : '',
    category: '',
    releases: '',
    illustration: kind === 'vector' ? 'Yes' : 'No',
    matureContent: 'No',
    editorial: 'No',
    videoTier,
    aiStatus,
    aiMessage,
    isExtractingFrames,
  };
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

interface StockMetadataStudioProps {
  onNavigateTab?: (tab: string) => void;
}

export default function StockMetadataStudio({ onNavigateTab }: StockMetadataStudioProps) {
  const [rows, setRows] = useState<StockRow[]>([]);
  const [preset, setPreset] = useState<MarketplacePresetId>('adobe-stock');
  const [vecteezyIncludeExt, setVecteezyIncludeExt] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [copiedCsv, setCopiedCsv] = useState(false);
  const [copiedKeywords, setCopiedKeywords] = useState(false);
  const [expandedXmpRowId, setExpandedXmpRowId] = useState<string | null>(null);
  const [activeRowId, setActiveRowId] = useState<string | null>(null);
  const [keywordInput, setKeywordInput] = useState('');
  const [keywordEditorMode, setKeywordEditorMode] = useState<'chips' | 'text'>('chips');

  // Batch Tools: Find & Replace + Apply to Selected
  const [showBatchTools, setShowBatchTools] = useState(false);
  const [findText, setFindText] = useState('');
  const [replaceText, setReplaceText] = useState('');
  const [replaceField, setReplaceField] = useState<ReplaceTargetField>('all');
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [bulkCategory, setBulkCategory] = useState('');
  const [bulkReleases, setBulkReleases] = useState('');
  const [bulkKeywords, setBulkKeywords] = useState('');
  const [bulkKeywordMode, setBulkKeywordMode] = useState<'append' | 'replace'>('append');
  const [bulkIllustration, setBulkIllustration] = useState<YesNo | ''>('');
  const [bulkMature, setBulkMature] = useState<YesNo | ''>('');
  const [bulkEditorial, setBulkEditorial] = useState<YesNo | ''>('');

  // Opt-in Video Frame AI Tagging & Safe Large-File Guardrails (OFF by default)
  const [autoTagVideos, setAutoTagVideos] = useState(false);
  const [filenameOnlyMode, setFilenameOnlyMode] = useState(false);
  const [isBatchTagging, setIsBatchTagging] = useState(false);
  const [activeExtractRowId, setActiveExtractRowId] = useState<string | null>(null);
  const [endpointWarning, setEndpointWarning] = useState<string | null>(null);
  const [diagnosticsUpdatedAt, setDiagnosticsUpdatedAt] = useState<string | null>(null);
  const [showDiagnostics, setShowDiagnostics] = useState(false);

  // Optional BYO API Key (collapsed & session-only, off by default)
  const [byoOpen, setByoOpen] = useState(false);
  const [byoApiKey, setByoApiKey] = useState('');
  const [byoError, setByoError] = useState<string | null>(null);
  const [isSuggesting, setIsSuggesting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const visionPanelRef = useRef<HTMLDivElement | null>(null);
  const objectUrlsRef = useRef<Set<string>>(new Set());
  // Local File references for deferred opt-in extraction (never serialized or bundled)
  const videoFilesRef = useRef<Map<string, File>>(new Map());
  // Serial extraction queue enforcing concurrency = 1 across the entire tab
  const extractionQueueRef = useRef<Array<{ rowId: string; frameCount: number; autoAnalyze: boolean; initialRow: StockRow }>>([]);
  const isExtractionWorkerRunningRef = useRef(false);
  const cancelledRowIdsRef = useRef<Set<string>>(new Set());
  const byoApiKeyRef = useRef(byoApiKey);
  const presetRef = useRef(preset);
  const autoTagVideosRef = useRef(autoTagVideos);
  const filenameOnlyModeRef = useRef(filenameOnlyMode);

  useEffect(() => {
    byoApiKeyRef.current = byoApiKey;
  }, [byoApiKey]);

  useEffect(() => {
    presetRef.current = preset;
  }, [preset]);

  useEffect(() => {
    autoTagVideosRef.current = autoTagVideos;
  }, [autoTagVideos]);

  useEffect(() => {
    filenameOnlyModeRef.current = filenameOnlyMode;
  }, [filenameOnlyMode]);

  useEffect(() => {
    const urls = objectUrlsRef.current;
    const filesMap = videoFilesRef.current;
    const queue = extractionQueueRef.current;
    const cancelled = cancelledRowIdsRef.current;
    return () => {
      queue.forEach((job) => cancelled.add(job.rowId));
      queue.length = 0;
      filesMap.clear();
      urls.forEach((u) => URL.revokeObjectURL(u));
      urls.clear();
    };
  }, []);

  const flash = useCallback((msg: string) => {
    setStatusMessage(msg);
    window.setTimeout(() => {
      setStatusMessage((curr) => (curr === msg ? null : curr));
    }, 3500);
  }, []);

  const updateRow = useCallback((id: string, patch: Partial<StockRow>) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  }, []);

  const callByoGemini = useCallback(
    async (target: {
      fileName: string;
      title: string;
      description: string;
      frames?: string[];
      durationSec?: number;
      dimensions?: string;
      apiKey: string;
      targetPreset: MarketplacePresetId;
    }): Promise<Omit<LocalFrameCacheEntry, 'cachedAt'>> => {
      const hasFrames = Array.isArray(target.frames) && target.frames.length > 0;
      const promptText = hasFrames
        ? `Analyze these ${target.frames!.length} chronological preview frames from the local video "${target.fileName}" (${target.dimensions || 'unknown resolution'}, ${target.durationSec ? `${target.durationSec.toFixed(1)}s` : 'unknown duration'}) for ${target.targetPreset}. Return strict JSON with keys: "title" (plain text, no commas or symbols, <=70 chars), "description" (1 factual sentence, <=190 chars), "keywords" (array of 20-35 lowercase relevant keywords ordered most important first, no brand names or filler), "suggestedCategory" (short category name), and "reviewNote" (brief note only if recognizable people, logos, or editorial scenes appear, else "").`
        : `Return strict JSON with keys "title" (plain text, no commas or special characters, <=70 chars), "description" (1 factual sentence, <=190 chars), "keywords" (array of 20-30 lowercase relevant keywords ordered most important first, no brand names or filler), "suggestedCategory" (short category name), and "reviewNote" ("").
Filename: ${target.fileName}
Current title: ${target.title}
Current description: ${target.description}`;

      const parts: Array<Record<string, unknown>> = [];
      if (hasFrames) {
        for (const frame of target.frames!.slice(0, 6)) {
          const parsed = parseDataUrlToInlineData(frame);
          if (parsed) {
            parts.push({ inline_data: { mime_type: parsed.mime_type, data: parsed.data } });
          }
        }
      }
      parts.push({ text: promptText });

      const res = await fetch(
        'https://generativelanguage.googleapis.com/v1beta/models/gemini-helium:generateContent',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': target.apiKey.trim(),
          },
          body: JSON.stringify({
            contents: [{ parts }],
            generationConfig: { responseMimeType: 'application/json' },
          }),
        }
      );

      if (!res.ok) {
        throw new Error(`BYO key returned HTTP ${res.status}. Verify your key and quota.`);
      }
      const data = await res.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      const parsed = JSON.parse(rawText);
      const cleanTitle = sanitizeAdobeTitle(String(parsed.title || ''), 70);
      const cleanDesc = String(parsed.description || '').replace(/\s+/g, ' ').trim().slice(0, 200);
      const cleanKeywords = Array.isArray(parsed.keywords)
        ? analyzeKeywords(parsed.keywords.join(', ')).cleaned.slice(0, 50)
        : [];
      if (!cleanTitle && !cleanDesc && cleanKeywords.length === 0) {
        throw new Error('BYO model returned empty metadata.');
      }
      return {
        title: cleanTitle,
        description: cleanDesc,
        keywords: cleanKeywords,
        suggestedCategory: typeof parsed.suggestedCategory === 'string' ? parsed.suggestedCategory.trim().slice(0, 50) : '',
        reviewNote: typeof parsed.reviewNote === 'string' ? parsed.reviewNote.trim().slice(0, 180) : '',
      };
    },
    []
  );

  const analyzeVideoRow = useCallback(
    async (row: StockRow) => {
      const frames = row.extractedFrames || [];
      if (!frames.length) {
        updateRow(row.id, {
          aiStatus: 'needs-review',
          aiSource: 'filename-fallback',
          aiMessage: 'No preview frames extracted; edit manually or use Filename-to-Title.',
        });
        return;
      }

      const activePresetId = presetRef.current;
      const presetCacheKey = row.frameHash ? `${row.frameHash}:${activePresetId}` : undefined;

      // 1. Check local perceptual/SHA-256 hash + preset cache first (zero API quota)
      const localHit = readLocalFrameCache(presetCacheKey) || readLocalFrameCache(row.frameHash);
      if (localHit) {
        const mappedCat = mapSuggestedCategory(localHit.suggestedCategory, activePresetId);
        updateRow(row.id, {
          title: localHit.title || row.title,
          description: localHit.description || row.description,
          keywords: localHit.keywords.length ? localHit.keywords.join(', ') : row.keywords,
          category: row.category || mappedCat || row.category,
          aiStatus: 'filled',
          aiSource: 'local-cache',
          aiMessage: 'Loaded from local hash + preset cache (no upload).',
          aiReviewNote: localHit.reviewNote || '',
          isAnalyzingFrames: false,
        });
        flash(`Filled ${row.fileName} from local frame hash cache.`);
        return;
      }

      updateRow(row.id, {
        isAnalyzingFrames: true,
        aiMessage: `Sending ${frames.length} sampled frame${frames.length === 1 ? '' : 's'} to ${METADATA_ENDPOINT}…`,
      });

      const { width, height } = parseDimensionsPair(row.dimensions);
      let serverErrorMsg = '';
      let endpointStatusDetail = '';

      try {
        const res = await fetch(METADATA_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            frames,
            filename: row.fileName,
            duration: row.durationSec,
            width,
            height,
            preset: activePresetId,
            hash: row.frameHash,
          }),
        });

        const contentType = res.headers.get('content-type') || '';
        const data = contentType.includes('application/json') ? await res.json().catch(() => ({})) : {};

        if (res.ok && (data.title || data.description || (Array.isArray(data.keywords) && data.keywords.length))) {
          const keywordsArr = Array.isArray(data.keywords)
            ? analyzeKeywords(data.keywords.join(', ')).cleaned.slice(0, 50)
            : [];
          const cleanTitle = typeof data.title === 'string' && data.title.trim() ? data.title.trim() : row.title;
          const cleanDesc =
            typeof data.description === 'string' && data.description.trim()
              ? data.description.trim()
              : row.description;
          const rawCategory =
            typeof data.category === 'string' && data.category.trim()
              ? data.category.trim()
              : typeof data.suggestedCategory === 'string'
                ? data.suggestedCategory.trim()
                : '';
          const responseHash =
            typeof data.hash === 'string' && data.hash
              ? data.hash
              : typeof data.frameHash === 'string' && data.frameHash
                ? data.frameHash
                : row.frameHash;
          const mappedCat = mapSuggestedCategory(rawCategory, activePresetId);

          if (presetCacheKey) {
            writeLocalFrameCache(presetCacheKey, {
              title: cleanTitle,
              description: cleanDesc,
              keywords: keywordsArr,
              suggestedCategory: rawCategory,
              reviewNote: data.reviewNote,
            });
          }
          if (responseHash) {
            writeLocalFrameCache(`${responseHash}:${activePresetId}`, {
              title: cleanTitle,
              description: cleanDesc,
              keywords: keywordsArr,
              suggestedCategory: rawCategory,
              reviewNote: data.reviewNote,
            });
          }

          setEndpointWarning(null);
          updateRow(row.id, {
            title: cleanTitle,
            description: cleanDesc,
            keywords: keywordsArr.length ? keywordsArr.join(', ') : row.keywords,
            category: row.category || mappedCat || row.category,
            aiStatus: 'filled',
            aiSource: data.cached ? 'server-cache' : 'server-ai',
            aiMessage: data.cached
              ? `Matched ${METADATA_ENDPOINT} cache (${activePresetId}).`
              : `Drafted from ${frames.length} preview frames via ${METADATA_ENDPOINT}.`,
            aiReviewNote: typeof data.reviewNote === 'string' ? data.reviewNote : '',
            isAnalyzingFrames: false,
          });
          flash(
            data.cached
              ? `Filled ${row.fileName} from server cache.`
              : `Drafted metadata for ${row.fileName} from ${frames.length} frames.`
          );
          return;
        }

        const retrySec = Number(data?.retryAfterSeconds || res.headers.get('Retry-After') || 0);
        if (res.status === 405 || res.status === 404 || res.status >= 500) {
          endpointStatusDetail = `POST ${METADATA_ENDPOINT} returned HTTP ${res.status}${
            res.status === 405
              ? ' (Method Not Allowed — static/SPA fallback hit instead of Function route)'
              : res.status === 404
                ? ' (Function route not found)'
                : ''
          }`;
          serverErrorMsg = data?.error ? `${endpointStatusDetail}: ${data.error}` : endpointStatusDetail;
          setEndpointWarning(serverErrorMsg);
          setDiagnosticsUpdatedAt(new Date().toLocaleTimeString());
        } else if (res.status === 429) {
          serverErrorMsg =
            data?.error ||
            `POST ${METADATA_ENDPOINT} returned HTTP 429 (rate limit reached${retrySec ? ` — retry in ~${retrySec}s` : ''}).`;
          setEndpointWarning(serverErrorMsg);
          setDiagnosticsUpdatedAt(new Date().toLocaleTimeString());
        } else {
          serverErrorMsg = data?.error || `POST ${METADATA_ENDPOINT} returned HTTP ${res.status}.`;
          setEndpointWarning(serverErrorMsg);
          setDiagnosticsUpdatedAt(new Date().toLocaleTimeString());
        }
      } catch {
        endpointStatusDetail = `POST ${METADATA_ENDPOINT} failed (network or CORS error)`;
        serverErrorMsg = endpointStatusDetail;
        setEndpointWarning(serverErrorMsg);
        setDiagnosticsUpdatedAt(new Date().toLocaleTimeString());
      }

      // 2. Fallback to session-only BYO API key if user provided one (direct client-side vision)
      const activeByoKey = byoApiKeyRef.current.trim();
      if (activeByoKey) {
        try {
          const byoResult = await callByoGemini({
            fileName: row.fileName,
            title: row.title,
            description: row.description,
            frames,
            durationSec: row.durationSec,
            dimensions: row.dimensions,
            apiKey: activeByoKey,
            targetPreset: activePresetId,
          });
          const mappedCat = mapSuggestedCategory(byoResult.suggestedCategory, activePresetId);
          if (presetCacheKey) {
            writeLocalFrameCache(presetCacheKey, byoResult);
          }
          updateRow(row.id, {
            title: byoResult.title || row.title,
            description: byoResult.description || row.description,
            keywords: byoResult.keywords.length ? byoResult.keywords.join(', ') : row.keywords,
            category: row.category || mappedCat || row.category,
            aiStatus: 'filled',
            aiSource: 'byo',
            aiMessage: `${endpointStatusDetail || 'Server endpoint busy'} — filled via your session BYO API key.`,
            aiReviewNote: byoResult.reviewNote || '',
            isAnalyzingFrames: false,
          });
          flash(`Filled ${row.fileName} using your session BYO API key.`);
          return;
        } catch (byoErr) {
          serverErrorMsg =
            byoErr instanceof Error ? `${serverErrorMsg} (BYO error: ${byoErr.message})` : serverErrorMsg;
        }
      }

      // 3. Local heuristic draft generator (never leave Description empty or Keywords at 0/50)
      const draft = await generateLocalHeuristicDraft(
        {
          fileName: row.fileName,
          title: row.title,
          description: row.description,
          keywords: row.keywords,
          dimensions: row.dimensions,
          durationSec: row.durationSec,
          extractedFrames: frames,
        },
        activePresetId
      );
      const mappedCat = mapSuggestedCategory(draft.suggestedCategory, activePresetId);
      const keepExistingDesc = row.description.trim().length > 0;
      const keepExistingKeywords = analyzeKeywords(row.keywords).cleaned.length > 0;

      updateRow(row.id, {
        title: row.title.trim() ? row.title : draft.title,
        description: keepExistingDesc ? row.description : draft.description,
        keywords: keepExistingKeywords ? row.keywords : draft.keywords.join(', '),
        category: row.category || mappedCat || row.category,
        metaNote: 'Starter Draft',
        aiStatus: 'offline-draft',
        aiSource: 'heuristic-offline',
        aiMessage: `Prepared local starter draft with ${draft.keywords.length} keywords — review or enable Vision AI to refine.`,
        isAnalyzingFrames: false,
      });
      flash(`Created local Starter Draft for ${row.fileName}.`);
    },
    [callByoGemini, flash, updateRow]
  );

  const drainExtractionQueue = useCallback(async () => {
    if (isExtractionWorkerRunningRef.current) return;
    isExtractionWorkerRunningRef.current = true;

    try {
      while (extractionQueueRef.current.length > 0) {
        const job = extractionQueueRef.current.shift()!;
        if (cancelledRowIdsRef.current.has(job.rowId) || filenameOnlyModeRef.current) {
          cancelledRowIdsRef.current.delete(job.rowId);
          updateRow(job.rowId, {
            isExtractingFrames: false,
            extractProgress: undefined,
            metaNote: 'Filename-Only mode',
            aiStatus: 'filename-ready',
            aiMessage: 'Frame extraction skipped — row is ready for Filename-to-Title, CSV, and XMP export.',
          });
          continue;
        }

        const file = videoFilesRef.current.get(job.rowId);
        if (!file) {
          updateRow(job.rowId, {
            isExtractingFrames: false,
            extractProgress: undefined,
            metaNote: 'Filename/Manual Ready',
            aiStatus: 'filename-ready',
            aiMessage: 'Original file reference no longer available in memory. Re-drop the clip or edit metadata manually.',
          });
          continue;
        }

        setActiveExtractRowId(job.rowId);
        updateRow(job.rowId, {
          isExtractingFrames: true,
          extractProgress: { current: 0, total: job.frameCount },
          metaNote: `Sampling 0/${job.frameCount} frames…`,
          aiMessage: `Extracting ${job.frameCount} preview frame${job.frameCount === 1 ? '' : 's'} sequentially (1 clip at a time, 7s seek timeout)…`,
        });

        const extracted = await extractVideoFrames(file, {
          targetFrameCount: job.frameCount,
          onProgress: (current, total) => {
            updateRow(job.rowId, {
              extractProgress: { current, total },
              metaNote: `Sampling ${current}/${total} frames…`,
              aiMessage: `Extracting frame ${current} of ${total} locally (max ${FRAME_MAX_WIDTH}px wide, JPEG)…`,
            });
          },
          shouldAbort: () =>
            cancelledRowIdsRef.current.has(job.rowId) || filenameOnlyModeRef.current,
        });

        if (extracted.aborted || cancelledRowIdsRef.current.has(job.rowId)) {
          cancelledRowIdsRef.current.delete(job.rowId);
          updateRow(job.rowId, {
            isExtractingFrames: false,
            extractProgress: undefined,
            metaNote: 'Filename-Only mode',
            aiStatus: 'filename-ready',
            aiMessage: 'Switched to Filename-Only mode. Decoder released cleanly; CSV/XMP export remains ready.',
          });
          continue;
        }

        const nextDims =
          extracted.width && extracted.height ? `${extracted.width}×${extracted.height}` : undefined;
        const hasFrames = extracted.frames.length > 0;

        if (!hasFrames) {
          // Release large File reference after failed decode unless user manually retries? Keep for manual retry? Releasing keeps memory safe.
          videoFilesRef.current.delete(job.rowId);
          updateRow(job.rowId, {
            dimensions: nextDims,
            durationSec: extracted.duration || undefined,
            isExtractingFrames: false,
            extractProgress: undefined,
            metaNote: 'Filename/Manual Ready',
            aiStatus: 'filename-ready',
            aiSource: 'filename-fallback',
            aiMessage: `${extracted.errorReason || 'Could not decode video frames in this browser.'} Switched to Filename/Manual Ready.`,
          });
          continue;
        }

        // Extraction succeeded: release original large File reference to free memory immediately
        videoFilesRef.current.delete(job.rowId);

        const readyRow: StockRow = {
          ...job.initialRow,
          dimensions: nextDims,
          durationSec: extracted.duration || undefined,
          extractedFrames: extracted.frames,
          frameHash: extracted.frameHash || undefined,
          isExtractingFrames: false,
          extractProgress: undefined,
          metaNote: `${extracted.frames.length} frames sampled locally`,
          aiStatus: 'frames-ready',
          aiMessage: job.autoAnalyze
            ? 'Preview frames ready — drafting metadata…'
            : `Sampled ${extracted.frames.length} preview frames locally — click Analyze Frames to draft tags.`,
        };

        updateRow(job.rowId, {
          dimensions: readyRow.dimensions,
          durationSec: readyRow.durationSec,
          extractedFrames: readyRow.extractedFrames,
          frameHash: readyRow.frameHash,
          isExtractingFrames: false,
          extractProgress: undefined,
          metaNote: readyRow.metaNote,
          aiStatus: readyRow.aiStatus,
          aiMessage: readyRow.aiMessage,
        });

        if (job.autoAnalyze && !filenameOnlyModeRef.current) {
          await analyzeVideoRow(readyRow);
        }
      }
    } finally {
      setActiveExtractRowId(null);
      isExtractionWorkerRunningRef.current = false;
    }
  }, [analyzeVideoRow, updateRow]);

  const enqueueVideoExtraction = useCallback(
    (row: StockRow, frameCount: number, autoAnalyze: boolean) => {
      if (row.videoTier === 'oversized') return;
      if (!videoFilesRef.current.has(row.id)) {
        updateRow(row.id, {
          aiStatus: 'filename-ready',
          metaNote: 'Filename/Manual Ready',
          aiMessage: 'File reference is no longer loaded. Re-drop the clip to sample frames, or edit manually.',
        });
        return;
      }
      cancelledRowIdsRef.current.delete(row.id);
      const alreadyQueued = extractionQueueRef.current.some((j) => j.rowId === row.id);
      if (alreadyQueued || activeExtractRowId === row.id) return;

      updateRow(row.id, {
        isExtractingFrames: true,
        aiStatus: 'queued',
        metaNote: `Queued (${frameCount} frames)`,
        aiMessage: `Queued for sequential extraction (${frameCount} frame${frameCount === 1 ? '' : 's'}, max 1 video at a time).`,
      });
      extractionQueueRef.current.push({
        rowId: row.id,
        frameCount,
        autoAnalyze,
        initialRow: row,
      });
      void drainExtractionQueue();
    },
    [activeExtractRowId, drainExtractionQueue, updateRow]
  );

  const switchRowToFilenameOnly = useCallback(
    (rowId: string) => {
      cancelledRowIdsRef.current.add(rowId);
      extractionQueueRef.current = extractionQueueRef.current.filter((j) => j.rowId !== rowId);
      videoFilesRef.current.delete(rowId);
      updateRow(rowId, {
        isExtractingFrames: false,
        extractProgress: undefined,
        metaNote: 'Filename-Only mode',
        aiStatus: 'filename-ready',
        aiMessage: 'Switched to Filename-Only mode. Row remains fully editable for CSV and XMP export.',
      });
    },
    [updateRow]
  );

  const toggleFilenameOnlyMode = useCallback(
    (enabled: boolean) => {
      setFilenameOnlyMode(enabled);
      filenameOnlyModeRef.current = enabled;
      if (enabled) {
        if (activeExtractRowId) {
          cancelledRowIdsRef.current.add(activeExtractRowId);
        }
        const queuedIds = extractionQueueRef.current.map((j) => j.rowId);
        queuedIds.forEach((id) => cancelledRowIdsRef.current.add(id));
        extractionQueueRef.current = [];
        setRows((prev) =>
          prev.map((r) =>
            r.isExtractingFrames || r.aiStatus === 'queued'
              ? {
                  ...r,
                  isExtractingFrames: false,
                  extractProgress: undefined,
                  metaNote: 'Filename-Only mode',
                  aiStatus: 'filename-ready',
                  aiMessage:
                    'Switched to Filename-Only mode. Frame decoding cancelled; CSV/XMP export ready.',
                }
              : r
          )
        );
        flash('Filename-Only mode active — skipped pending video frame extractions.');
      } else {
        flash('Frame sampling re-enabled for new or opt-in videos.');
      }
    },
    [activeExtractRowId, flash]
  );

  const handleFiles = useCallback(
    async (fileList: FileList | File[]) => {
      const files = Array.from(fileList);
      if (!files.length) return;
      setIsParsing(true);
      const videoJobs: Array<{ row: StockRow; file: File }> = [];
      const autoTagActive = autoTagVideosRef.current;
      const fnOnly = filenameOnlyModeRef.current;

      try {
        const parsed = await Promise.all(
          files.map((f) => parseFileToRow(f, { autoTagActive, filenameOnlyMode: fnOnly }))
        );
        parsed.forEach((r, idx) => {
          if (r.previewUrl) objectUrlsRef.current.add(r.previewUrl);
          if (r.kind === 'video') {
            const file = files[idx];
            // Never hold >2 GB file references or store references when Filename-Only mode is active
            if (r.videoTier !== 'oversized' && !fnOnly) {
              videoFilesRef.current.set(r.id, file);
            }
            if (
              !fnOnly &&
              (r.videoTier === 'medium' || (r.videoTier === 'standard' && autoTagActive))
            ) {
              videoJobs.push({ row: r, file });
            }
          }
        });
        setRows((prev) => [...prev, ...parsed]);
        if (parsed.length > 0) {
          setActiveRowId((curr) => curr || parsed[0].id);
        }

        const oversizedCount = parsed.filter((r) => r.videoTier === 'oversized').length;
        const largeCount = parsed.filter((r) => r.videoTier === 'large').length;
        if (oversizedCount || largeCount) {
          flash(
            `Added ${parsed.length} file(s) locally (${largeCount ? `${largeCount} large opt-in` : ''}${largeCount && oversizedCount ? ', ' : ''}${oversizedCount ? `${oversizedCount} over 2 GB skipped` : ''}).`
          );
        } else if (videoJobs.length) {
          flash(
            `Added ${parsed.length} file(s) — queued ${videoJobs.length} video(s) for sequential frame sampling (1 at a time).`
          );
        } else {
          flash(`Added ${parsed.length} file${parsed.length === 1 ? '' : 's'} locally.`);
        }
      } finally {
        setIsParsing(false);
      }

      // Enqueue tiered extractions strictly 1-at-a-time via shared queue worker
      for (const job of videoJobs) {
        const count = job.row.videoTier === 'medium' ? 3 : 6;
        extractionQueueRef.current.push({
          rowId: job.row.id,
          frameCount: count,
          autoAnalyze: autoTagActive,
          initialRow: job.row,
        });
      }
      if (videoJobs.length) {
        void drainExtractionQueue();
      }
    },
    [drainExtractionQueue, flash]
  );

  const onDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragging(false);
      if (e.dataTransfer.files?.length) {
        void handleFiles(e.dataTransfer.files);
      }
    },
    [handleFiles]
  );

  const addSampleRows = () => {
    const sampleRows: StockRow[] = [
      {
        id: `sample-${Date.now()}-1`,
        selected: true,
        fileName: 'coffee_cup_linen.jpg',
        sizeBytes: 2451200,
        kind: 'image',
        dimensions: '4000×2667',
        metaNote: 'Sample asset',
        title: 'Minimal Ceramic Coffee Cup on Linen Table',
        description: 'White matte ceramic coffee cup on a textured linen table in soft morning sunlight.',
        keywords: 'coffee, ceramic cup, morning light, minimal, linen, cafe, warm shadow, breakfast',
        category: preset === 'adobe-stock' ? '4' : preset === 'shutterstock' ? 'Food and drink' : '',
        releases: '',
        illustration: 'No',
        matureContent: 'No',
        editorial: 'No',
      },
      {
        id: `sample-${Date.now()}-2`,
        selected: true,
        fileName: 'cloud_nodes_diagram.svg',
        sizeBytes: 42800,
        kind: 'vector',
        dimensions: '1920×1080',
        metaNote: 'Sample asset',
        title: 'Isometric Cloud Network Diagram Vector',
        description: 'Clean isometric vector illustration showing connected cloud server nodes and data flow.',
        keywords: 'cloud computing, network diagram, isometric, server, data flow, technology, vector, node',
        category: preset === 'adobe-stock' ? '19' : preset === 'shutterstock' ? 'Technology' : '',
        releases: '',
        illustration: 'Yes',
        matureContent: 'No',
        editorial: 'No',
      },
    ];
    setRows((prev) => [...prev, ...sampleRows]);
    setActiveRowId((curr) => curr || sampleRows[0].id);
    flash('Loaded 2 sample assets to test validation, CSV, and XMP ZIP export.');
  };

  const removeRow = useCallback((id: string) => {
    cancelledRowIdsRef.current.add(id);
    extractionQueueRef.current = extractionQueueRef.current.filter((j) => j.rowId !== id);
    videoFilesRef.current.delete(id);
    setRows((prev) => {
      const target = prev.find((r) => r.id === id);
      if (target?.previewUrl) {
        URL.revokeObjectURL(target.previewUrl);
        objectUrlsRef.current.delete(target.previewUrl);
      }
      const next = prev.filter((r) => r.id !== id);
      setActiveRowId((curr) => (curr === id ? (next[0]?.id ?? null) : curr));
      return next;
    });
    setExpandedXmpRowId((curr) => (curr === id ? null : curr));
  }, []);

  const clearAllRows = () => {
    extractionQueueRef.current.forEach((j) => cancelledRowIdsRef.current.add(j.rowId));
    extractionQueueRef.current = [];
    if (activeExtractRowId) cancelledRowIdsRef.current.add(activeExtractRowId);
    videoFilesRef.current.clear();
    rows.forEach((r) => {
      if (r.previewUrl) {
        URL.revokeObjectURL(r.previewUrl);
        objectUrlsRef.current.delete(r.previewUrl);
      }
    });
    setRows([]);
    setActiveRowId(null);
    setExpandedXmpRowId(null);
    flash('Cleared batch workspace and released local file references.');
  };

  const addEmptyRow = () => {
    const newRow: StockRow = {
      id: `manual-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      selected: true,
      fileName: `asset_${rows.length + 1}.jpg`,
      sizeBytes: 0,
      kind: 'image',
      metaNote: 'Manual row',
      title: '',
      description: '',
      keywords: '',
      category: '',
      releases: '',
      illustration: 'No',
      matureContent: 'No',
      editorial: 'No',
    };
    setRows((prev) => [...prev, newRow]);
    setActiveRowId(newRow.id);
  };

  const selectedCount = useMemo(() => rows.filter((r) => r.selected).length, [rows]);
  const allSelected = rows.length > 0 && selectedCount === rows.length;

  const toggleSelectAll = () => {
    setRows((prev) => prev.map((r) => ({ ...r, selected: !allSelected })));
  };

  const handleAutoTitleSelected = () => {
    const useSelected = selectedCount > 0;
    setRows((prev) =>
      prev.map((r) =>
        !useSelected || r.selected ? { ...r, title: filenameToTitle(r.fileName) } : r
      )
    );
    flash(`Generated Title Case titles for ${useSelected ? selectedCount : rows.length} row(s).`);
  };

  const handleCleanKeywordsSelected = () => {
    const useSelected = selectedCount > 0;
    let totalRemoved = 0;
    setRows((prev) =>
      prev.map((r) => {
        if (useSelected && !r.selected) return r;
        const analysis = analyzeKeywords(r.keywords);
        totalRemoved += analysis.duplicatesRemoved;
        return { ...r, keywords: analysis.cleanedString };
      })
    );
    flash(`Normalized lowercase & deduped keywords (${totalRemoved} duplicate(s) removed).`);
  };

  const handleFindReplace = () => {
    if (!findText) return;
    const escaped = findText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, caseSensitive ? 'g' : 'gi');
    const targetSelected = selectedCount > 0;
    let changes = 0;

    setRows((prev) =>
      prev.map((r) => {
        if (targetSelected && !r.selected) return r;
        const next = { ...r };
        const fields: Array<'title' | 'description' | 'keywords'> =
          replaceField === 'all' ? ['title', 'description', 'keywords'] : [replaceField];
        for (const f of fields) {
          const updated = next[f].replace(regex, replaceText);
          if (updated !== next[f]) {
            next[f] = f === 'keywords' ? analyzeKeywords(updated).cleanedString : updated;
            changes += 1;
          }
        }
        return next;
      })
    );
    flash(`Replaced text across ${changes} field(s).`);
  };

  const handleApplyToSelected = () => {
    if (selectedCount === 0) return;
    setRows((prev) =>
      prev.map((r) => {
        if (!r.selected) return r;
        const next = { ...r };
        if (bulkCategory.trim()) next.category = bulkCategory.trim();
        if (bulkReleases.trim()) next.releases = bulkReleases.trim();
        if (bulkKeywords.trim()) {
          next.keywords =
            bulkKeywordMode === 'append'
              ? analyzeKeywords(`${r.keywords}, ${bulkKeywords}`).cleanedString
              : analyzeKeywords(bulkKeywords).cleanedString;
        }
        if (bulkIllustration) next.illustration = bulkIllustration;
        if (bulkMature) next.matureContent = bulkMature;
        if (bulkEditorial) next.editorial = bulkEditorial;
        return next;
      })
    );
    flash(`Applied batch updates to ${selectedCount} selected row(s).`);
  };

  const csvContent = useMemo(
    () => buildCsv(rows, preset, vecteezyIncludeExt),
    [rows, preset, vecteezyIncludeExt]
  );

  const csvByteSize = useMemo(() => new TextEncoder().encode(csvContent).length, [csvContent]);

  const rowIssuesMap = useMemo(() => {
    const map = new Map<string, RowValidationIssue[]>();
    for (const row of rows) {
      map.set(row.id, validateRow(row, preset));
    }
    return map;
  }, [rows, preset]);

  const { totalIssueCount, errorCount } = useMemo(() => {
    let total = 0;
    let errors = 0;
    rowIssuesMap.forEach((arr) => {
      total += arr.length;
      errors += arr.filter((i) => i.level === 'error').length;
    });
    return { totalIssueCount: total, errorCount: errors };
  }, [rowIssuesMap]);

  const adobeBatchWarnings = useMemo(() => {
    if (preset !== 'adobe-stock') return [];
    const warnings: string[] = [];
    if (rows.length > MAX_ADOBE_ROWS) {
      warnings.push(`Row count (${rows.length}) exceeds Adobe Stock's 5,000-row CSV limit.`);
    }
    if (csvByteSize > MAX_ADOBE_BYTES) {
      warnings.push(`CSV size (${formatBytes(csvByteSize)}) exceeds Adobe Stock's 1 MB CSV limit.`);
    }
    return warnings;
  }, [preset, rows.length, csvByteSize]);

  const handleExportCsv = () => {
    if (!rows.length) return;
    const dateStamp = new Date().toISOString().split('T')[0];
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    downloadBlob(blob, `${preset}-metadata-${dateStamp}.csv`);
    flash(`Exported ${rows.length} row(s) as ${MARKETPLACE_PRESETS[preset].label} (${formatBytes(csvByteSize)}).`);
  };

  const handleCopyCsv = async () => {
    if (!rows.length) return;
    try {
      await navigator.clipboard.writeText(csvContent);
      setCopiedCsv(true);
      window.setTimeout(() => setCopiedCsv(false), 1800);
    } catch {
      flash('Clipboard blocked—use Export CSV to download.');
    }
  };

  const handleDownloadSingleXmp = (row: StockRow) => {
    const xmp = buildXmpSidecar(row);
    const base = stripExtension(row.fileName) || 'asset';
    downloadBlob(new Blob([xmp], { type: 'application/rdf+xml;charset=utf-8;' }), `${base}.xmp`);
    flash(`Downloaded ${base}.xmp sidecar.`);
  };

  const handleDownloadXmpZip = () => {
    if (!rows.length) return;
    const filesMap: Record<string, Uint8Array> = {};
    const usedNames = new Map<string, number>();

    for (const row of rows) {
      const base = stripExtension(row.fileName).replace(/[\\/:*?"<>|]/g, '_') || 'asset';
      const count = usedNames.get(base) || 0;
      usedNames.set(base, count + 1);
      const uniqueName = count === 0 ? `${base}.xmp` : `${base}_${count}.xmp`;
      filesMap[uniqueName] = strToU8(buildXmpSidecar(row));
    }

    const zipped = zipSync(filesMap, { level: 6 });
    const zipBytes = new Uint8Array(zipped);
    const dateStamp = new Date().toISOString().split('T')[0];
    downloadBlob(new Blob([zipBytes], { type: 'application/zip' }), `stock-xmp-sidecars-${dateStamp}.zip`);
    flash(`Downloaded ${rows.length} .xmp sidecar(s) in ZIP archive.`);
  };

  const readyVideoRows = useMemo(
    () =>
      rows.filter(
        (r) =>
          r.kind === 'video' &&
          !r.isExtractingFrames &&
          !r.isAnalyzingFrames &&
          (r.extractedFrames?.length || 0) > 0 &&
          (r.aiStatus === 'frames-ready' || r.aiStatus === 'needs-review' || r.aiStatus === 'offline-draft')
      ),
    [rows]
  );

  const handleTagReadyVideos = async () => {
    if (!readyVideoRows.length || isBatchTagging) return;
    setIsBatchTagging(true);
    try {
      for (const row of readyVideoRows) {
        await analyzeVideoRow(row);
      }
    } finally {
      setIsBatchTagging(false);
    }
  };

  const handleByoSuggest = async () => {
    const targetRow =
      rows.find((r) => r.id === activeRowId) || rows.find((r) => r.selected) || rows[0];
    if (!targetRow || !byoApiKey.trim()) return;
    setIsSuggesting(true);
    setByoError(null);
    try {
      const result = await callByoGemini({
        fileName: targetRow.fileName,
        title: targetRow.title,
        description: targetRow.description,
        frames: targetRow.extractedFrames,
        durationSec: targetRow.durationSec,
        dimensions: targetRow.dimensions,
        apiKey: byoApiKey.trim(),
        targetPreset: preset,
      });
      if (targetRow.frameHash) {
        writeLocalFrameCache(targetRow.frameHash, result);
      }
      const mappedCat = mapSuggestedCategory(result.suggestedCategory, preset);
      updateRow(targetRow.id, {
        title: result.title || targetRow.title,
        description: result.description || targetRow.description,
        keywords: result.keywords.length ? result.keywords.join(', ') : targetRow.keywords,
        category: targetRow.category || mappedCat || targetRow.category,
        aiStatus: 'filled',
        aiSource: 'byo',
        metaNote: 'Vision Ready',
        aiMessage: targetRow.extractedFrames?.length
          ? `Drafted from ${targetRow.extractedFrames.length} frames via session Vision AI key.`
          : 'Drafted from text metadata via session Vision AI key.',
        aiReviewNote: result.reviewNote || '',
      });
      flash(`Updated metadata for ${targetRow.fileName} with Vision AI.`);
    } catch (err) {
      setByoError(err instanceof Error ? err.message : 'Unable to generate suggestions.');
    } finally {
      setIsSuggesting(false);
    }
  };

  const activePreset = MARKETPLACE_PRESETS[preset];
  const activeRow = useMemo(
    () => rows.find((r) => r.id === activeRowId) || rows[0] || null,
    [rows, activeRowId]
  );

  const openVisionAiPanel = useCallback(() => {
    setByoOpen(true);
    window.requestAnimationFrame(() => {
      visionPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  }, []);

  const commitKeywordsToRow = useCallback(
    (row: StockRow, rawAddition: string) => {
      const cleanedIncoming = analyzeKeywords(rawAddition).cleaned;
      if (!cleanedIncoming.length) return;
      const merged = analyzeKeywords(`${row.keywords}, ${cleanedIncoming.join(', ')}`).cleaned;
      updateRow(row.id, { keywords: merged.join(', ') });
      setKeywordInput('');
    },
    [updateRow]
  );

  const handleCopyKeywords = useCallback(
    async (keywordsCsv: string) => {
      if (!keywordsCsv.trim()) return;
      try {
        await navigator.clipboard.writeText(keywordsCsv);
        setCopiedKeywords(true);
        window.setTimeout(() => setCopiedKeywords(false), 1600);
      } catch {
        flash('Clipboard blocked—switch to Text mode to copy keywords.');
      }
    },
    [flash]
  );

  const getQueueStatusMeta = (row: StockRow, issueList: RowValidationIssue[]) => {
    const hasErrors = issueList.some((i) => i.level === 'error');
    const hasWarns = issueList.some((i) => i.level === 'warn');

    if (row.aiStatus === 'queued') {
      return {
        dotClass: 'bg-[#38BDF8] animate-pulse',
        textClass: 'text-[#38BDF8]',
        label: row.extractProgress
          ? `Sampling ${row.extractProgress.current}/${row.extractProgress.total}`
          : 'Sampling',
      };
    }
    if (row.aiStatus === 'oversized-skip') {
      return { dotClass: 'bg-rose-400', textClass: 'text-rose-300', label: '>2 GB · Manual' };
    }
    if (row.aiStatus === 'large-opt-in') {
      return { dotClass: 'bg-amber-400', textClass: 'text-amber-300', label: 'Large · Opt-in' };
    }
    if (row.aiStatus === 'offline-draft') {
      return { dotClass: 'bg-amber-400', textClass: 'text-amber-200', label: 'Starter Draft' };
    }
    if (row.aiStatus === 'needs-review') {
      return { dotClass: 'bg-amber-400', textClass: 'text-amber-200', label: 'Needs Review' };
    }
    if (row.aiStatus === 'frames-ready') {
      return { dotClass: 'bg-[#38BDF8]', textClass: 'text-[#38BDF8]', label: 'Frames Ready' };
    }
    if (hasErrors) {
      return {
        dotClass: 'bg-rose-400',
        textClass: 'text-rose-300',
        label: `${issueList.length} issue${issueList.length === 1 ? '' : 's'}`,
      };
    }
    if (hasWarns) {
      return {
        dotClass: 'bg-amber-400',
        textClass: 'text-amber-300',
        label: `${issueList.length} warning${issueList.length === 1 ? '' : 's'}`,
      };
    }
    if (row.aiStatus === 'filled') {
      return { dotClass: 'bg-[#10B981]', textClass: 'text-[#10B981]', label: 'Filled' };
    }
    return { dotClass: 'bg-[#10B981]', textClass: 'text-[#10B981]', label: 'Ready' };
  };

  return (
    <div className="space-y-8" id="stock-metadata-studio-root">
      {/* Main Commercial Studio Shell */}
      <section className="rounded-2xl border border-[rgba(148,163,184,0.16)] bg-[#0F172A] shadow-2xl overflow-hidden">
        {/* 1. Clean Top Workspace Bar */}
        <div className="bg-[#111C33] px-4 sm:px-6 py-4 border-b border-[rgba(148,163,184,0.16)] space-y-3">
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
            {/* Preset Selector (Segmented) */}
            <div className="flex flex-wrap items-center gap-3 min-w-0">
              <div
                role="tablist"
                aria-label="Marketplace CSV preset"
                className="inline-flex items-center p-1 rounded-xl bg-[#0F172A] border border-[rgba(148,163,184,0.16)] overflow-x-auto max-w-full"
              >
                {(Object.keys(MARKETPLACE_PRESETS) as MarketplacePresetId[]).map((pid) => {
                  const p = MARKETPLACE_PRESETS[pid];
                  const isActive = preset === pid;
                  return (
                    <button
                      key={pid}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setPreset(pid)}
                      className={`whitespace-nowrap shrink-0 px-3.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#38BDF8]/15 text-[#38BDF8] shadow-[inset_0_0_0_1px_rgba(56,189,248,0.45)]'
                          : 'text-slate-300 hover:text-[#E2E8F0]'
                      }`}
                    >
                      {p.shortLabel}
                    </button>
                  );
                })}
              </div>

              {/* Quiet Tabular Batch Summary */}
              <div className="flex items-center gap-2.5 text-xs font-medium text-slate-300 tabular-nums whitespace-nowrap">
                <span className="font-bold text-[#E2E8F0]">
                  {rows.length} {rows.length === 1 ? 'asset' : 'assets'}
                </span>
                {rows.length > 0 && (
                  <>
                    <span className="text-slate-600" aria-hidden="true">·</span>
                    <span className="text-slate-400">{formatBytes(csvByteSize)} CSV</span>
                    <span className="text-slate-600" aria-hidden="true">·</span>
                    {errorCount > 0 ? (
                      <span className="inline-flex items-center gap-1.5 text-rose-300 font-semibold">
                        <span className="w-2 h-2 rounded-full bg-rose-400" />
                        {totalIssueCount} to fix
                      </span>
                    ) : totalIssueCount > 0 ? (
                      <span className="inline-flex items-center gap-1.5 text-amber-300 font-semibold">
                        <span className="w-2 h-2 rounded-full bg-amber-400" />
                        {totalIssueCount} warning{totalIssueCount === 1 ? '' : 's'}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-[#10B981] font-semibold">
                        <span className="w-2 h-2 rounded-full bg-[#10B981]" />
                        Ready
                      </span>
                    )}
                  </>
                )}
              </div>
            </div>

            {/* Primary Export Controls */}
            <div className="flex items-center gap-2.5 shrink-0 max-w-full overflow-x-auto pb-0.5 xl:pb-0">
              {statusMessage && (
                <span className="hidden 2xl:inline-block text-xs font-medium text-[#38BDF8] truncate max-w-[260px] mr-1">
                  {statusMessage}
                </span>
              )}
              <button
                type="button"
                onClick={() => void handleCopyCsv()}
                disabled={!rows.length}
                className="whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#0F172A] hover:bg-[#162238] disabled:opacity-40 disabled:cursor-not-allowed border border-[rgba(148,163,184,0.2)] text-[#E2E8F0] text-xs font-semibold transition-colors cursor-pointer"
              >
                {copiedCsv ? (
                  <Check className="w-4 h-4 text-[#10B981]" />
                ) : (
                  <Copy className="w-4 h-4 text-[#38BDF8]" />
                )}
                {copiedCsv ? 'Copied' : 'Copy CSV'}
              </button>
              <button
                type="button"
                onClick={handleDownloadXmpZip}
                disabled={!rows.length}
                className="whitespace-nowrap shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F172A] hover:bg-[#10B981]/15 disabled:opacity-40 disabled:cursor-not-allowed border border-[#10B981]/45 text-[#10B981] text-xs font-bold transition-colors cursor-pointer"
              >
                <Archive className="w-4 h-4" />
                XMP ZIP
              </button>
              <button
                type="button"
                onClick={handleExportCsv}
                disabled={!rows.length}
                className="whitespace-nowrap shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#38BDF8] hover:bg-sky-300 disabled:opacity-40 disabled:cursor-not-allowed text-slate-950 text-xs font-bold transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Export CSV{rows.length > 0 ? ` (${rows.length})` : ''}
              </button>
            </div>
          </div>

          {/* Quiet Secondary Line: CSV Schema + Local Privacy */}
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 text-xs text-slate-400">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 min-w-0">
              <span className="truncate">
                Columns: <span className="font-mono text-slate-300">{activePreset.headers.join(', ')}</span>
              </span>
              {preset === 'vecteezy' && (
                <label className="inline-flex items-center gap-1.5 text-[#38BDF8] font-medium whitespace-nowrap cursor-pointer">
                  <input
                    type="checkbox"
                    checked={vecteezyIncludeExt}
                    onChange={(e) => setVecteezyIncludeExt(e.target.checked)}
                    className="accent-[#38BDF8] cursor-pointer"
                  />
                  Include extension ({vecteezyIncludeExt ? 'Web upload' : 'FTP'})
                </label>
              )}
            </div>
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-slate-400">
              <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
              Local browser processing · Large videos stay on device
            </span>
          </div>

          {statusMessage && (
            <p className="2xl:hidden text-xs font-medium text-[#38BDF8]">{statusMessage}</p>
          )}
        </div>

        {/* Adobe Batch Limit Warnings (only when actual limits exceeded) */}
        {adobeBatchWarnings.length > 0 && (
          <div className="bg-rose-500/10 border-b border-rose-500/35 px-4 sm:px-6 py-3 text-xs text-rose-200 flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
            <div className="space-y-0.5">
              {adobeBatchWarnings.map((w) => (
                <p key={w}>{w}</p>
              ))}
            </div>
          </div>
        )}

        {/* Expandable Batch Tools Bar (Find & Replace + Bulk Apply) */}
        {showBatchTools && rows.length > 0 && (
          <div className="bg-[#0F172A] border-b border-[rgba(148,163,184,0.16)] px-4 sm:px-6 py-4 grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="space-y-2.5 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold text-[#38BDF8] flex items-center gap-1.5">
                  <Replace className="w-3.5 h-3.5" />
                  Find &amp; Replace ({selectedCount > 0 ? `${selectedCount} selected` : 'all assets'})
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleAutoTitleSelected}
                    className="whitespace-nowrap px-2.5 py-1 rounded-md bg-[#111C33] hover:bg-[#38BDF8]/15 border border-[rgba(148,163,184,0.18)] text-[11px] font-semibold text-[#E2E8F0] hover:text-[#38BDF8] cursor-pointer"
                  >
                    Filename → Title
                  </button>
                  <button
                    type="button"
                    onClick={handleCleanKeywordsSelected}
                    className="whitespace-nowrap px-2.5 py-1 rounded-md bg-[#111C33] hover:bg-[#10B981]/15 border border-[rgba(148,163,184,0.18)] text-[11px] font-semibold text-[#E2E8F0] hover:text-[#10B981] cursor-pointer"
                  >
                    Clean Tags
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={findText}
                  onChange={(e) => setFindText(e.target.value)}
                  placeholder="Find text..."
                  className="rounded-lg border border-[rgba(148,163,184,0.2)] bg-[#111C33] px-3 py-2 text-xs text-[#E2E8F0] placeholder:text-slate-500 focus:border-[#38BDF8] focus:outline-none"
                />
                <input
                  type="text"
                  value={replaceText}
                  onChange={(e) => setReplaceText(e.target.value)}
                  placeholder="Replace with..."
                  className="rounded-lg border border-[rgba(148,163,184,0.2)] bg-[#111C33] px-3 py-2 text-xs text-[#E2E8F0] placeholder:text-slate-500 focus:border-[#38BDF8] focus:outline-none"
                />
              </div>
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <select
                  value={replaceField}
                  onChange={(e) => setReplaceField(e.target.value as ReplaceTargetField)}
                  className="rounded-lg border border-[rgba(148,163,184,0.2)] bg-[#111C33] px-2.5 py-1.5 text-slate-200 focus:outline-none"
                >
                  <option value="all">All text fields</option>
                  <option value="title">Title only</option>
                  <option value="description">Description only</option>
                  <option value="keywords">Keywords only</option>
                </select>
                <label className="inline-flex items-center gap-1.5 text-slate-400 cursor-pointer whitespace-nowrap">
                  <input
                    type="checkbox"
                    checked={caseSensitive}
                    onChange={(e) => setCaseSensitive(e.target.checked)}
                    className="accent-[#38BDF8]"
                  />
                  Match case
                </label>
                <button
                  type="button"
                  onClick={handleFindReplace}
                  disabled={!findText}
                  className="ml-auto whitespace-nowrap inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#38BDF8]/15 hover:bg-[#38BDF8]/25 disabled:opacity-40 border border-[#38BDF8]/40 text-[#38BDF8] text-xs font-semibold cursor-pointer"
                >
                  <Search className="w-3.5 h-3.5" />
                  Run Replace
                </button>
              </div>
            </div>

            <div className="space-y-2.5 border-t lg:border-t-0 lg:border-l border-[rgba(148,163,184,0.16)] pt-4 lg:pt-0 lg:pl-5 min-w-0">
              <p className="text-xs font-bold text-[#10B981]">
                Apply to Selected ({selectedCount})
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <input
                  type="text"
                  value={bulkCategory}
                  onChange={(e) => setBulkCategory(e.target.value)}
                  placeholder={preset === 'adobe-stock' ? 'Category (1–21)' : 'Category'}
                  className="rounded-lg border border-[rgba(148,163,184,0.2)] bg-[#111C33] px-3 py-2 text-xs text-[#E2E8F0] placeholder:text-slate-500 focus:border-[#38BDF8] focus:outline-none"
                />
                <input
                  type="text"
                  value={bulkReleases}
                  onChange={(e) => setBulkReleases(e.target.value)}
                  placeholder="Releases filename"
                  className="rounded-lg border border-[rgba(148,163,184,0.2)] bg-[#111C33] px-3 py-2 text-xs text-[#E2E8F0] placeholder:text-slate-500 focus:border-[#38BDF8] focus:outline-none"
                />
                <select
                  value={bulkKeywordMode}
                  onChange={(e) => setBulkKeywordMode(e.target.value as 'append' | 'replace')}
                  className="rounded-lg border border-[rgba(148,163,184,0.2)] bg-[#111C33] px-2.5 py-2 text-xs text-slate-200 focus:outline-none"
                >
                  <option value="append">Append keywords</option>
                  <option value="replace">Replace keywords</option>
                </select>
              </div>
              <input
                type="text"
                value={bulkKeywords}
                onChange={(e) => setBulkKeywords(e.target.value)}
                placeholder="Shared keywords (comma-separated)..."
                className="w-full rounded-lg border border-[rgba(148,163,184,0.2)] bg-[#111C33] px-3 py-2 text-xs text-[#E2E8F0] placeholder:text-slate-500 focus:border-[#38BDF8] focus:outline-none"
              />
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <select
                  value={bulkIllustration}
                  onChange={(e) => setBulkIllustration(e.target.value as YesNo | '')}
                  className="rounded-lg border border-[rgba(148,163,184,0.2)] bg-[#111C33] px-2.5 py-1.5 text-slate-300"
                >
                  <option value="">Illustration: keep</option>
                  <option value="Yes">Illustration: Yes</option>
                  <option value="No">Illustration: No</option>
                </select>
                <select
                  value={bulkMature}
                  onChange={(e) => setBulkMature(e.target.value as YesNo | '')}
                  className="rounded-lg border border-[rgba(148,163,184,0.2)] bg-[#111C33] px-2.5 py-1.5 text-slate-300"
                >
                  <option value="">Mature: keep</option>
                  <option value="Yes">Mature: Yes</option>
                  <option value="No">Mature: No</option>
                </select>
                <select
                  value={bulkEditorial}
                  onChange={(e) => setBulkEditorial(e.target.value as YesNo | '')}
                  className="rounded-lg border border-[rgba(148,163,184,0.2)] bg-[#111C33] px-2.5 py-1.5 text-slate-300"
                >
                  <option value="">Editorial: keep</option>
                  <option value="Yes">Editorial: Yes</option>
                  <option value="No">Editorial: No</option>
                </select>
                <button
                  type="button"
                  onClick={handleApplyToSelected}
                  disabled={selectedCount === 0}
                  className="ml-auto whitespace-nowrap px-3.5 py-1.5 rounded-lg bg-[#10B981]/15 hover:bg-[#10B981]/25 disabled:opacity-40 border border-[#10B981]/40 text-[#10B981] font-semibold cursor-pointer"
                >
                  Apply Selected
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 2. Master-Detail Split Studio */}
        <div className="p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-[330px_minmax(0,1fr)] xl:grid-cols-[360px_minmax(0,1fr)] gap-5 items-stretch">
          {/* LEFT: Compact Batch Queue */}
          <aside className="rounded-xl border border-[rgba(148,163,184,0.16)] bg-[#111C33] flex flex-col overflow-hidden min-w-0">
            {/* Compact Dropzone */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={onDrop}
              className={`p-4 border-b border-[rgba(148,163,184,0.16)] space-y-3 transition-colors ${
                isDragging
                  ? 'bg-[radial-gradient(circle_at_top,rgba(56,189,248,0.18),rgba(17,28,51,1)_75%)]'
                  : 'bg-[#111C33]'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept=".jpg,.jpeg,.png,.webp,.svg,.eps,.ai,.mp4,.mov,.webm,image/*,video/*"
                onChange={(e) => {
                  if (e.target.files?.length) void handleFiles(e.target.files);
                  e.target.value = '';
                }}
                className="hidden"
              />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className={`w-full rounded-xl border-2 border-dashed px-3 py-5 text-center transition-colors cursor-pointer space-y-1.5 ${
                  isDragging
                    ? 'border-[#38BDF8] bg-[#38BDF8]/10'
                    : 'border-[rgba(148,163,184,0.28)] bg-[#0F172A]/75 hover:border-[#38BDF8]/60 hover:bg-[#0F172A]'
                }`}
              >
                <div className="w-9 h-9 mx-auto rounded-lg bg-[#162238] border border-[#38BDF8]/30 flex items-center justify-center text-[#38BDF8]">
                  {isParsing ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <UploadCloud className="w-4 h-4" />
                  )}
                </div>
                <p className="text-sm font-bold text-[#E2E8F0]">Drop media or browse</p>
                <p className="text-[11px] text-slate-400 leading-snug">
                  {SUPPORTED_FORMATS.join(' · ')}
                </p>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={addEmptyRow}
                  className="flex-1 whitespace-nowrap inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#0F172A] hover:bg-[#162238] border border-[rgba(148,163,184,0.18)] text-[#E2E8F0] text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 text-[#38BDF8]" />
                  Blank
                </button>
                <button
                  type="button"
                  onClick={addSampleRows}
                  className="flex-1 whitespace-nowrap inline-flex items-center justify-center px-3 py-2 rounded-lg bg-[#0F172A] hover:bg-[#162238] border border-[rgba(148,163,184,0.18)] text-slate-300 hover:text-[#E2E8F0] text-xs font-semibold transition-colors cursor-pointer"
                >
                  Samples
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 text-[11px]">
                <label className="inline-flex items-center gap-1.5 text-slate-300 cursor-pointer select-none whitespace-nowrap">
                  <input
                    type="checkbox"
                    checked={autoTagVideos}
                    disabled={filenameOnlyMode}
                    onChange={(e) => setAutoTagVideos(e.target.checked)}
                    className="accent-[#38BDF8] cursor-pointer disabled:opacity-40"
                  />
                  <span className={filenameOnlyMode ? 'opacity-50' : ''}>Auto-tag videos</span>
                </label>
                <label className="inline-flex items-center gap-1.5 text-slate-400 cursor-pointer select-none whitespace-nowrap">
                  <input
                    type="checkbox"
                    checked={filenameOnlyMode}
                    onChange={(e) => toggleFilenameOnlyMode(e.target.checked)}
                    className="accent-amber-400 cursor-pointer"
                  />
                  <span>Filename-only</span>
                </label>
              </div>
            </div>

            {/* Queue Header / Bulk Controls */}
            {rows.length > 0 && (
              <div className="px-3.5 py-2.5 border-b border-[rgba(148,163,184,0.14)] bg-[#0F172A]/60 flex items-center justify-between gap-2">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-300 cursor-pointer whitespace-nowrap tabular-nums">
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={toggleSelectAll}
                    className="accent-[#38BDF8] cursor-pointer"
                  />
                  {selectedCount}/{rows.length} selected
                </label>
                <div className="flex items-center gap-1.5 shrink-0">
                  {readyVideoRows.length > 0 && (
                    <button
                      type="button"
                      onClick={() => void handleTagReadyVideos()}
                      disabled={isBatchTagging}
                      title="Tag ready video clips"
                      className="whitespace-nowrap inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#38BDF8]/15 hover:bg-[#38BDF8]/25 disabled:opacity-50 border border-[#38BDF8]/40 text-[#38BDF8] text-[11px] font-bold cursor-pointer"
                    >
                      {isBatchTagging ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <Sparkles className="w-3 h-3" />
                      )}
                      Tag ({readyVideoRows.length})
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setShowBatchTools((v) => !v)}
                    className={`whitespace-nowrap inline-flex items-center gap-1 px-2.5 py-1 rounded-md border text-[11px] font-semibold transition-colors cursor-pointer ${
                      showBatchTools
                        ? 'bg-[#38BDF8]/15 border-[#38BDF8]/50 text-[#38BDF8]'
                        : 'bg-[#111C33] border-[rgba(148,163,184,0.18)] text-slate-300 hover:text-[#E2E8F0]'
                    }`}
                  >
                    <SlidersHorizontal className="w-3 h-3" />
                    Batch
                  </button>
                  <button
                    type="button"
                    onClick={clearAllRows}
                    title="Clear queue"
                    aria-label="Clear batch queue"
                    className="p-1.5 rounded-md border border-[rgba(148,163,184,0.18)] text-slate-400 hover:text-rose-400 hover:border-rose-500/40 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* Queue Items List */}
            {rows.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-1.5">
                <p className="text-xs font-semibold text-slate-300">Queue is empty</p>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Added photos, vectors, and video clips appear here.
                </p>
              </div>
            ) : (
              <ul
                role="listbox"
                aria-label="Batch queue"
                className="flex-1 overflow-y-auto max-h-[360px] lg:max-h-[680px] divide-y divide-[rgba(148,163,184,0.12)]"
              >
                {rows.map((row) => {
                  const isActive = activeRow?.id === row.id;
                  const issueList = rowIssuesMap.get(row.id) || [];
                  const status = getQueueStatusMeta(row, issueList);
                  const ext = getFileExtensionBadge(row.fileName);
                  const dur = formatDurationBadge(row.durationSec);
                  const queueSpec = [
                    ext,
                    row.sizeBytes > 0 ? formatBytes(row.sizeBytes) : '',
                    dur || '',
                  ]
                    .filter(Boolean)
                    .join(' · ');

                  return (
                    <li key={row.id}>
                      <div
                        role="option"
                        tabIndex={0}
                        aria-selected={isActive}
                        onClick={() => setActiveRowId(row.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setActiveRowId(row.id);
                          }
                        }}
                        className={`px-3.5 py-3 flex items-center gap-3 transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-[#162238] shadow-[inset_0_0_0_1px_rgba(56,189,248,0.42)]'
                            : 'hover:bg-[#162238]/60'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={row.selected}
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) => updateRow(row.id, { selected: e.target.checked })}
                          aria-label={`Select ${row.fileName} for batch actions`}
                          className="accent-[#38BDF8] w-4 h-4 shrink-0 cursor-pointer"
                        />

                        <div className="w-11 h-11 rounded-lg bg-[#0F172A] border border-[rgba(148,163,184,0.18)] overflow-hidden flex items-center justify-center shrink-0">
                          {row.previewUrl ? (
                            <img
                              src={row.previewUrl}
                              alt=""
                              className="w-full h-full object-cover"
                            />
                          ) : row.extractedFrames && row.extractedFrames.length > 0 ? (
                            <img
                              src={row.extractedFrames[0]}
                              alt=""
                              className="w-full h-full object-cover"
                            />
                          ) : row.kind === 'video' ? (
                            row.isExtractingFrames ? (
                              <Loader2 className="w-4 h-4 text-[#38BDF8] animate-spin" />
                            ) : (
                              <Film className="w-4 h-4 text-[#38BDF8]" />
                            )
                          ) : row.kind === 'vector' ? (
                            <PenTool className="w-4 h-4 text-amber-400" />
                          ) : (
                            <ImageIcon className="w-4 h-4 text-slate-400" />
                          )}
                        </div>

                        <div className="min-w-0 flex-1 space-y-1">
                          <p
                            className={`text-sm font-semibold truncate leading-tight ${
                              isActive ? 'text-[#E2E8F0]' : 'text-slate-200'
                            }`}
                          >
                            {row.fileName}
                          </p>
                          <div className="flex items-center justify-between gap-2 text-[11px]">
                            <span className="text-slate-400 tabular-nums truncate">
                              {queueSpec}
                            </span>
                            <span
                              className={`inline-flex items-center gap-1.5 font-semibold whitespace-nowrap shrink-0 ${status.textClass}`}
                            >
                              <span className={`w-1.5 h-1.5 rounded-full ${status.dotClass}`} />
                              {status.label}
                            </span>
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </aside>

          {/* RIGHT: Focused Asset Inspector */}
          <div className="rounded-xl border border-[rgba(148,163,184,0.16)] bg-[#111C33] flex flex-col overflow-hidden min-w-0">
            {!activeRow ? (
              <div className="flex-1 min-h-[420px] flex flex-col items-center justify-center p-8 sm:p-12 text-center space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-[#0F172A] border border-[rgba(148,163,184,0.18)] flex items-center justify-center text-[#38BDF8]">
                  <FileSpreadsheet className="w-7 h-7" />
                </div>
                <div className="space-y-2 max-w-md">
                  <h2 className="text-xl font-bold text-[#E2E8F0] tracking-tight">
                    Ready to tag your next batch
                  </h2>
                  <p className="text-sm text-slate-400 leading-relaxed">
                    Drop images, vectors, or 500 MB–2 GB video clips into the queue to edit titles, descriptions, chip-based keywords, and export marketplace-ready CSV or XMP sidecars.
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="whitespace-nowrap inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#38BDF8] hover:bg-sky-300 text-slate-950 text-sm font-bold transition-colors cursor-pointer"
                  >
                    <UploadCloud className="w-4 h-4" />
                    Select Files
                  </button>
                  <button
                    type="button"
                    onClick={addSampleRows}
                    className="whitespace-nowrap inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F172A] hover:bg-[#162238] border border-[rgba(148,163,184,0.22)] text-[#E2E8F0] text-sm font-semibold transition-colors cursor-pointer"
                  >
                    Load Sample Batch
                  </button>
                </div>
              </div>
            ) : (
              (() => {
                const row = activeRow;
                const kw = analyzeKeywords(row.keywords);
                const issues = rowIssuesMap.get(row.id) || [];
                const fileIssues = issues.filter((i) => i.field === 'filename');
                const titleIssues = issues.filter((i) => i.field === 'title');
                const descIssues = issues.filter((i) => i.field === 'description');
                const kwIssues = issues.filter((i) => i.field === 'keywords');
                const catIssues = issues.filter((i) => i.field === 'category');
                const relIssues = issues.filter((i) => i.field === 'releases');
                const isXmpOpen = expandedXmpRowId === row.id;
                const extBadge = getFileExtensionBadge(row.fileName);
                const specParts = [
                  extBadge,
                  row.sizeBytes > 0 ? formatBytes(row.sizeBytes) : '',
                  row.dimensions || '',
                  formatDurationBadge(row.durationSec) || '',
                ].filter(Boolean);
                const filenameOverAdobe = preset === 'adobe-stock' && row.fileName.length > 30;
                const titleOverAdobe = preset === 'adobe-stock' && row.title.length > 70;
                const titleHasSpecial =
                  preset === 'adobe-stock' && /[,;:"'!?@#$%^&*()=+[\]{}|\\/<>~`]/.test(row.title);
                const relOverAdobe = preset === 'adobe-stock' && row.releases.length > 30;
                const descOutOfRange =
                  preset === 'shutterstock' &&
                  (row.description.trim().length < 5 || row.description.trim().length > 200);
                const kwCountBad =
                  kw.cleaned.length > activePreset.maxKeywords ||
                  (preset === 'shutterstock' && kw.cleaned.length < 7);

                return (
                  <div className="flex flex-col flex-1 min-w-0">
                    {/* Inspector Header */}
                    <div className="bg-[#162238]/80 px-5 sm:px-6 py-4 border-b border-[rgba(148,163,184,0.16)] space-y-3.5">
                      <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                        <div className="w-12 h-12 rounded-xl bg-[#0F172A] border border-[rgba(148,163,184,0.2)] overflow-hidden flex items-center justify-center shrink-0">
                          {row.previewUrl ? (
                            <img src={row.previewUrl} alt="" className="w-full h-full object-cover" />
                          ) : row.extractedFrames && row.extractedFrames.length > 0 ? (
                            <img
                              src={row.extractedFrames[0]}
                              alt={`Preview frame for ${row.fileName}`}
                              className="w-full h-full object-cover"
                            />
                          ) : row.kind === 'video' ? (
                            row.isExtractingFrames ? (
                              <Loader2 className="w-5 h-5 text-[#38BDF8] animate-spin" />
                            ) : (
                              <Film className="w-5 h-5 text-[#38BDF8]" />
                            )
                          ) : row.kind === 'vector' ? (
                            <PenTool className="w-5 h-5 text-amber-400" />
                          ) : (
                            <ImageIcon className="w-5 h-5 text-slate-400" />
                          )}
                        </div>

                        <div className="min-w-0 flex-1 space-y-1.5">
                          <div className="flex items-center gap-2 min-w-0">
                            <input
                              type="text"
                              value={row.fileName}
                              onChange={(e) => updateRow(row.id, { fileName: e.target.value })}
                              aria-label="Asset filename"
                              className={`min-w-0 flex-1 rounded-lg border bg-[#0F172A] px-3.5 py-2 text-sm font-mono font-semibold text-[#E2E8F0] focus:outline-none ${
                                filenameOverAdobe
                                  ? 'border-amber-500/70 focus:border-amber-400'
                                  : 'border-[rgba(148,163,184,0.22)] focus:border-[#38BDF8]'
                              }`}
                            />
                            {preset === 'adobe-stock' && (
                              <span
                                className={`whitespace-nowrap shrink-0 text-xs font-bold tabular-nums px-2.5 py-2 rounded-lg border ${
                                  filenameOverAdobe
                                    ? 'bg-amber-500/15 border-amber-500/50 text-amber-200'
                                    : 'bg-[#10B981]/12 border-[#10B981]/40 text-[#10B981]'
                                }`}
                              >
                                {row.fileName.length}/30
                              </span>
                            )}
                          </div>

                          {fileIssues.length > 0 && (
                            <div className="flex flex-wrap items-center gap-2 text-xs text-amber-300">
                              <span className="inline-flex items-center gap-1.5">
                                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                                {fileIssues.map((i) => i.message).join(' · ')}
                              </span>
                              {filenameOverAdobe && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateRow(row.id, {
                                      fileName: trimFilenameKeepingExt(row.fileName, 30),
                                    })
                                  }
                                  className="whitespace-nowrap inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/50 text-amber-200 text-xs font-semibold cursor-pointer"
                                >
                                  <Scissors className="w-3 h-3" />
                                  Trim to 30
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Inspector Meta & Action Row */}
                      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 pt-3 border-t border-[rgba(148,163,184,0.14)]">
                        <div className="flex flex-wrap items-center gap-2.5 min-w-0 flex-1">
                          <span className="text-sm font-semibold tabular-nums text-slate-200 whitespace-nowrap">
                            {specParts.join(' · ')}
                          </span>

                          {/* Calm Contextual Status Badge */}
                          {row.aiStatus === 'queued' && (
                            <span className="whitespace-nowrap inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#38BDF8]/15 border border-[#38BDF8]/40 text-[#38BDF8] text-xs font-bold">
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              {row.extractProgress
                                ? `Sampling ${row.extractProgress.current}/${row.extractProgress.total}`
                                : 'Queued'}
                            </span>
                          )}
                          {row.aiStatus === 'offline-draft' && (
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="whitespace-nowrap inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-500/15 border border-amber-400/45 text-amber-200 text-xs font-bold">
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                                Starter Draft
                              </span>
                              <button
                                type="button"
                                onClick={openVisionAiPanel}
                                className="whitespace-nowrap inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#38BDF8]/15 hover:bg-[#38BDF8]/25 border border-[#38BDF8]/45 text-[#38BDF8] text-xs font-bold transition-colors cursor-pointer"
                              >
                                <Sparkles className="w-3.5 h-3.5" />
                                Enable Vision AI
                              </button>
                            </div>
                          )}
                          {row.aiStatus === 'large-opt-in' && (
                            <span className="whitespace-nowrap inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-500/15 border border-amber-400/45 text-amber-200 text-xs font-bold">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                              Large File · Opt-in AI
                            </span>
                          )}
                          {row.aiStatus === 'oversized-skip' && (
                            <span className="whitespace-nowrap inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-rose-500/15 border border-rose-400/45 text-rose-200 text-xs font-bold">
                              <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
                              &gt;2 GB · Metadata Only
                            </span>
                          )}
                          {row.aiStatus === 'frames-ready' && (
                            <span className="whitespace-nowrap inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#38BDF8]/15 border border-[#38BDF8]/45 text-[#38BDF8] text-xs font-bold">
                              <span className="w-1.5 h-1.5 rounded-full bg-[#38BDF8]" />
                              Frames Ready{row.extractedFrames?.length ? ` (${row.extractedFrames.length})` : ''}
                            </span>
                          )}
                          {row.aiStatus === 'filled' && (
                            <span className="whitespace-nowrap inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#10B981]/15 border border-[#10B981]/45 text-[#10B981] text-xs font-bold">
                              <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
                              Filled
                              {row.aiSource === 'local-cache' || row.aiSource === 'server-cache'
                                ? ' · Cached'
                                : row.aiSource === 'byo'
                                ? ' · Vision AI'
                                : ''}
                            </span>
                          )}
                          {row.aiStatus === 'needs-review' && (
                            <span className="whitespace-nowrap inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-500/15 border border-amber-400/45 text-amber-200 text-xs font-bold">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                              Needs Review
                            </span>
                          )}
                          {(!row.aiStatus || row.aiStatus === 'idle' || row.aiStatus === 'filename-ready') && (
                            <span className="whitespace-nowrap inline-flex items-center gap-1.5 text-xs font-semibold text-[#10B981]">
                              <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
                              {row.aiStatus === 'filename-ready' ? 'Manual Ready' : 'Ready'}
                            </span>
                          )}
                        </div>

                        {/* Non-Overlapping Right Action Cluster */}
                        <div className="flex items-center gap-2 shrink-0 max-w-full overflow-x-auto pb-0.5 xl:pb-0">
                          {row.kind === 'video' && row.isExtractingFrames && (
                            <button
                              type="button"
                              onClick={() => switchRowToFilenameOnly(row.id)}
                              className="whitespace-nowrap inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/45 text-amber-200 text-xs font-semibold transition-colors cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                              Filename-Only
                            </button>
                          )}
                          {row.kind === 'video' &&
                            !filenameOnlyMode &&
                            !row.isExtractingFrames &&
                            !(row.extractedFrames?.length) &&
                            row.videoTier !== 'oversized' &&
                            videoFilesRef.current.has(row.id) &&
                            (row.aiStatus === 'large-opt-in' || row.aiStatus === 'filename-ready') && (
                              <button
                                type="button"
                                onClick={() =>
                                  enqueueVideoExtraction(
                                    row,
                                    row.videoTier === 'large' ? 2 : row.videoTier === 'medium' ? 3 : 6,
                                    autoTagVideos
                                  )
                                }
                                className="whitespace-nowrap inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#38BDF8]/15 hover:bg-[#38BDF8]/25 border border-[#38BDF8]/45 text-[#38BDF8] text-xs font-semibold transition-colors cursor-pointer"
                              >
                                <Film className="w-3.5 h-3.5" />
                                {row.videoTier === 'large'
                                  ? 'Extract 2 Frames'
                                  : row.videoTier === 'medium'
                                  ? 'Extract 3 Frames'
                                  : 'Extract 6 Frames'}
                              </button>
                            )}
                          {row.kind === 'video' && (row.extractedFrames?.length || 0) > 0 && (
                            <button
                              type="button"
                              onClick={() => void analyzeVideoRow(row)}
                              disabled={row.isAnalyzingFrames || row.isExtractingFrames}
                              className="whitespace-nowrap inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#38BDF8]/15 hover:bg-[#38BDF8]/25 disabled:opacity-50 border border-[#38BDF8]/45 text-[#38BDF8] text-xs font-semibold transition-colors cursor-pointer"
                            >
                              {row.isAnalyzingFrames ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : row.aiStatus === 'needs-review' ||
                                row.aiStatus === 'offline-draft' ||
                                row.aiStatus === 'filled' ? (
                                <RefreshCw className="w-3.5 h-3.5" />
                              ) : (
                                <Sparkles className="w-3.5 h-3.5" />
                              )}
                              {row.isAnalyzingFrames
                                ? 'Analyzing…'
                                : row.aiStatus === 'needs-review' || row.aiStatus === 'offline-draft'
                                ? 'Retry AI'
                                : row.aiStatus === 'filled'
                                ? 'Re-analyze'
                                : 'Analyze Frames'}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDownloadSingleXmp(row)}
                            className="whitespace-nowrap inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0F172A] hover:bg-[#10B981]/15 border border-[rgba(148,163,184,0.22)] hover:border-[#10B981]/50 text-[#10B981] text-xs font-semibold transition-colors cursor-pointer"
                          >
                            <FileCode2 className="w-3.5 h-3.5" />
                            .XMP
                          </button>
                          <button
                            type="button"
                            onClick={() => setExpandedXmpRowId(isXmpOpen ? null : row.id)}
                            className="whitespace-nowrap inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0F172A] hover:border-[#38BDF8]/50 border border-[rgba(148,163,184,0.22)] text-[#E2E8F0] hover:text-[#38BDF8] text-xs font-semibold transition-colors cursor-pointer"
                          >
                            {isXmpOpen ? 'Hide XMP' : 'Preview XMP'}
                          </button>
                          <button
                            type="button"
                            onClick={() => removeRow(row.id)}
                            aria-label={`Remove ${row.fileName}`}
                            className="whitespace-nowrap shrink-0 p-2 rounded-lg bg-[#0F172A] border border-[rgba(148,163,184,0.22)] text-slate-300 hover:text-rose-400 hover:border-rose-500/45 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Inspector Body */}
                    <div className="p-5 sm:p-6 space-y-6 flex-1 min-w-0">
                      {/* F1-F6 Video Frame Filmstrip + Progress */}
                      {row.kind === 'video' &&
                        (row.isExtractingFrames ||
                          row.extractedFrames?.length ||
                          row.aiReviewNote ||
                          row.videoTier === 'oversized' ||
                          row.videoTier === 'large') && (
                          <div className="space-y-3 pb-5 border-b border-[rgba(148,163,184,0.14)]">
                            <div className="flex items-center justify-between gap-2 text-xs">
                              <span className="font-bold text-[#E2E8F0]">
                                Video Frame Filmstrip
                              </span>
                              {row.extractedFrames?.length ? (
                                <span className="text-slate-400 tabular-nums">
                                  {row.extractedFrames.length} local preview frame
                                  {row.extractedFrames.length === 1 ? '' : 's'}
                                </span>
                              ) : row.videoTier === 'oversized' ? (
                                <span className="text-rose-300 font-medium">
                                  Over 2 GB — frame extraction skipped
                                </span>
                              ) : row.videoTier === 'large' ? (
                                <span className="text-amber-300 font-medium">
                                  1–2 GB clip — extract 2 frames on demand
                                </span>
                              ) : null}
                            </div>

                            {row.isExtractingFrames && row.extractProgress && (
                              <div className="space-y-1.5">
                                <div className="flex items-center justify-between text-xs text-slate-300 tabular-nums">
                                  <span>
                                    Sampling frames ({row.extractProgress.current}/
                                    {row.extractProgress.total})
                                  </span>
                                  <span>
                                    {Math.round(
                                      (row.extractProgress.current /
                                        Math.max(1, row.extractProgress.total)) *
                                        100
                                    )}
                                    %
                                  </span>
                                </div>
                                <div className="h-1.5 w-full rounded-full bg-[#0F172A] overflow-hidden">
                                  <div
                                    className="h-full rounded-full bg-[#38BDF8] transition-all duration-200"
                                    style={{
                                      width: `${Math.min(
                                        100,
                                        Math.round(
                                          (row.extractProgress.current /
                                            Math.max(1, row.extractProgress.total)) *
                                            100
                                        )
                                      )}%`,
                                    }}
                                  />
                                </div>
                              </div>
                            )}

                            {row.extractedFrames && row.extractedFrames.length > 0 && (
                              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                                {row.extractedFrames.map((frameSrc, fIdx) => (
                                  <div
                                    key={`${row.id}-frame-${fIdx}`}
                                    className="relative aspect-video rounded-lg overflow-hidden bg-[#0F172A] border border-[rgba(148,163,184,0.2)]"
                                  >
                                    <img
                                      src={frameSrc}
                                      alt={`Frame ${fIdx + 1} from ${row.fileName}`}
                                      className="w-full h-full object-cover"
                                    />
                                    <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-slate-950/80 text-[10px] font-mono font-bold leading-none text-[#E2E8F0]">
                                      F{fIdx + 1}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            )}

                            {row.aiReviewNote && (
                              <p className="text-xs text-amber-300 flex items-center gap-1.5">
                                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                                Review note: {row.aiReviewNote}
                              </p>
                            )}
                          </div>
                        )}

                      {/* Spacious Title & Description */}
                      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
                        <div className="space-y-2 min-w-0">
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <label className="font-bold text-[#E2E8F0]">Title</label>
                            <div className="flex items-center gap-2.5 tabular-nums">
                              <span
                                className={
                                  titleOverAdobe ? 'text-amber-300 font-bold' : 'text-slate-400'
                                }
                              >
                                {row.title.length}
                                {preset === 'adobe-stock' ? '/70' : ''} chars
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  updateRow(row.id, { title: filenameToTitle(row.fileName) })
                                }
                                className="whitespace-nowrap inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#0F172A] hover:bg-[#38BDF8]/15 border border-[rgba(148,163,184,0.2)] hover:border-[#38BDF8]/45 text-[#38BDF8] font-semibold transition-colors cursor-pointer"
                              >
                                <Wand2 className="w-3 h-3" />
                                Auto
                              </button>
                            </div>
                          </div>
                          <AutoGrowTextarea
                            value={row.title}
                            onChange={(e) => updateRow(row.id, { title: e.target.value })}
                            placeholder="Plain-text descriptive title (avoid commas for Adobe Stock)"
                            className={`w-full min-h-[76px] rounded-xl border bg-[#0F172A] px-4 py-3 text-sm text-[#E2E8F0] placeholder:text-slate-500 focus:outline-none leading-relaxed ${
                              titleIssues.length > 0
                                ? 'border-amber-500/60 focus:border-amber-400'
                                : 'border-[rgba(148,163,184,0.2)] focus:border-[#38BDF8]'
                            }`}
                          />
                          {titleIssues.length > 0 && (
                            <div className="flex flex-wrap items-center gap-2 text-xs text-amber-300">
                              <span className="inline-flex items-center gap-1.5">
                                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                                {titleIssues.map((i) => i.message).join(' · ')}
                              </span>
                              {(titleOverAdobe || titleHasSpecial) && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateRow(row.id, { title: sanitizeAdobeTitle(row.title, 70) })
                                  }
                                  className="whitespace-nowrap px-2.5 py-0.5 rounded-md bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/50 text-amber-200 font-semibold cursor-pointer"
                                >
                                  Clean &amp; Shorten
                                </button>
                              )}
                            </div>
                          )}
                        </div>

                        <div className="space-y-2 min-w-0">
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <label className="font-bold text-[#E2E8F0]">Description</label>
                            <span
                              className={`tabular-nums ${
                                descOutOfRange ? 'text-rose-300 font-bold' : 'text-slate-400'
                              }`}
                            >
                              {row.description.trim().length}/200 chars
                            </span>
                          </div>
                          <textarea
                            value={row.description}
                            onChange={(e) => updateRow(row.id, { description: e.target.value })}
                            placeholder="Write one clear, factual sentence describing the subject and scene (5–200 chars for Shutterstock)."
                            className={`w-full min-h-[76px] rounded-xl border bg-[#0F172A] px-4 py-3 text-sm text-[#E2E8F0] placeholder:text-slate-500 focus:outline-none leading-relaxed resize-y ${
                              descIssues.length > 0
                                ? 'border-rose-500/60 focus:border-rose-400'
                                : 'border-[rgba(148,163,184,0.2)] focus:border-[#38BDF8]'
                            }`}
                          />
                          {descIssues.length > 0 && (
                            <p className="text-xs text-rose-300 flex items-center gap-1.5">
                              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                              {descIssues.map((i) => i.message).join(' · ')}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Interactive Chip-Based Keyword Editor */}
                      <div className="space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <label className="font-bold text-[#E2E8F0]">Keywords</label>
                            <span
                              className={`tabular-nums font-bold ${
                                kwCountBad ? 'text-rose-300' : 'text-[#10B981]'
                              }`}
                            >
                              {kw.cleaned.length}/{activePreset.maxKeywords}
                            </span>
                            {kw.duplicatesRemoved > 0 && (
                              <span className="text-amber-300 font-medium whitespace-nowrap">
                                {kw.duplicatesRemoved} duplicate{kw.duplicatesRemoved === 1 ? '' : 's'}
                              </span>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            {(kw.duplicatesRemoved > 0 || kw.hasUppercase) && (
                              <button
                                type="button"
                                onClick={() => updateRow(row.id, { keywords: kw.cleanedString })}
                                className="whitespace-nowrap px-2.5 py-1 rounded-md bg-[#38BDF8]/15 hover:bg-[#38BDF8]/25 border border-[#38BDF8]/40 text-[#38BDF8] font-semibold cursor-pointer"
                              >
                                {kw.duplicatesRemoved > 0
                                  ? `Dedupe (-${kw.duplicatesRemoved})`
                                  : 'Normalize'}
                              </button>
                            )}
                            {kw.cleaned.length > 50 && (
                              <button
                                type="button"
                                onClick={() =>
                                  updateRow(row.id, { keywords: kw.cleaned.slice(0, 50).join(', ') })
                                }
                                className="whitespace-nowrap px-2.5 py-1 rounded-md bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/50 text-rose-200 font-semibold cursor-pointer"
                              >
                                Cap at 50
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => void handleCopyKeywords(kw.cleanedString)}
                              disabled={!kw.cleaned.length}
                              className="whitespace-nowrap inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#0F172A] hover:bg-[#162238] disabled:opacity-40 border border-[rgba(148,163,184,0.2)] text-slate-300 hover:text-[#E2E8F0] font-semibold cursor-pointer"
                            >
                              {copiedKeywords ? (
                                <Check className="w-3 h-3 text-[#10B981]" />
                              ) : (
                                <Copy className="w-3 h-3" />
                              )}
                              {copiedKeywords ? 'Copied' : 'Copy'}
                            </button>
                            <div className="inline-flex items-center p-0.5 rounded-lg bg-[#0F172A] border border-[rgba(148,163,184,0.18)]">
                              <button
                                type="button"
                                onClick={() => setKeywordEditorMode('chips')}
                                className={`whitespace-nowrap px-2.5 py-1 rounded-md font-semibold cursor-pointer transition-colors ${
                                  keywordEditorMode === 'chips'
                                    ? 'bg-[#162238] text-[#38BDF8]'
                                    : 'text-slate-400 hover:text-[#E2E8F0]'
                                }`}
                              >
                                Chips
                              </button>
                              <button
                                type="button"
                                onClick={() => setKeywordEditorMode('text')}
                                className={`whitespace-nowrap px-2.5 py-1 rounded-md font-semibold cursor-pointer transition-colors ${
                                  keywordEditorMode === 'text'
                                    ? 'bg-[#162238] text-[#38BDF8]'
                                    : 'text-slate-400 hover:text-[#E2E8F0]'
                                }`}
                              >
                                Text
                              </button>
                            </div>
                          </div>
                        </div>

                        {keywordEditorMode === 'chips' ? (
                          <div
                            className={`rounded-xl border bg-[#0F172A] p-3 min-h-[140px] max-h-[260px] overflow-y-auto flex flex-wrap content-start gap-2 transition-colors ${
                              kwCountBad
                                ? 'border-rose-500/55'
                                : 'border-[rgba(148,163,184,0.2)] focus-within:border-[#38BDF8]'
                            }`}
                          >
                            {kw.cleaned.map((tag, idx) => {
                              const isOver = idx >= activePreset.maxKeywords;
                              const isPriority = idx < 10;
                              return (
                                <span
                                  key={`${tag}-${idx}`}
                                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border ${
                                    isOver
                                      ? 'bg-rose-500/15 border-rose-500/45 text-rose-200'
                                      : isPriority
                                      ? 'bg-[#38BDF8]/12 border-[#38BDF8]/35 text-[#E2E8F0]'
                                      : 'bg-[#162238] border-[rgba(148,163,184,0.18)] text-slate-200'
                                  }`}
                                >
                                  <span className="text-[10px] font-mono tabular-nums text-slate-400">
                                    {idx + 1}
                                  </span>
                                  <span>{tag}</span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const next = kw.cleaned.filter((_, i) => i !== idx);
                                      updateRow(row.id, { keywords: next.join(', ') });
                                    }}
                                    aria-label={`Remove keyword ${tag}`}
                                    className="text-slate-400 hover:text-white cursor-pointer"
                                  >
                                    <X className="w-3 h-3" />
                                  </button>
                                </span>
                              );
                            })}
                            <input
                              type="text"
                              value={keywordInput}
                              onChange={(e) => {
                                const val = e.target.value;
                                if (val.includes(',') || val.includes('\n')) {
                                  commitKeywordsToRow(row, val);
                                } else {
                                  setKeywordInput(val);
                                }
                              }}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ',') {
                                  e.preventDefault();
                                  commitKeywordsToRow(row, keywordInput);
                                } else if (
                                  e.key === 'Backspace' &&
                                  !keywordInput &&
                                  kw.cleaned.length > 0
                                ) {
                                  updateRow(row.id, {
                                    keywords: kw.cleaned.slice(0, -1).join(', '),
                                  });
                                }
                              }}
                              onBlur={() => {
                                if (keywordInput.trim()) commitKeywordsToRow(row, keywordInput);
                              }}
                              onPaste={(e) => {
                                const pasted = e.clipboardData.getData('text');
                                if (pasted.includes(',') || pasted.includes('\n')) {
                                  e.preventDefault();
                                  commitKeywordsToRow(row, pasted);
                                }
                              }}
                              placeholder={
                                kw.cleaned.length === 0
                                  ? 'Type keyword or paste comma-separated list, press Enter…'
                                  : 'Add keyword…'
                              }
                              className="flex-1 min-w-[180px] bg-transparent px-2 py-1 text-xs text-[#E2E8F0] placeholder:text-slate-500 focus:outline-none"
                            />
                          </div>
                        ) : (
                          <textarea
                            value={row.keywords}
                            onChange={(e) => updateRow(row.id, { keywords: e.target.value })}
                            onBlur={(e) =>
                              updateRow(row.id, {
                                keywords: analyzeKeywords(e.target.value).cleanedString,
                              })
                            }
                            placeholder="minimalist workspace, laptop, wooden desk, morning light, coffee cup..."
                            className={`w-full min-h-[140px] rounded-xl border bg-[#0F172A] px-4 py-3 text-sm text-[#E2E8F0] placeholder:text-slate-500 focus:outline-none leading-relaxed resize-y ${
                              kwCountBad
                                ? 'border-rose-500/55 focus:border-rose-400'
                                : 'border-[rgba(148,163,184,0.2)] focus:border-[#38BDF8]'
                            }`}
                          />
                        )}

                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="text-slate-500">
                            First 10 tags carry highest search weight · press Enter or comma to add
                          </span>
                          {kwIssues.length > 0 && (
                            <span className="inline-flex items-center gap-1.5 text-amber-300 font-medium">
                              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                              {kwIssues.map((i) => i.message).join(' · ')}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Secondary Metadata: Category · Releases · Agency Flags */}
                      <div className="pt-5 border-t border-[rgba(148,163,184,0.14)] grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
                        <div className="md:col-span-4 space-y-1.5 min-w-0">
                          <label className="text-xs font-bold text-[#E2E8F0] block">
                            {preset === 'shutterstock' ? 'Categories (1–2 named)' : 'Category'}
                          </label>
                          {preset === 'adobe-stock' ? (
                            <select
                              value={row.category}
                              onChange={(e) => updateRow(row.id, { category: e.target.value })}
                              className="w-full rounded-lg border border-[rgba(148,163,184,0.2)] bg-[#0F172A] px-3 py-2.5 text-xs text-[#E2E8F0] focus:border-[#38BDF8] focus:outline-none"
                            >
                              {ADOBE_CATEGORIES.map((c) => (
                                <option key={c.id} value={c.id}>
                                  {c.label}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <input
                              type="text"
                              list="shutterstock-cats"
                              value={row.category}
                              onChange={(e) => updateRow(row.id, { category: e.target.value })}
                              placeholder="e.g., Technology, Business/Finance"
                              className="w-full rounded-lg border border-[rgba(148,163,184,0.2)] bg-[#0F172A] px-3 py-2.5 text-xs text-[#E2E8F0] placeholder:text-slate-500 focus:border-[#38BDF8] focus:outline-none"
                            />
                          )}
                          {catIssues.length > 0 && (
                            <p className="text-xs text-rose-300">
                              {catIssues.map((i) => i.message).join(' · ')}
                            </p>
                          )}
                        </div>

                        <div className="md:col-span-4 space-y-1.5 min-w-0">
                          <div className="flex items-center justify-between text-xs">
                            <label className="font-bold text-[#E2E8F0]">Releases</label>
                            {preset === 'adobe-stock' && row.releases.length > 0 && (
                              <span
                                className={`tabular-nums ${
                                  relOverAdobe ? 'text-amber-300 font-semibold' : 'text-slate-400'
                                }`}
                              >
                                {row.releases.length}/30
                              </span>
                            )}
                          </div>
                          <input
                            type="text"
                            value={row.releases}
                            onChange={(e) => updateRow(row.id, { releases: e.target.value })}
                            placeholder="model_release.pdf (optional)"
                            className={`w-full rounded-lg border bg-[#0F172A] px-3 py-2.5 text-xs font-mono text-[#E2E8F0] placeholder:text-slate-500 focus:outline-none ${
                              relOverAdobe
                                ? 'border-amber-500/60 focus:border-amber-400'
                                : 'border-[rgba(148,163,184,0.2)] focus:border-[#38BDF8]'
                            }`}
                          />
                          {relIssues.length > 0 && (
                            <div className="flex items-center gap-2 text-xs text-amber-300">
                              <span>{relIssues.map((i) => i.message).join(' · ')}</span>
                              <button
                                type="button"
                                onClick={() =>
                                  updateRow(row.id, {
                                    releases: trimFilenameKeepingExt(row.releases, 30),
                                  })
                                }
                                className="underline font-semibold cursor-pointer"
                              >
                                Trim
                              </button>
                            </div>
                          )}
                        </div>

                        <div className="md:col-span-4 space-y-1.5 min-w-0">
                          <span className="text-xs font-bold text-[#E2E8F0] block">Agency Flags</span>
                          <div className="flex flex-wrap gap-2">
                            {(
                              [
                                { key: 'illustration', label: 'Illustration', val: row.illustration },
                                { key: 'editorial', label: 'Editorial', val: row.editorial },
                                { key: 'matureContent', label: 'Mature', val: row.matureContent },
                              ] as const
                            ).map((flag) => {
                              const active = flag.val === 'Yes';
                              return (
                                <button
                                  key={flag.key}
                                  type="button"
                                  onClick={() =>
                                    updateRow(row.id, {
                                      [flag.key]: active ? 'No' : 'Yes',
                                    } as Partial<StockRow>)
                                  }
                                  className={`whitespace-nowrap inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                                    active
                                      ? 'bg-[#38BDF8]/15 border-[#38BDF8] text-[#38BDF8]'
                                      : 'bg-[#0F172A] border-[rgba(148,163,184,0.2)] text-slate-300 hover:text-[#E2E8F0]'
                                  }`}
                                >
                                  <span
                                    className={`w-1.5 h-1.5 rounded-full ${
                                      active ? 'bg-[#38BDF8]' : 'bg-slate-600'
                                    }`}
                                  />
                                  {flag.label}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      {/* Optional Inline XMP Preview */}
                      {isXmpOpen && (
                        <div className="rounded-xl border border-[rgba(148,163,184,0.16)] bg-[#0F172A] p-4 space-y-2.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-mono font-semibold text-[#10B981]">
                              {stripExtension(row.fileName)}.xmp
                            </span>
                            <button
                              type="button"
                              onClick={() => handleDownloadSingleXmp(row)}
                              className="whitespace-nowrap inline-flex items-center gap-1.5 text-[#38BDF8] hover:underline font-semibold cursor-pointer"
                            >
                              <Download className="w-3.5 h-3.5" />
                              Download .xmp
                            </button>
                          </div>
                          <pre className="text-[11px] font-mono text-slate-300 overflow-x-auto max-h-52 whitespace-pre leading-relaxed">
                            {buildXmpSidecar(row)}
                          </pre>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()
            )}
          </div>
        </div>

        <datalist id="shutterstock-cats">
          {SHUTTERSTOCK_CATEGORIES.map((cat) => (
            <option key={cat} value={cat} />
          ))}
        </datalist>

        {/* 3. Collapsed Bottom Drawers: Vision AI Key + Diagnostics */}
        <div className="border-t border-[rgba(148,163,184,0.16)] divide-y divide-[rgba(148,163,184,0.14)] bg-[#111C33]">
          {/* Vision AI / Optional Session BYO Key Drawer */}
          <div ref={visionPanelRef}>
            <button
              type="button"
              onClick={() => setByoOpen((v) => !v)}
              className="w-full px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#162238]/60 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <KeyRound className="w-4 h-4 text-[#38BDF8] shrink-0" />
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 min-w-0">
                  <span className="text-xs font-bold text-[#E2E8F0] whitespace-nowrap">
                    Vision AI Key (Optional)
                  </span>
                  <span className="text-xs text-slate-400">
                    Session-only · Core editing &amp; exports are always free
                  </span>
                </div>
              </div>
              {byoOpen ? (
                <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
              )}
            </button>

            {byoOpen && (
              <div className="px-5 pb-4 pt-3 bg-[#0F172A]/60 border-t border-[rgba(148,163,184,0.12)] space-y-2.5">
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="password"
                    value={byoApiKey}
                    onChange={(e) => setByoApiKey(e.target.value)}
                    autoComplete="off"
                    spellCheck={false}
                    placeholder="Paste optional Gemini API key (kept strictly in browser tab memory)"
                    className="flex-1 rounded-lg border border-[rgba(148,163,184,0.2)] bg-[#111C33] px-3.5 py-2 text-xs font-mono text-[#E2E8F0] placeholder:text-slate-500 focus:border-[#38BDF8] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => void handleByoSuggest()}
                    disabled={!activeRow || !byoApiKey.trim() || isSuggesting}
                    className="whitespace-nowrap inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#38BDF8]/15 hover:bg-[#38BDF8]/25 disabled:opacity-40 border border-[#38BDF8]/45 text-[#38BDF8] text-xs font-bold cursor-pointer"
                  >
                    {isSuggesting ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5" />
                    )}
                    Tag Active Asset
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setByoApiKey('');
                      setByoError(null);
                    }}
                    className="whitespace-nowrap px-3.5 py-2 rounded-lg border border-[rgba(148,163,184,0.2)] bg-[#111C33] hover:bg-[#162238] text-slate-300 text-xs font-semibold cursor-pointer"
                  >
                    Clear
                  </button>
                </div>
                {byoError && (
                  <p className="text-xs text-rose-300 flex items-center gap-1.5">
                    <Info className="w-3.5 h-3.5 shrink-0" />
                    {byoError}
                  </p>
                )}
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Never saved to localStorage, cookies, or our servers—closing this tab wipes your key immediately. Full video files never leave your device; only sampled JPEG preview frames (max 512px wide) are used when you run Vision AI.
                </p>
              </div>
            )}
          </div>

          {/* Collapsed Diagnostics Drawer (Raw Endpoint URL, HTTP Status & Frame Hash) */}
          <div>
            <button
              type="button"
              onClick={() => setShowDiagnostics((v) => !v)}
              className="w-full px-5 py-3 flex items-center justify-between gap-3 text-left hover:bg-[#162238]/60 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Terminal className="w-4 h-4 text-slate-400 shrink-0" />
                <span className="text-xs font-semibold text-slate-300 whitespace-nowrap">
                  Diagnostics
                </span>
                {endpointWarning && (
                  <span className="text-[11px] text-amber-300 truncate">
                    Last Vision AI call fell back to Starter Draft
                  </span>
                )}
              </div>
              {showDiagnostics ? (
                <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
              )}
            </button>

            {showDiagnostics && (
              <div className="px-5 pb-4 pt-3 bg-[#0F172A]/60 border-t border-[rgba(148,163,184,0.12)] grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
                <div className="space-y-1.5 min-w-0">
                  <p className="text-slate-400 font-sans font-semibold">Endpoint Status</p>
                  <p className="text-slate-300 break-all">
                    Route: <span className="text-[#38BDF8]">POST {METADATA_ENDPOINT}</span>
                  </p>
                  <p className={endpointWarning ? 'text-amber-300 break-words' : 'text-[#10B981]'}>
                    {endpointWarning || 'No endpoint errors recorded in this session.'}
                  </p>
                  {diagnosticsUpdatedAt && (
                    <p className="text-slate-500 text-[11px]">Updated: {diagnosticsUpdatedAt}</p>
                  )}
                </div>

                <div className="space-y-1.5 min-w-0">
                  <p className="text-slate-400 font-sans font-semibold">Active Asset &amp; Tier</p>
                  {activeRow ? (
                    <>
                      <p className="text-slate-300 break-all">
                        Asset: {activeRow.fileName} ({activeRow.videoTier || activeRow.kind})
                      </p>
                      <p className="text-slate-300 break-all">
                        Frame hash:{' '}
                        <span className="text-slate-400">
                          {activeRow.frameHash || 'None (not decoded)'}
                        </span>
                      </p>
                      {activeRow.aiMessage && (
                        <p className="text-slate-400 font-sans text-[11px]">{activeRow.aiMessage}</p>
                      )}
                    </>
                  ) : (
                    <p className="text-slate-500">No asset selected.</p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <AdSlot variant="in-content" />

      {/* Section 1: CSV Manifests vs Sidecar XMP vs Embedded Headers */}
      <section className="rounded-2xl border border-[rgba(148,163,184,0.16)] bg-[#111C33] p-6 sm:p-8 space-y-5">
        <div className="space-y-1.5">
          <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#38BDF8]">
            Workflow Comparison
          </p>
          <h2 className="text-xl sm:text-2xl font-bold text-[#E2E8F0]">
            CSV Manifests vs. Sidecar XMP vs. Embedded Headers
          </h2>
          <p className="text-sm text-slate-400 max-w-3xl">
            CSV manifests and <code className="font-mono text-[#E2E8F0]">.xmp</code> sidecars apply clean metadata across photos, vectors, and video files without altering your original source binaries.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-xl border border-[#38BDF8]/30 bg-[#0F172A] p-4 space-y-2">
            <h3 className="text-sm font-bold text-[#38BDF8]">CSV Manifests</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              A single UTF-8 spreadsheet maps each exact filename to agency-specific columns. Ideal for batch web uploads to Adobe Stock, Shutterstock, and Vecteezy without touching source JPG, EPS, AI, or MP4 files.
            </p>
          </div>
          <div className="rounded-xl border border-[#10B981]/30 bg-[#0F172A] p-4 space-y-2">
            <h3 className="text-sm font-bold text-[#10B981]">Sidecar XMP (.xmp)</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Lightweight Dublin Core XML files paired beside your media (e.g., <code className="font-mono text-[#E2E8F0]">clip.xmp</code> + <code className="font-mono text-[#E2E8F0]">clip.mp4</code>). Recognized natively by Adobe Lightroom, Bridge, and Photo Mechanic with zero risk of corrupting vectors or video containers.
            </p>
          </div>
          <div className="rounded-xl border border-[rgba(148,163,184,0.16)] bg-[#0F172A] p-4 space-y-2">
            <h3 className="text-sm font-bold text-[#E2E8F0]">Embedded Headers</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              EXIF, IPTC, and XMP data written inside a JPEG or TIFF file itself. Convenient for single photos, but inconsistent across EPS, AI, SVG, and MOV assets—and rewriting binaries in a browser risks stripping color profiles.
            </p>
          </div>
        </div>
      </section>

      {/* Section 2: Marketplace Submission Checklist */}
      <section className="rounded-2xl border border-[rgba(148,163,184,0.16)] bg-[#111C33] p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-2.5">
          <ListChecks className="w-5 h-5 text-[#10B981]" />
          <h2 className="text-xl sm:text-2xl font-bold text-[#E2E8F0]">
            Marketplace Submission Checklist
          </h2>
        </div>

        <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-300">
          <li className="rounded-xl border border-[rgba(148,163,184,0.16)] bg-[#0F172A] p-4 flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
            <span><strong className="text-[#E2E8F0]">Upload media files before the CSV:</strong> Make sure every photo, vector, or video is already present in your contributor portal queue so filenames match automatically.</span>
          </li>
          <li className="rounded-xl border border-[rgba(148,163,184,0.16)] bg-[#0F172A] p-4 flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
            <span><strong className="text-[#E2E8F0]">Limit rows to the current batch:</strong> Keep only the assets you are submitting right now (and stay under Adobe Stock&apos;s 5,000-row / 1 MB CSV cap).</span>
          </li>
          <li className="rounded-xl border border-[rgba(148,163,184,0.16)] bg-[#0F172A] p-4 flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
            <span><strong className="text-[#E2E8F0]">Avoid commas in Adobe Stock titles:</strong> Keep titles plain text under 70 characters, with no commas or special symbols, and put the strongest keywords first.</span>
          </li>
          <li className="rounded-xl border border-[rgba(148,163,184,0.16)] bg-[#0F172A] p-4 flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
            <span><strong className="text-[#E2E8F0]">Verify Shutterstock&apos;s 7-keyword minimum:</strong> Include 7–50 relevant lowercase tags, a 5–200 character description, and double-check releases and trademark compliance.</span>
          </li>
        </ul>
      </section>

      {/* Section 3: FAQs (4 concise items) */}
      <section className="rounded-2xl border border-[rgba(148,163,184,0.16)] bg-[#111C33] p-6 sm:p-8 space-y-5">
        <div className="flex items-center gap-2.5">
          <HelpCircle className="w-5 h-5 text-[#38BDF8]" />
          <h2 className="text-xl sm:text-2xl font-bold text-[#E2E8F0]">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {FAQ_ITEMS.map((faq) => (
            <article key={faq.question} className="rounded-xl border border-[rgba(148,163,184,0.16)] bg-[#0F172A] p-4 space-y-2">
              <h3 className="text-sm font-bold text-[#E2E8F0]">{faq.question}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{faq.answer}</p>
            </article>
          ))}
        </div>

        {onNavigateTab && (
          <div className="pt-4 border-t border-[rgba(148,163,184,0.16)] flex flex-wrap items-center gap-3 text-xs text-slate-400">
            <ShieldCheck className="w-4 h-4 text-[#10B981]" />
            <span>Related local utilities:</span>
            <button type="button" onClick={() => onNavigateTab('exif-stripper')} className="text-[#38BDF8] hover:underline cursor-pointer">
              EXIF Metadata Stripper
            </button>
            <span>•</span>
            <button type="button" onClick={() => onNavigateTab('csv-json-converter')} className="text-[#38BDF8] hover:underline cursor-pointer">
              CSV to JSON Converter
            </button>
            <span>•</span>
            <button type="button" onClick={() => onNavigateTab('alt-text-generator')} className="text-[#38BDF8] hover:underline cursor-pointer">
              Image Alt-Text Generator
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
