import * as fs from 'fs';
import * as path from 'path';
import { AT_LEAST_20_ARTICLES } from '../src/data/articles';
import { escapeHtml, renderStaticRouteHtml, resolveRouteSeo } from '../src/utils/routeSeo';

const DIST_DIR = path.join(process.cwd(), 'dist');
const SITEMAP_PATH = path.join(process.cwd(), 'public', 'sitemap.xml');

function upsertMetaTag(
  html: string,
  attrName: 'name' | 'property',
  attrValue: string,
  content: string
): string {
  const escapedContent = escapeHtml(content);
  const tag = `<meta ${attrName}="${attrValue}" content="${escapedContent}" />`;
  const regex = new RegExp(
    `<meta\\s+[^>]*${attrName}=["']${attrValue}["'][^>]*\\/?>`,
    'i'
  );
  if (regex.test(html)) {
    return html.replace(regex, tag);
  }
  return html.replace('</head>', `    ${tag}\n  </head>`);
}

function upsertCanonical(html: string, canonicalUrl: string): string {
  const escaped = escapeHtml(canonicalUrl);
  const tag = `<link rel="canonical" href="${escaped}" />`;
  const regex = /<link\s+[^>]*rel=["']canonical["'][^>]*\/?>/i;
  if (regex.test(html)) {
    return html.replace(regex, tag);
  }
  return html.replace('</head>', `    ${tag}\n  </head>`);
}

function upsertJsonLd(html: string, schema: Record<string, any>): string {
  const json = JSON.stringify(schema, null, 2).replace(/<\//g, '<\\/');
  const scriptBlock = `<script id="apex-jsonld-schema" type="application/ld+json">\n${json}\n</script>`;
  const existingRegex =
    /<script\s+[^>]*id=["']apex-jsonld-schema["'][^>]*>[\s\S]*?<\/script>/i;
  if (existingRegex.test(html)) {
    return html.replace(existingRegex, scriptBlock);
  }
  return html.replace('</head>', `    ${scriptBlock}\n  </head>`);
}

function injectRootContent(html: string, innerHtml: string): string {
  const rootRegex = /<div\s+id=["']root["'][^>]*>\s*<\/div>/i;
  if (!rootRegex.test(html)) {
    throw new Error('Could not find <div id="root"></div> placeholder in dist/index.html');
  }
  return html.replace(
    rootRegex,
    `<div id="root"><!--apex-prerender-start-->${innerHtml}<!--apex-prerender-end--></div>`
  );
}

function extractSitemapUrls(xml: string): string[] {
  const matches = [...xml.matchAll(/<loc>([^<]+)<\/loc>/gi)];
  return matches.map((m) => m[1].trim()).filter(Boolean);
}

function prerenderSitemapRoutes() {
  const templatePath = path.join(DIST_DIR, 'index.html');
  if (!fs.existsSync(templatePath)) {
    throw new Error(`Build template not found at "${templatePath}". Run "vite build" first.`);
  }
  if (!fs.existsSync(SITEMAP_PATH)) {
    throw new Error(`Sitemap not found at "${SITEMAP_PATH}".`);
  }

  const baseTemplate = fs.readFileSync(templatePath, 'utf-8');
  const sitemapXml = fs.readFileSync(SITEMAP_PATH, 'utf-8');
  const urls = extractSitemapUrls(sitemapXml);

  if (urls.length === 0) {
    throw new Error('No <loc> URLs found in public/sitemap.xml');
  }

  let count = 0;

  for (const rawUrl of urls) {
    let pathname = '/';
    try {
      pathname = new URL(rawUrl).pathname;
    } catch {
      pathname = rawUrl.startsWith('/') ? rawUrl : `/${rawUrl}`;
    }

    const cleanSlug = pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
    const routeKey = cleanSlug || 'dashboard';

    const matchedArticle =
      AT_LEAST_20_ARTICLES.find((art) => art.id.toLowerCase() === cleanSlug) || null;

    if (cleanSlug.startsWith('guides/') && !matchedArticle) {
      console.warn(`Skipping prerender for unpublished guide route "/${cleanSlug}" (no article found).`);
      continue;
    }

    const seo = resolveRouteSeo(routeKey, matchedArticle);
    const bodyHtml = renderStaticRouteHtml(routeKey, matchedArticle);

    let html = baseTemplate;
    html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(seo.title)}</title>`);
    html = upsertMetaTag(html, 'name', 'robots', seo.robots);
    html = upsertMetaTag(html, 'name', 'description', seo.description);
    html = upsertMetaTag(html, 'name', 'keywords', seo.keywords);
    html = upsertMetaTag(html, 'property', 'og:type', seo.ogType);
    html = upsertMetaTag(html, 'property', 'og:title', seo.ogTitle);
    html = upsertMetaTag(html, 'property', 'og:description', seo.ogDescription);
    html = upsertMetaTag(html, 'property', 'og:url', seo.canonicalUrl);
    html = upsertMetaTag(html, 'property', 'og:site_name', seo.ogSiteName);
    html = upsertMetaTag(html, 'name', 'twitter:card', 'summary_large_image');
    html = upsertMetaTag(html, 'name', 'twitter:title', seo.ogTitle);
    html = upsertMetaTag(html, 'name', 'twitter:description', seo.ogDescription);
    html = upsertMetaTag(html, 'name', 'twitter:url', seo.canonicalUrl);
    html = upsertCanonical(html, seo.canonicalUrl);
    html = upsertJsonLd(html, seo.schema);
    html = injectRootContent(html, bodyHtml);

    // Output dist/index.html for root (/), and flat dist/<slug>.html for Cloudflare Pages
    // (avoids Cloudflare 307/308 trailing-slash redirects on slashless canonical URLs)
    const outFilePath = cleanSlug
      ? path.join(DIST_DIR, `${cleanSlug}.html`)
      : path.join(DIST_DIR, 'index.html');

    const outDir = path.dirname(outFilePath);
    if (!fs.existsSync(outDir)) {
      fs.mkdirSync(outDir, { recursive: true });
    }

    fs.writeFileSync(outFilePath, html, 'utf8');
    count++;
  }

  console.log(
    `Pre-rendered ${count} static HTML files from public/sitemap.xml into "${DIST_DIR}".`
  );
}

prerenderSitemapRoutes();
