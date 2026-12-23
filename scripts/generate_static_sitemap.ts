import * as fs from 'fs';
import * as path from 'path';
import { SEO_H1_MAPPING } from '../src/seo-mapping';
import { AT_LEAST_20_ARTICLES } from '../src/data/articles';

const EXCLUDED_ROUTES = new Set(['dashboard', 'not-found', 'synthid-remover', 'data-breach']);
const LEGAL_ROUTES = new Set([
  'privacy-policy',
  'terms-of-service',
  'cookie-policy',
  'affiliate-disclosure',
  'about-us',
  'contact',
]);
const HIGH_PRIORITY_ROUTES = new Set([
  'sitemap-generator',
  'meta-tag-auditor',
  'seo-optimizer',
  'guides',
  'internet-speed-test',
  'network-tools',
  'whop-video-clipping-tool',
  'compress-pdf',
]);

function generateSitemap() {
  const baseUrl = 'https://apexutility.live';

  // Extract all active routes from SEO_H1_MAPPING (excluding root/404/removed routes)
  const routes = Object.keys(SEO_H1_MAPPING)
    .filter((key) => !EXCLUDED_ROUTES.has(key))
    .sort();

  const today = new Date().toISOString().split('T')[0];

  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
  xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';

  // 1. Home path
  xml += '  <url>\n';
  xml += `    <loc>${baseUrl}/</loc>\n`;
  xml += `    <lastmod>${today}</lastmod>\n`;
  xml += '    <changefreq>daily</changefreq>\n';
  xml += '    <priority>1.00</priority>\n';
  xml += '  </url>\n';

  // 2. Active tool, hub, and legal routes
  const CUSTOM_ROUTE_META: Record<string, { priority: string; changefreq: string }> = {
    'tools/crypto-payment-qr': { priority: '0.70', changefreq: 'monthly' },
    'tools/stock-metadata-studio': { priority: '0.70', changefreq: 'monthly' },
  };

  routes.forEach((route) => {
    const isLegal = LEGAL_ROUTES.has(route);
    const isHighPriority = HIGH_PRIORITY_ROUTES.has(route);
    const custom = CUSTOM_ROUTE_META[route];

    const prio = custom ? custom.priority : isLegal ? '0.40' : isHighPriority ? '0.90' : '0.80';
    const freq = custom ? custom.changefreq : isLegal ? 'monthly' : 'weekly';

    xml += '  <url>\n';
    xml += `    <loc>${baseUrl}/${route}</loc>\n`;
    xml += `    <lastmod>${today}</lastmod>\n`;
    xml += `    <changefreq>${freq}</changefreq>\n`;
    xml += `    <priority>${prio}</priority>\n`;
    xml += '  </url>\n';
  });

  // 3. Unique curated editorial articles
  const seenIds = new Set<string>(['', 'dashboard', ...routes]);

  const addArticle = (art: { id?: string; publishDate?: string }) => {
    if (!art || !art.id) return;
    const cleanId = art.id.trim();
    if (!cleanId || seenIds.has(cleanId)) return;
    seenIds.add(cleanId);

    const custom = CUSTOM_ROUTE_META[cleanId];
    const prio = custom ? custom.priority : '0.75';
    const freq = custom ? custom.changefreq : 'weekly';

    xml += '  <url>\n';
    xml += `    <loc>${baseUrl}/${cleanId}</loc>\n`;
    xml += `    <lastmod>${today}</lastmod>\n`;
    xml += `    <changefreq>${freq}</changefreq>\n`;
    xml += `    <priority>${prio}</priority>\n`;
    xml += '  </url>\n';
  };

  if (Array.isArray(AT_LEAST_20_ARTICLES)) {
    AT_LEAST_20_ARTICLES.forEach(addArticle);
  }

  // 4. Planned guide URL requested in sitemap
  const plannedGuideSlug = 'guides/crypto-payment-qr-uri';
  if (!seenIds.has(plannedGuideSlug)) {
    seenIds.add(plannedGuideSlug);
    xml += '  <url>\n';
    xml += `    <loc>${baseUrl}/${plannedGuideSlug}</loc>\n`;
    xml += `    <lastmod>${today}</lastmod>\n`;
    xml += '    <changefreq>monthly</changefreq>\n';
    xml += '    <priority>0.60</priority>\n';
    xml += '  </url>\n';
  }

  xml += '</urlset>\n';

  const outputDir = path.join(process.cwd(), 'public');
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const outputPath = path.join(outputDir, 'sitemap.xml');
  fs.writeFileSync(outputPath, xml, 'utf8');

  const urlCount = (xml.match(/<url>/g) || []).length;
  console.log(`Successfully compiled clean sitemap with ${urlCount} URLs to "${outputPath}".`);
}

generateSitemap();
