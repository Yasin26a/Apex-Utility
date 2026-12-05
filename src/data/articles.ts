import { CSS_GLASS_SHADOW_ARTICLES } from './cssArticles';
import { WEB_NEWS_TECH_ARTICLES } from './webNewsArticles';
import { ADDITIONAL_35_ARTICLES } from './additional35Articles';

export interface Article {
  id: string;
  title: string;
  category: 'SEO & Indexing' | 'Security & Privacy' | 'Asset Optimization' | 'AdSense & Monetization' | 'Web Technology';
  readTime: string;
  wordCount: number;
  publishDate: string;
  summary: string;
  content: string[]; // Divided by paragraphs/subheadings
}

const originalArticles: Article[] = [
  {
    id: "xml-sitemaps-2026",
    title: "Practical Guide to XML Sitemaps, Canonical Alignment & Search Console Verification",
    category: "SEO & Indexing",
    readTime: "7 min read",
    wordCount: 1200,
    publishDate: "June 12, 2026",
    summary: "Step-by-step instructions for structuring clean XML sitemaps, preventing SPA fallback HTML errors, aligning canonical URLs, and verifying indexing in Google Search Console.",
    content: [
      "An XML sitemap gives search crawlers a clean, machine-readable inventory of the canonical URLs you want indexed. Rather than relying solely on internal link discovery—especially on JavaScript single-page applications (SPAs) or Cloudflare-hosted static sites—publishing an accurate `sitemap.xml` helps Googlebot discover new tools, legal trust pages, and editorial guides without wasting crawl budget on broken or redundant routes.",
      "### 1. Crawl Budget & URL Selection Rules",
      "Every URL inside `sitemap.xml` should return HTTP `200 OK`, match its self-referencing `<link rel=\"canonical\">` tag, and offer distinct standalone utility or editorial value. Listing parameterized URLs, near-duplicate keyword variants, 404 routes, or redirect chains weakens site quality signals and causes crawlers to spend cycles inspecting low-value paths.",
      "For a Cloudflare Pages or Vite SPA deployment, audit your route manifest regularly: exclude utility error views (`/not-found`), internal workspace shells (`/dashboard` when `/` is canonical), and deprecated slugs so every sitemap entry points directly to a live, indexable document.",
      "### 2. Required Sitemap Schema & Practical Example",
      "A compliant Sitemaps 0.9 XML file must use UTF-8 encoding, escape reserved XML characters (`&`, `<`, `>`, quotes), and declare the standard namespace inside `<urlset>`. Here is a minimal, production-ready template:",
      "```xml\n<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n  <url>\n    <loc>https://apexutility.live/</loc>\n    <lastmod>2026-12-04</lastmod>\n    <changefreq>daily</changefreq>\n    <priority>1.00</priority>\n  </url>\n  <url>\n    <loc>https://apexutility.live/compress-pdf</loc>\n    <lastmod>2026-12-04</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.90</priority>\n  </url>\n</urlset>\n```",
      "1. `<loc>` (Required): Use the exact canonical HTTPS URL, matching trailing-slash conventions across your `<link rel=\"canonical\">` tags and internal links.",
      "2. `<lastmod>` (Recommended): Use an ISO 8601 date (`YYYY-MM-DD`). Only update `<lastmod>` when meaningful content or functionality actually changes so crawlers trust the signal.",
      "3. `<changefreq>` & `<priority>` (Optional): Keep values realistic (for example, `0.40` / `monthly` for legal policy pages and `0.80`–`0.90` / `weekly` for active tools), though modern search engines rely far more on `<lastmod>` and internal link prominence.",
      "### 3. Fixing Common SPA Sitemap & Crawler Errors",
      "On Vite, React, and Cloudflare Pages sites, the most frequent Google Search Console error is \"Sitemap is HTML\" or \"Couldn't fetch.\" This occurs when a catch-all rewrite serves `index.html` for `/sitemap.xml` instead of the real XML file, or when the server omits the XML `Content-Type` header.",
      "To verify your live sitemap before submitting it to Search Console, check both the HTTP status code and `Content-Type` header directly from your terminal:",
      "```bash\ncurl -I https://apexutility.live/sitemap.xml\n# Expected:\n# HTTP/2 200\n# content-type: application/xml; charset=utf-8\n```",
      "Also ensure `public/_headers` (on Cloudflare Pages) sets `Content-Type: application/xml; charset=utf-8` for `/sitemap.xml` and `/robots.txt` is placed at your domain root referencing the exact canonical URL:",
      "```text\nUser-agent: *\nAllow: /\n\nSitemap: https://apexutility.live/sitemap.xml\n```",
      "### 4. Step-by-Step Deployment & Search Console Checklist",
      "1. Generate a deduplicated `sitemap.xml` from your active route map—excluding 404 fallbacks, alias redirects, and pruned pages.",
      "2. Confirm every URL in the sitemap serves matching canonical metadata (`<title>`, `<meta name=\"description\">`, and `<link rel=\"canonical\">`) with zero `noindex` directives.",
      "3. Verify `/sitemap.xml` and `/robots.txt` over HTTPS return `200 OK` with XML/plain-text headers rather than HTML fallback pages.",
      "4. Submit `https://yourdomain.com/sitemap.xml` inside Google Search Console under Indexing > Sitemaps and inspect any excluded URLs under Page Indexing.",
      "5. Re-run sitemap generation whenever you add, rename, or remove public pages so your published XML file never points crawlers at retired URLs.",
      "### 5. Frequently Asked Questions",
      "1. Does Google use `<priority>` or `<changefreq>` to rank pages higher? No. Google Search documentation confirms crawlers ignore `<priority>` and `<changefreq>` when ranking results; `<lastmod>` is the primary hint used to schedule recrawls.",
      "2. Why does Search Console say \"Duplicate without user-selected canonical\" for SPA routes? This usually happens when both `https://domain.com/tool` and `https://domain.com/tool/` (or query variants) are reachable without a consistent `<link rel=\"canonical\">` tag pointing to one normalized URL.",
      "3. Should legal pages like Privacy Policy and Terms of Service be in the sitemap? Yes, keeping core trust pages (`about-us`, `contact`, `privacy-policy`, `terms-of-service`, `cookie-policy`) in `robots.txt`-allowed routes and `sitemap.xml` at lower priority (`0.40`) helps crawlers and AdSense reviewers verify site transparency easily.",
      "4. How large can a single `sitemap.xml` file be? Under the Sitemaps protocol, a single file may contain up to 50,000 URLs or 50 MB uncompressed. Keeping smaller sites pruned to high-value, distinct URLs speeds up discovery and avoids thin-content flags."
    ]
  }
];

function computeRealArticleMetrics(art: Article): Article {
  const realWordCount = art.content.reduce(
    (acc, para) => acc + para.split(/\s+/).filter(Boolean).length,
    0
  );
  const minutes = Math.max(1, Math.ceil(realWordCount / 200));
  return {
    ...art,
    wordCount: realWordCount,
    readTime: `${minutes} min read`
  };
}

const rawCombinedArticles: Article[] = [
  ...originalArticles,
  ...CSS_GLASS_SHADOW_ARTICLES,
  ...WEB_NEWS_TECH_ARTICLES,
  ...ADDITIONAL_35_ARTICLES
];

const seenArticleKeys = new Set<string>();
const uniqueArticles: Article[] = [];
for (const art of rawCombinedArticles) {
  if (!art || !art.id) continue;
  const cleanKey = art.id.toLowerCase().trim();
  if (!seenArticleKeys.has(cleanKey)) {
    seenArticleKeys.add(cleanKey);
    uniqueArticles.push(art);
  }
}

export const AT_LEAST_20_ARTICLES: Article[] = uniqueArticles.map(computeRealArticleMetrics);
