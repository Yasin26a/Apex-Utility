import { ActiveTab } from '../types';
import { AT_LEAST_20_ARTICLES, Article } from '../data/articles';
import { SEO_H1_MAPPING, SEO_DESC_MAPPING } from '../seo-mapping';
import { getLandingPageConfig } from './seoLandingPages';
import { getToolDeepDive } from './toolDescriptions';
import { BUSINESS_DETAILS } from '../config/businessDetails';
import { PRIMARY_CANONICAL_ORIGIN } from './canonicalUrl';

export interface RouteSeoResult {
  slug: string;
  title: string;
  description: string;
  keywords: string;
  canonicalUrl: string;
  robots: string;
  ogType: 'website' | 'article';
  ogTitle: string;
  ogDescription: string;
  ogSiteName: string;
  schema: Record<string, any>;
}

const TRUST_AND_HUB_ROUTES = new Set<string>([
  'dashboard',
  'about-us',
  'contact',
  'privacy-policy',
  'terms-of-service',
  'cookie-policy',
  'affiliate-disclosure',
  'guides',
  'not-found',
]);

interface CustomHeadOverride {
  title: string;
  description: string;
  keywords: string;
  applicationCategory?: string;
}

const CUSTOM_HEAD_OVERRIDES: Record<string, CustomHeadOverride> = {
  dashboard: {
    title: 'Apex Utility Labs | Free Browser PDF, Image, SEO & Network Tools',
    description:
      'Free browser-based PDF, WebP image, developer, SEO, and network diagnostic tools. No account required—run local file conversions and audits safely in your browser.',
    keywords:
      'free pdf compressor, webp converter, json beautifier, sitemap generator, internet speed test, browser developer tools, apex utility labs',
    applicationCategory: 'UtilitiesApplication',
  },
  'whop-video-clipping-tool': {
    title: 'Free Whop Video Clipping Tool – Clip Videos Online (No Watermark)',
    description:
      'Cut long streams and podcasts into vertical 9:16 shorts for TikTok & Reels with auto-crop and bold captions. Export watermark-free MP4 clips in your browser.',
    keywords:
      'whop video clipping tool, clip videos online, vertical video converter 9:16, content rewards clipping, watermark free video clipper',
    applicationCategory: 'MultimediaApplication',
  },
  'compress-pdf': {
    title: 'Compress PDF Online Free | Browser PDF Size Reducer – Apex Utility Labs',
    description:
      'Shrink oversized PDFs for job applications and email portals directly inside your browser without uploading private files to remote servers.',
    keywords:
      'compress pdf, pdf size reducer, reduce pdf file size, compress pdf to 2mb, local pdf compressor',
    applicationCategory: 'BusinessApplication',
  },
  'webp-converter': {
    title: 'Free WebP Converter – Convert WebP, PNG & JPG in Browser',
    description:
      'Convert WebP images to JPG or transparent PNG—or optimize PNG/JPG photos into lightweight WebP files—locally in your browser with batch downloads.',
    keywords:
      'webp converter, webp to jpg, webp to png, png to webp, browser image converter',
    applicationCategory: 'MultimediaApplication',
  },
  'json-beautifier': {
    title: 'JSON Beautifier, Formatter & Validator – Apex Utility Labs',
    description:
      'Format minified JSON, pinpoint syntax errors with exact line numbers, and toggle between 2-space, 4-space, and minified payloads locally.',
    keywords:
      'json beautifier, json formatter, json validator, format json online, json minifier',
    applicationCategory: 'DeveloperApplication',
  },
  'sitemap-generator': {
    title: 'Free XML Sitemap Generator & Robots.txt Builder – Apex Utility Labs',
    description:
      'Build search-compliant UTF-8 sitemap.xml files with normalized canonical URLs, ISO lastmod dates, and matching robots.txt rules directly in your browser.',
    keywords:
      'xml sitemap generator, create sitemap.xml, robots.txt builder, google search console sitemap',
    applicationCategory: 'DeveloperApplication',
  },
  'meta-tag-auditor': {
    title: 'SEO Meta Tag Auditor & Social Card Previewer – Apex Utility Labs',
    description:
      'Inspect HTML head markup for title lengths, meta descriptions, canonical links, OpenGraph tags, and Twitter share previews before publishing.',
    keywords:
      'meta tag auditor, opengraph checker, canonical tag checker, twitter card previewer, seo head audit',
    applicationCategory: 'DeveloperApplication',
  },
  'image-to-pdf': {
    title: 'Free Image to PDF Converter – JPG & PNG to PDF in Browser',
    description:
      'Combine JPG, PNG, and WebP images into A4 or US Letter PDF documents with configurable margins and page order directly inside your browser.',
    keywords: 'image to pdf, jpg to pdf, png to pdf, combine images into pdf',
    applicationCategory: 'MultimediaApplication',
  },
  'join-pdf': {
    title: 'Free PDF Merger – Combine & Reorder PDF Files Locally',
    description:
      'Merge contracts, invoices, and scanned PDFs into one clean document and reorder pages directly in browser memory without server uploads.',
    keywords: 'merge pdf, join pdf, combine pdf files, reorder pdf pages',
    applicationCategory: 'BusinessApplication',
  },
  'password-generator': {
    title: 'Secure Password Generator (Web Crypto CSPRNG) – Apex Utility Labs',
    description:
      'Generate high-entropy passwords locally using window.crypto.getRandomValues with real-time entropy strength estimation and look-alike filtering.',
    keywords:
      'secure password generator, web crypto password generator, random password creator, entropy checker',
    applicationCategory: 'SecurityApplication',
  },
  'qr-generator': {
    title: 'Free QR Code Generator – PNG & SVG Export | Apex Utility Labs',
    description:
      'Create high-resolution PNG and scalable SVG QR codes for URLs, plain text, and Wi-Fi credentials with adjustable error correction locally.',
    keywords: 'qr code generator, svg qr code, wifi qr code, custom qr generator',
    applicationCategory: 'DesignApplication',
  },
  'internet-speed-test': {
    title: 'Free Internet Speed Test – Download, Upload, Ping & Jitter',
    description:
      'Benchmark download Mbps, upload throughput, idle/loaded latency, and packet jitter against Cloudflare edge endpoints directly in your browser.',
    keywords:
      'internet speed test, bandwidth speed test, ping and jitter test, cloudflare speed test',
    applicationCategory: 'UtilitiesApplication',
  },
  'network-tools': {
    title: 'Browser Network Tools – Speed Test, Ping, IP & DNS Diagnostics',
    description:
      'Run internet speed benchmarks, HTTPS latency ping tests, DNS-over-HTTPS record lookups, and IP geolocation checks in one workspace.',
    keywords:
      'network tools, online ping test, dns lookup, what is my ip, ip geolocation lookup',
    applicationCategory: 'UtilitiesApplication',
  },
  'about-us': {
    title: 'About Apex Utility Labs – Browser-First Tools & Publisher Info',
    description:
      'Learn about Apex Utility Labs, our 73 browser-based utilities, client-side privacy boundaries, editorial standards, and verified support channels.',
    keywords:
      'about apex utility labs, browser utilities publisher, editorial standards, contact support',
  },
  contact: {
    title: 'Contact Apex Utility Labs – Support, Bug Reports & Privacy',
    description:
      'Contact Apex Utility Labs for bug reports, technical support, privacy rights requests, and partnership inquiries.',
    keywords:
      'contact apex utility labs, technical support, bug report, privacy requests',
  },
  'privacy-policy': {
    title: 'Privacy Policy & Consent Mode v2 Standards – Apex Utility Labs',
    description:
      'Read how Apex Utility Labs handles local browser files, Google AdSense, Consent Mode v2 preferences, GDPR/CCPA rights, and diagnostic network requests.',
    keywords:
      'privacy policy, google consent mode v2, gdpr, ccpa, local file processing privacy',
  },
  'terms-of-service': {
    title: 'Terms of Service & Usage Guidelines – Apex Utility Labs',
    description:
      'Review acceptable use guidelines, AS-IS disclaimers, advertising disclosures, and external endpoint terms for Apex Utility Labs utilities.',
    keywords: 'terms of service, acceptable use, software disclaimer, apex utility labs',
  },
  'cookie-policy': {
    title: 'Cookie Policy & Consent Mode v2 – Apex Utility Labs',
    description:
      'Understand essential browser storage, analytics signals, Google AdSense cookie controls, and how to update your Consent Mode v2 preferences.',
    keywords: 'cookie policy, consent mode v2, localstorage preferences, adsense cookies',
  },
  'affiliate-disclosure': {
    title: 'Affiliate Disclosure & Editorial Independence – Apex Utility Labs',
    description:
      'Review our FTC-compliant affiliate disclosure explaining tool independence, transparent link labeling, and editorial standards.',
    keywords: 'affiliate disclosure, ftc compliance, editorial independence',
  },
  guides: {
    title: 'Technical Guides, Tutorials & Playbooks – Apex Utility Labs',
    description:
      'Read step-by-step guides and workflow playbooks on XML sitemaps, canonical alignment, PDF compression, WebP optimization, and network latency.',
    keywords:
      'technical seo guides, xml sitemap guide, canonical urls, pdf compression guide, webp optimization',
  },
};

function inferApplicationCategory(toolId: string): string {
  if (CUSTOM_HEAD_OVERRIDES[toolId]?.applicationCategory) {
    return CUSTOM_HEAD_OVERRIDES[toolId].applicationCategory!;
  }
  if (
    toolId.includes('json') ||
    toolId.includes('sql') ||
    toolId.includes('regex') ||
    toolId.includes('jwt') ||
    toolId.includes('cron') ||
    toolId.includes('rest') ||
    toolId.includes('base64') ||
    toolId.includes('csv') ||
    toolId.includes('markdown') ||
    toolId.includes('sitemap') ||
    toolId.includes('meta-tag') ||
    toolId.includes('schema') ||
    toolId.includes('redirect') ||
    toolId.includes('code') ||
    toolId.includes('url-')
  ) {
    return 'DeveloperApplication';
  }
  if (
    toolId.includes('image') ||
    toolId.includes('webp') ||
    toolId.includes('svg') ||
    toolId.includes('video') ||
    toolId.includes('audio') ||
    toolId.includes('passport') ||
    toolId.includes('webcam') ||
    toolId.includes('microphone') ||
    toolId.includes('speaker')
  ) {
    return 'MultimediaApplication';
  }
  if (
    toolId.includes('css') ||
    toolId.includes('color') ||
    toolId.includes('bento') ||
    toolId.includes('tailwind') ||
    toolId.includes('clip-path') ||
    toolId.includes('bezier') ||
    toolId.includes('favicon') ||
    toolId.includes('sketchpad') ||
    toolId.includes('qr-')
  ) {
    return 'DesignApplication';
  }
  if (toolId.includes('password') || toolId.includes('hash') || toolId.includes('exif') || toolId.includes('redactor') || toolId.includes('unlocker')) {
    return 'SecurityApplication';
  }
  if (toolId.includes('pdf') || toolId.includes('freelance') || toolId.includes('mortgage') || toolId.includes('seo') || toolId.includes('content') || toolId.includes('keyword')) {
    return 'BusinessApplication';
  }
  return 'UtilitiesApplication';
}

function clampDescription(raw: string, fallbackPadding?: string): string {
  let clean = raw.replace(/\s+/g, ' ').trim();
  if (fallbackPadding && clean.length < 115) {
    clean = `${clean} ${fallbackPadding}`.trim();
  }
  if (clean.length <= 160) return clean;
  const sliced = clean.slice(0, 157);
  const lastSpace = sliced.lastIndexOf(' ');
  return (lastSpace >= 120 ? sliced.slice(0, lastSpace) : sliced).trimEnd() + '...';
}

function parseToISODate(dateStr?: string): string {
  if (!dateStr) return '2026-12-03T00:00:00.000Z';
  const parsed = Date.parse(dateStr);
  if (!isNaN(parsed)) {
    return new Date(parsed).toISOString();
  }
  return '2026-12-03T00:00:00.000Z';
}

export function escapeHtml(str: string): string {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function resolveRouteSeo(
  tabOrSlug: string,
  readingArticle?: Article | null
): RouteSeoResult {
  const cleanSlug = (tabOrSlug || 'dashboard').replace(/^\/+|\/+$/g, '').toLowerCase() || 'dashboard';

  // Article route (explicit readingArticle or matching article slug)
  const matchedArticle =
    readingArticle ||
    AT_LEAST_20_ARTICLES.find((art) => art.id.toLowerCase() === cleanSlug) ||
    null;

  if (matchedArticle) {
    const canonicalUrl = `${PRIMARY_CANONICAL_ORIGIN}/${matchedArticle.id}`;
    const title = `${matchedArticle.title} | Apex Utility Labs`;
    const description = clampDescription(
      matchedArticle.summary || matchedArticle.content[0] || '',
      'Read step-by-step configuration examples and troubleshooting tips on Apex Utility Labs.'
    );
    const keywords = `${matchedArticle.id.replace(/-/g, ' ')}, ${matchedArticle.category.toLowerCase()}, technical guide, apex utility labs`;
    const publishIso = parseToISODate(matchedArticle.publishDate);

    const articleSchema = {
      '@type': 'Article',
      headline: matchedArticle.title,
      description,
      datePublished: publishIso,
      dateModified: '2026-12-07T00:00:00.000Z',
      inLanguage: 'en-US',
      wordCount: matchedArticle.wordCount,
      articleSection: matchedArticle.category,
      url: canonicalUrl,
      author: {
        '@type': 'Person',
        name: matchedArticle.authorName || BUSINESS_DETAILS.maintainerName,
        jobTitle: matchedArticle.authorRole || BUSINESS_DETAILS.maintainerRole,
        url: `${PRIMARY_CANONICAL_ORIGIN}/about-us`,
      },
      publisher: {
        '@type': 'Organization',
        name: BUSINESS_DETAILS.brandName,
        url: PRIMARY_CANONICAL_ORIGIN,
        logo: {
          '@type': 'ImageObject',
          url: `${PRIMARY_CANONICAL_ORIGIN}/favicon.svg`,
        },
      },
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': canonicalUrl,
      },
    };

    const breadcrumbSchema = {
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: PRIMARY_CANONICAL_ORIGIN,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Guides',
          item: `${PRIMARY_CANONICAL_ORIGIN}/guides`,
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: matchedArticle.title,
          item: canonicalUrl,
        },
      ],
    };

    return {
      slug: matchedArticle.id,
      title,
      description,
      keywords,
      canonicalUrl,
      robots: 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1',
      ogType: 'article',
      ogTitle: title,
      ogDescription: description,
      ogSiteName: BUSINESS_DETAILS.brandName,
      schema: {
        '@context': 'https://schema.org',
        '@graph': [articleSchema, breadcrumbSchema],
      },
    };
  }

  // 404 route
  if (cleanSlug === 'not-found') {
    const title = 'Page Not Found | Apex Utility Labs';
    const description =
      SEO_DESC_MAPPING['not-found'] ||
      'The requested page could not be found on Apex Utility Labs.';
    return {
      slug: 'not-found',
      title,
      description,
      keywords: 'page not found, apex utility labs',
      canonicalUrl: PRIMARY_CANONICAL_ORIGIN,
      robots: 'noindex, nofollow',
      ogType: 'website',
      ogTitle: title,
      ogDescription: description,
      ogSiteName: BUSINESS_DETAILS.brandName,
      schema: {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: title,
        description,
      },
    };
  }

  const isRoot = cleanSlug === 'dashboard';
  const canonicalUrl = isRoot
    ? PRIMARY_CANONICAL_ORIGIN
    : `${PRIMARY_CANONICAL_ORIGIN}/${cleanSlug}`;

  const override = CUSTOM_HEAD_OVERRIDES[cleanSlug];
  const h1Title = (SEO_H1_MAPPING as Record<string, string>)[cleanSlug] || cleanSlug;
  const landingConfig = !TRUST_AND_HUB_ROUTES.has(cleanSlug)
    ? getLandingPageConfig(cleanSlug as ActiveTab)
    : null;

  const rawTitle =
    override?.title ||
    (landingConfig?.title && !landingConfig.title.includes('Apex')
      ? `${landingConfig.title} | Apex Utility Labs`
      : landingConfig?.title) ||
    (h1Title.includes('Apex') ? h1Title : `${h1Title} | Apex Utility Labs`);

  const rawDesc =
    override?.description ||
    (SEO_DESC_MAPPING as Record<string, string>)[cleanSlug] ||
    landingConfig?.subheadline ||
    landingConfig?.introParagraph ||
    'Free browser-based PDF, image, developer, SEO, and network diagnostic utilities on Apex Utility Labs.';

  const description = clampDescription(rawDesc);
  const keywords =
    override?.keywords ||
    `${cleanSlug.replace(/-/g, ' ')}, free online tool, browser utility, apex utility labs`;

  // Root homepage / dashboard schema
  if (isRoot) {
    return {
      slug: 'dashboard',
      title: rawTitle,
      description,
      keywords,
      canonicalUrl,
      robots: 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1',
      ogType: 'website',
      ogTitle: rawTitle,
      ogDescription: description,
      ogSiteName: BUSINESS_DETAILS.brandName,
      schema: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'WebSite',
            name: BUSINESS_DETAILS.brandName,
            url: PRIMARY_CANONICAL_ORIGIN,
            description,
          },
          {
            '@type': 'SoftwareApplication',
            name: BUSINESS_DETAILS.brandName,
            url: PRIMARY_CANONICAL_ORIGIN,
            description,
            applicationCategory: 'UtilitiesApplication',
            operatingSystem: 'All',
            offers: {
              '@type': 'Offer',
              price: '0',
              priceCurrency: 'USD',
            },
            publisher: {
              '@type': 'Organization',
              name: BUSINESS_DETAILS.brandName,
              url: PRIMARY_CANONICAL_ORIGIN,
            },
          },
        ],
      },
    };
  }

  // Guides Hub / Trust & Legal pages
  if (TRUST_AND_HUB_ROUTES.has(cleanSlug)) {
    const schemaType =
      cleanSlug === 'about-us'
        ? 'AboutPage'
        : cleanSlug === 'contact'
        ? 'ContactPage'
        : cleanSlug === 'guides'
        ? 'CollectionPage'
        : 'WebPage';

    return {
      slug: cleanSlug,
      title: rawTitle,
      description,
      keywords,
      canonicalUrl,
      robots: 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1',
      ogType: 'website',
      ogTitle: rawTitle,
      ogDescription: description,
      ogSiteName: BUSINESS_DETAILS.brandName,
      schema: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': schemaType,
            name: h1Title,
            description,
            url: canonicalUrl,
            publisher: {
              '@type': 'Organization',
              name: BUSINESS_DETAILS.brandName,
              url: PRIMARY_CANONICAL_ORIGIN,
            },
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              {
                '@type': 'ListItem',
                position: 1,
                name: 'Home',
                item: PRIMARY_CANONICAL_ORIGIN,
              },
              {
                '@type': 'ListItem',
                position: 2,
                name: h1Title,
                item: canonicalUrl,
              },
            ],
          },
        ],
      },
    };
  }

  // Tool routes -> SoftwareApplication + BreadcrumbList + FAQPage (when available)
  const faqs = landingConfig?.faqs || [];
  const faqSchema =
    faqs.length > 0
      ? {
          '@type': 'FAQPage',
          mainEntity: faqs.map((faq) => ({
            '@type': 'Question',
            name: faq.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: faq.answer,
            },
          })),
        }
      : null;

  const softwareAppSchema = {
    '@type': 'SoftwareApplication',
    name: h1Title,
    description,
    url: canonicalUrl,
    applicationCategory: inferApplicationCategory(cleanSlug),
    operatingSystem: 'All',
    browserRequirements: 'Requires modern HTML5 browser with JavaScript enabled',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    publisher: {
      '@type': 'Organization',
      name: BUSINESS_DETAILS.brandName,
      url: PRIMARY_CANONICAL_ORIGIN,
    },
  };

  const breadcrumbSchema = {
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: PRIMARY_CANONICAL_ORIGIN,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: h1Title,
        item: canonicalUrl,
      },
    ],
  };

  return {
    slug: cleanSlug,
    title: rawTitle,
    description,
    keywords,
    canonicalUrl,
    robots: 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1',
    ogType: 'website',
    ogTitle: rawTitle,
    ogDescription: description,
    ogSiteName: BUSINESS_DETAILS.brandName,
    schema: {
      '@context': 'https://schema.org',
      '@graph': [softwareAppSchema, breadcrumbSchema, ...(faqSchema ? [faqSchema] : [])],
    },
  };
}

function renderInlineMarkdownHtml(raw: string): string {
  const tokenPattern = /(\[[^\]]+\]\(\/[^)\s]+\)|`[^`]+`|\*\*[^*]+\*\*)/g;
  let result = '';
  let lastIndex = 0;

  for (const match of raw.matchAll(tokenPattern)) {
    const idx = match.index ?? 0;
    if (idx > lastIndex) {
      result += escapeHtml(raw.slice(lastIndex, idx));
    }

    const token = match[0];
    if (token.startsWith('[')) {
      const linkMatch = token.match(/^\[([^\]]+)\]\((\/[^)\s]+)\)$/);
      if (linkMatch) {
        const [, label, href] = linkMatch;
        result += `<a href="${escapeHtml(href)}" style="color:#38bdf8;text-decoration:underline;">${escapeHtml(label)}</a>`;
      } else {
        result += escapeHtml(token);
      }
    } else if (token.startsWith('`')) {
      result += `<code style="background:#18181b;border:1px solid #27272a;border-radius:4px;padding:1px 5px;font-size:0.86em;color:#fda4af;">${escapeHtml(token.slice(1, -1))}</code>`;
    } else if (token.startsWith('**')) {
      result += `<strong style="color:#ffffff;">${escapeHtml(token.slice(2, -2))}</strong>`;
    } else {
      result += escapeHtml(token);
    }

    lastIndex = idx + token.length;
  }

  if (lastIndex < raw.length) {
    result += escapeHtml(raw.slice(lastIndex));
  }

  return result;
}

function renderSharedHeaderAndFooter(innerHtml: string): string {
  return `
<div style="min-height:100vh;background:#09090b;color:#f4f4f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;line-height:1.65;">
  <header style="border-bottom:1px solid #27272a;padding:16px 24px;max-width:1040px;margin:0 auto;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;">
    <a href="/" style="color:#ffffff;font-weight:800;font-size:1.05rem;text-decoration:none;letter-spacing:-0.01em;">Apex Utility Labs</a>
    <nav aria-label="Primary Navigation" style="display:flex;flex-wrap:wrap;gap:16px;font-size:0.875rem;">
      <a href="/" style="color:#d4d4d8;text-decoration:none;">All Tools</a>
      <a href="/compress-pdf" style="color:#d4d4d8;text-decoration:none;">PDF Compressor</a>
      <a href="/webp-converter" style="color:#d4d4d8;text-decoration:none;">WebP Converter</a>
      <a href="/sitemap-generator" style="color:#d4d4d8;text-decoration:none;">Sitemap Generator</a>
      <a href="/network-tools" style="color:#d4d4d8;text-decoration:none;">Network Tools</a>
      <a href="/guides" style="color:#d4d4d8;text-decoration:none;">Guides</a>
    </nav>
  </header>
  <main style="max-width:960px;margin:0 auto;padding:36px 24px;">
    ${innerHtml}
  </main>
  <footer style="border-top:1px solid #27272a;max-width:1040px;margin:32px auto 0;padding:24px;font-size:0.85rem;color:#a1a1aa;display:flex;flex-wrap:wrap;justify-content:space-between;gap:16px;">
    <span>&copy; ${new Date().getFullYear()} ${escapeHtml(BUSINESS_DETAILS.brandName)}. Browser-first productivity, SEO &amp; network tools.</span>
    <nav aria-label="Footer Legal Links" style="display:flex;flex-wrap:wrap;gap:14px;">
      <a href="/about-us" style="color:#a1a1aa;text-decoration:underline;">About Us</a>
      <a href="/contact" style="color:#a1a1aa;text-decoration:underline;">Contact</a>
      <a href="/privacy-policy" style="color:#a1a1aa;text-decoration:underline;">Privacy Policy</a>
      <a href="/terms-of-service" style="color:#a1a1aa;text-decoration:underline;">Terms of Service</a>
      <a href="/cookie-policy" style="color:#a1a1aa;text-decoration:underline;">Cookie Policy</a>
      <a href="/affiliate-disclosure" style="color:#a1a1aa;text-decoration:underline;">Affiliate Disclosure</a>
    </nav>
  </footer>
</div>`.trim();
}

export function renderStaticRouteHtml(
  tabOrSlug: string,
  readingArticle?: Article | null
): string {
  const cleanSlug =
    (tabOrSlug || 'dashboard').replace(/^\/+|\/+$/g, '').toLowerCase() || 'dashboard';

  const matchedArticle =
    readingArticle ||
    AT_LEAST_20_ARTICLES.find((art) => art.id.toLowerCase() === cleanSlug) ||
    null;

  // 1. Article / Guide detail route
  if (matchedArticle) {
    const blocks = matchedArticle.content
      .map((para) => {
        const trimmed = para.trim();
        if (trimmed.startsWith('### ')) {
          return `<h2 style="font-size:1.35rem;font-weight:700;color:#ffffff;margin-top:28px;margin-bottom:10px;">${renderInlineMarkdownHtml(trimmed.slice(4))}</h2>`;
        }
        if (trimmed.startsWith('## ')) {
          return `<h2 style="font-size:1.5rem;font-weight:700;color:#ffffff;margin-top:32px;margin-bottom:12px;">${renderInlineMarkdownHtml(trimmed.slice(3))}</h2>`;
        }
        if (trimmed.startsWith('```')) {
          const code = trimmed.replace(/^```[a-zA-Z0-9]*\n?/, '').replace(/\n?```$/, '');
          return `<pre style="background:#18181b;border:1px solid #27272a;border-radius:8px;padding:14px;overflow-x:auto;font-size:0.85rem;color:#e4e4e7;margin:16px 0;"><code>${escapeHtml(code)}</code></pre>`;
        }
        if (/^\d+\./.test(trimmed)) {
          return `<p style="color:#e4e4e7;margin-bottom:12px;padding-left:14px;">${renderInlineMarkdownHtml(trimmed)}</p>`;
        }
        return `<p style="color:#d4d4d8;margin-bottom:14px;">${renderInlineMarkdownHtml(trimmed)}</p>`;
      })
      .join('\n');

    const relatedLinks =
      matchedArticle.relatedTools && matchedArticle.relatedTools.length > 0
        ? matchedArticle.relatedTools
        : [
            { slug: 'sitemap-generator' as ActiveTab, label: 'XML Sitemap Generator' },
            { slug: 'meta-tag-auditor' as ActiveTab, label: 'Meta Tag Auditor' },
          ];

    const relatedToolsHtml = relatedLinks
      .map(
        (tool) =>
          `<a href="/${escapeHtml(tool.slug)}" style="color:#38bdf8;text-decoration:underline;">${escapeHtml(tool.label)}</a>`
      )
      .join('\n            ');

    const authorName = matchedArticle.authorName || BUSINESS_DETAILS.maintainerName;
    const authorRole = matchedArticle.authorRole || BUSINESS_DETAILS.maintainerRole;

    return renderSharedHeaderAndFooter(`
      <article>
        <p style="font-size:0.8rem;text-transform:uppercase;letter-spacing:0.06em;color:#fb7185;font-weight:700;margin-bottom:8px;">${escapeHtml(matchedArticle.category)}</p>
        <h1 style="font-size:2.1rem;font-weight:800;color:#ffffff;line-height:1.2;margin-bottom:14px;">${escapeHtml(matchedArticle.title)}</h1>
        <p style="color:#a1a1aa;font-size:0.9rem;margin-bottom:16px;">By <a href="/about-us" style="color:#ffffff;text-decoration:underline;font-weight:600;">${escapeHtml(authorName)}</a> (${escapeHtml(authorRole)}) &bull; Published: ${escapeHtml(matchedArticle.publishDate)} &bull; ${escapeHtml(matchedArticle.readTime)} &bull; ${matchedArticle.wordCount} words</p>
        <p style="font-size:1.1rem;color:#e4e4e7;margin-bottom:24px;border-left:3px solid #fb7185;padding-left:14px;">${escapeHtml(matchedArticle.summary)}</p>
        <section>${blocks}</section>
        <aside style="margin-top:32px;padding:18px;background:#18181b;border:1px solid #27272a;border-radius:10px;">
          <h2 style="font-size:1.05rem;font-weight:700;color:#ffffff;margin-bottom:6px;">About the Author: ${escapeHtml(authorName)}</h2>
          <p style="color:#d4d4d8;font-size:0.92rem;margin-bottom:10px;">${escapeHtml(BUSINESS_DETAILS.authorBio)}</p>
          <a href="/about-us" style="color:#38bdf8;text-decoration:underline;font-size:0.9rem;font-weight:600;">About ${escapeHtml(BUSINESS_DETAILS.brandName)} &amp; Maintainer Profile &rarr;</a>
        </aside>
        <section style="margin-top:32px;padding-top:24px;border-top:1px solid #27272a;">
          <h2 style="font-size:1.25rem;font-weight:700;color:#ffffff;margin-bottom:12px;">Related Tools &amp; Resources</h2>
          <p style="color:#a1a1aa;margin-bottom:12px;">Apply this guide directly using our browser-based utilities:</p>
          <div style="display:flex;flex-wrap:wrap;gap:12px;">
            ${relatedToolsHtml}
            <a href="/guides" style="color:#38bdf8;text-decoration:underline;">All Technical Guides</a>
          </div>
        </section>
      </article>
    `);
  }

  // 2. Dashboard / Home route
  if (cleanSlug === 'dashboard') {
    const h1 = SEO_H1_MAPPING['dashboard'];
    const featuredLinks = [
      { slug: 'compress-pdf', label: 'Compress PDF Online' },
      { slug: 'join-pdf', label: 'Merge & Reorder PDFs' },
      { slug: 'image-to-pdf', label: 'Image to PDF Converter' },
      { slug: 'webp-converter', label: 'WebP Image Converter' },
      { slug: 'image-compressor', label: 'Image Compressor' },
      { slug: 'exif-stripper', label: 'EXIF Metadata Stripper' },
      { slug: 'sitemap-generator', label: 'XML Sitemap Generator' },
      { slug: 'meta-tag-auditor', label: 'SEO Meta Tag Auditor' },
      { slug: 'schema-rich-snippet-builder', label: 'Schema.org JSON-LD Builder' },
      { slug: 'json-beautifier', label: 'JSON Beautifier & Validator' },
      { slug: 'regex-tester', label: 'Regex Tester' },
      { slug: 'password-generator', label: 'Secure Password Generator' },
      { slug: 'qr-generator', label: 'QR Code Generator' },
      { slug: 'internet-speed-test', label: 'Internet Speed Test' },
      { slug: 'dns-test', label: 'DNS Lookup & Benchmark' },
      { slug: 'whop-video-clipping-tool', label: 'Whop Video Clipping Tool' },
    ];
    const linksHtml = featuredLinks
      .map(
        (item) =>
          `<a href="/${item.slug}" style="display:block;padding:12px 14px;background:#18181b;border:1px solid #27272a;border-radius:8px;color:#e4e4e7;text-decoration:none;font-weight:600;font-size:0.9rem;">${escapeHtml(item.label)}</a>`
      )
      .join('\n');

    return renderSharedHeaderAndFooter(`
      <section>
        <p style="font-size:0.8rem;text-transform:uppercase;letter-spacing:0.06em;color:#fb7185;font-weight:700;margin-bottom:8px;">73 Free Browser Utilities</p>
        <h1 style="font-size:2.25rem;font-weight:800;color:#ffffff;line-height:1.2;margin-bottom:16px;">${escapeHtml(h1)}</h1>
        <p style="font-size:1.1rem;color:#d4d4d8;margin-bottom:20px;">Apex Utility Labs provides free, no-login browser utilities across PDF editing, image optimization, developer formatting, technical SEO auditing, and network diagnostics.</p>
        <p style="color:#a1a1aa;margin-bottom:28px;">Core file converters, PDF tools, image compressors, and code formatters process documents directly inside your browser tab memory. Network checks query public edge endpoints on demand, and optional AI helpers run only when you click Generate.</p>
        <h2 style="font-size:1.4rem;font-weight:700;color:#ffffff;margin-bottom:14px;">Popular Browser Utilities</h2>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:12px;margin-bottom:32px;">
          ${linksHtml}
        </div>
        <h2 style="font-size:1.4rem;font-weight:700;color:#ffffff;margin-bottom:12px;">Technical Guides &amp; Documentation</h2>
        <p style="color:#a1a1aa;margin-bottom:12px;">Explore our technical walkthroughs and workflow playbooks on the <a href="/guides" style="color:#38bdf8;text-decoration:underline;">Guides Hub</a> or read our <a href="/xml-sitemaps-2026" style="color:#38bdf8;text-decoration:underline;">Practical Guide to XML Sitemaps &amp; Canonical Alignment</a>.</p>
      </section>
    `);
  }

  // 3. Guides Hub
  if (cleanSlug === 'guides') {
    const h1 = SEO_H1_MAPPING['guides'];
    const articlesList = AT_LEAST_20_ARTICLES.map(
      (art) => `
      <div style="padding:18px;background:#18181b;border:1px solid #27272a;border-radius:10px;margin-bottom:16px;">
        <p style="font-size:0.75rem;text-transform:uppercase;color:#fb7185;font-weight:700;margin-bottom:6px;">${escapeHtml(art.category)}</p>
        <h2 style="font-size:1.25rem;font-weight:700;margin-bottom:8px;"><a href="/${escapeHtml(art.id)}" style="color:#ffffff;text-decoration:underline;">${escapeHtml(art.title)}</a></h2>
        <p style="color:#a1a1aa;font-size:0.95rem;margin-bottom:10px;">${escapeHtml(art.summary)}</p>
        <span style="font-size:0.8rem;color:#a1a1aa;">By <a href="/about-us" style="color:#d4d4d8;text-decoration:underline;">${escapeHtml(art.authorName || BUSINESS_DETAILS.maintainerName)}</a> &bull; ${escapeHtml(art.publishDate)} &bull; ${escapeHtml(art.readTime)}</span>
      </div>`
    ).join('\n');

    return renderSharedHeaderAndFooter(`
      <section>
        <p style="font-size:0.8rem;text-transform:uppercase;letter-spacing:0.06em;color:#fb7185;font-weight:700;margin-bottom:8px;">Editorial &amp; Workflow Documentation</p>
        <h1 style="font-size:2.1rem;font-weight:800;color:#ffffff;line-height:1.2;margin-bottom:14px;">${escapeHtml(h1)}</h1>
        <p style="font-size:1.05rem;color:#d4d4d8;margin-bottom:24px;">Explore practical step-by-step documentation covering XML sitemaps, canonical URL hygiene, PDF compression, WebP image conversion, and browser network latency diagnostics.</p>
        ${articlesList}
        <h2 style="font-size:1.4rem;font-weight:700;color:#ffffff;margin-top:32px;margin-bottom:12px;">Core Workflow Playbooks</h2>
        <ul style="padding-left:20px;color:#d4d4d8;space-y:10px;">
          <li style="margin-bottom:10px;"><strong>PDF Size Reduction:</strong> Keep resumes and portfolios under 2 MB with <a href="/compress-pdf" style="color:#38bdf8;text-decoration:underline;">PDF Compressor</a> while preserving selectable text layers.</li>
          <li style="margin-bottom:10px;"><strong>WebP Core Web Vitals Optimization:</strong> Convert assets using <a href="/webp-converter" style="color:#38bdf8;text-decoration:underline;">WebP Converter</a> to cut image weight without visible quality loss.</li>
          <li style="margin-bottom:10px;"><strong>Metadata &amp; Sitemap Auditing:</strong> Verify canonical tags and XML sitemaps with <a href="/meta-tag-auditor" style="color:#38bdf8;text-decoration:underline;">Meta Tag Auditor</a> and <a href="/sitemap-generator" style="color:#38bdf8;text-decoration:underline;">Sitemap Generator</a>.</li>
          <li style="margin-bottom:10px;"><strong>Network &amp; DNS Checks:</strong> Diagnose packet jitter and DNS TTL propagation via <a href="/network-tools" style="color:#38bdf8;text-decoration:underline;">Network Tools</a>.</li>
        </ul>
      </section>
    `);
  }

  // 4. Trust & Legal Pages
  if (TRUST_AND_HUB_ROUTES.has(cleanSlug)) {
    const h1 = (SEO_H1_MAPPING as Record<string, string>)[cleanSlug] || cleanSlug;
    const desc = (SEO_DESC_MAPPING as Record<string, string>)[cleanSlug] || '';

    let extraBody = '';
    if (cleanSlug === 'about-us') {
      extraBody = `
        <h2 style="font-size:1.35rem;font-weight:700;color:#ffffff;margin-top:24px;margin-bottom:10px;">Why ${escapeHtml(BUSINESS_DETAILS.brandName)} Was Built</h2>
        <p style="color:#d4d4d8;margin-bottom:14px;">${escapeHtml(BUSINESS_DETAILS.brandName)} (${escapeHtml(BUSINESS_DETAILS.legalEntity)}) was created to replace slow, login-gated, upload-first utility sites with fast, accessible browser tools for PDF compression, image conversion, JSON formatting, technical SEO checks, and network troubleshooting.</p>
        <h2 style="font-size:1.35rem;font-weight:700;color:#ffffff;margin-top:24px;margin-bottom:10px;">How Browser-Based Local Processing Protects Privacy</h2>
        <p style="color:#d4d4d8;margin-bottom:14px;">Standard file, PDF, image, EXIF stripping, and developer formatting utilities execute directly inside your browser tab memory using HTML5 Canvas, pdf-lib, fflate, and local JavaScript APIs so your source documents never upload to remote file storage. Network diagnostics and optional AI helpers transmit only the explicit query or prompt you initiate.</p>
        <h2 style="font-size:1.35rem;font-weight:700;color:#ffffff;margin-top:24px;margin-bottom:10px;">Who Maintains This Site</h2>
        <p style="color:#d4d4d8;margin-bottom:14px;">Operated in the ${escapeHtml(BUSINESS_DETAILS.country)} on ${escapeHtml(BUSINESS_DETAILS.hostingProvider)} and maintained by <strong style="color:#ffffff;">${escapeHtml(BUSINESS_DETAILS.maintainerName)}</strong> (${escapeHtml(BUSINESS_DETAILS.maintainerRole)}). ${escapeHtml(BUSINESS_DETAILS.authorBio)}</p>
        <p style="color:#a1a1aa;">Publisher Support &amp; Privacy Contact: <strong style="color:#ffffff;">${escapeHtml(BUSINESS_DETAILS.contactEmail)}</strong> &bull; <a href="/contact" style="color:#38bdf8;text-decoration:underline;">Contact Page</a> &bull; <a href="/privacy-policy" style="color:#38bdf8;text-decoration:underline;">Privacy Policy</a></p>
      `;
    } else if (cleanSlug === 'contact') {
      extraBody = `
        <h2 style="font-size:1.35rem;font-weight:700;color:#ffffff;margin-top:24px;margin-bottom:10px;">Verified Publisher &amp; Maintainer Support Channels</h2>
        <ul style="padding-left:20px;color:#d4d4d8;margin-bottom:16px;">
          <li style="margin-bottom:8px;">Maintainer &amp; Legal Entity: <strong>${escapeHtml(BUSINESS_DETAILS.maintainerName)}</strong> (${escapeHtml(BUSINESS_DETAILS.maintainerRole)}) &middot; <strong>${escapeHtml(BUSINESS_DETAILS.legalEntity)}</strong> (${escapeHtml(BUSINESS_DETAILS.country)})</li>
          <li style="margin-bottom:8px;">Technical Support, Bug Reports &amp; Privacy Requests: <strong>${escapeHtml(BUSINESS_DETAILS.contactEmail)}</strong></li>
          <li style="margin-bottom:8px;">Typical Response Time: Within 1–2 business days (Monday – Friday)</li>
        </ul>
        <p style="color:#a1a1aa;">When reporting an issue, include the tool URL, browser version, and non-sensitive steps to reproduce. Please do not attach private documents or credentials. Learn more about our architecture on <a href="/about-us" style="color:#38bdf8;text-decoration:underline;">About Us</a>.</p>
      `;
    } else if (cleanSlug === 'privacy-policy') {
      extraBody = `
        <h2 style="font-size:1.35rem;font-weight:700;color:#ffffff;margin-top:24px;margin-bottom:10px;">Data Handling, Google AdSense &amp; Consent Mode v2</h2>
        <p style="color:#d4d4d8;margin-bottom:14px;">Client-side file, PDF, image, and formatting utilities run directly inside your browser tab memory without server uploads. Network diagnostics and optional AI prompts transmit only the target query or prompt you initiate.</p>
        <p style="color:#d4d4d8;margin-bottom:14px;">Advertising via Google AdSense and privacy-configured analytics respect Google Consent Mode v2 (<code>ad_storage</code>, <code>ad_user_data</code>, <code>ad_personalization</code>, and <code>analytics_storage</code> default to denied until granted). You can update preferences anytime via Cookie Settings or review our <a href="/cookie-policy" style="color:#38bdf8;text-decoration:underline;">Cookie Policy</a> and <a href="/about-us" style="color:#38bdf8;text-decoration:underline;">About Us</a>.</p>
        <p style="color:#a1a1aa;">Publisher &amp; Data Controller: ${escapeHtml(BUSINESS_DETAILS.maintainerName)} &middot; ${escapeHtml(BUSINESS_DETAILS.legalEntity)} &bull; Last Updated: ${escapeHtml(BUSINESS_DETAILS.lastUpdatedDate)} &bull; Privacy Contact: ${escapeHtml(BUSINESS_DETAILS.contactEmail)}</p>
      `;
    } else if (cleanSlug === 'terms-of-service') {
      extraBody = `
        <h2 style="font-size:1.35rem;font-weight:700;color:#ffffff;margin-top:24px;margin-bottom:10px;">Acceptable Use, AS-IS Warranty &amp; Advertising</h2>
        <p style="color:#d4d4d8;margin-bottom:14px;">All 73 browser utilities on ${escapeHtml(BUSINESS_DETAILS.brandName)} (operated by ${escapeHtml(BUSINESS_DETAILS.legalEntity)}) are provided on an AS-IS and AS-AVAILABLE basis. Always retain backups of important documents before transforming files or applying AI/financial outputs.</p>
        <p style="color:#d4d4d8;margin-bottom:14px;">Automated scraping, abuse of AI or network diagnostic endpoints, and bypassing rate limits are prohibited. Advertising delivery honors Consent Mode v2 preferences described in our <a href="/privacy-policy" style="color:#38bdf8;text-decoration:underline;">Privacy Policy</a>.</p>
        <p style="color:#a1a1aa;">Last Updated: ${escapeHtml(BUSINESS_DETAILS.lastUpdatedDate)} &bull; Legal Contact: ${escapeHtml(BUSINESS_DETAILS.contactEmail)}</p>
      `;
    } else if (cleanSlug === 'cookie-policy') {
      extraBody = `
        <h2 style="font-size:1.35rem;font-weight:700;color:#ffffff;margin-top:24px;margin-bottom:10px;">Consent Mode v2 &amp; Local Storage Categories</h2>
        <p style="color:#d4d4d8;margin-bottom:14px;">Apex Utility Labs separates strictly necessary client-side UI preferences from consent-gated Google Analytics and Google AdSense cookies under Google Consent Mode v2.</p>
      `;
    } else if (cleanSlug === 'affiliate-disclosure') {
      extraBody = `
        <h2 style="font-size:1.35rem;font-weight:700;color:#ffffff;margin-top:24px;margin-bottom:10px;">FTC Commercial &amp; Editorial Disclosure</h2>
        <p style="color:#d4d4d8;margin-bottom:14px;">Apex Utility Labs provides free utilities supported by advertising and clearly labeled partner links in accordance with FTC 16 CFR Part 255 guidelines.</p>
      `;
    }

    return renderSharedHeaderAndFooter(`
      <article>
        <p style="font-size:0.8rem;text-transform:uppercase;letter-spacing:0.06em;color:#fb7185;font-weight:700;margin-bottom:8px;">Trust &amp; Compliance</p>
        <h1 style="font-size:2.1rem;font-weight:800;color:#ffffff;line-height:1.2;margin-bottom:14px;">${escapeHtml(h1)}</h1>
        <p style="font-size:1.05rem;color:#e4e4e7;margin-bottom:18px;">${escapeHtml(desc)}</p>
        ${extraBody}
      </article>
    `);
  }

  // 5. All Tool Routes
  const h1 = (SEO_H1_MAPPING as Record<string, string>)[cleanSlug] || cleanSlug;
  const landing = getLandingPageConfig(cleanSlug as ActiveTab);
  const deepDive = getToolDeepDive(cleanSlug as ActiveTab, landing);

  const benefitsHtml = landing.benefits
    .map((b) => `<li style="margin-bottom:8px;color:#d4d4d8;">${escapeHtml(b)}</li>`)
    .join('\n');

  const stepsHtml = landing.howToSteps
    .map((step) => `<li style="margin-bottom:8px;color:#d4d4d8;">${escapeHtml(step)}</li>`)
    .join('\n');

  const deepDiveHtml = deepDive.paragraphs
    .map((p) => `<p style="color:#d4d4d8;margin-bottom:12px;">${escapeHtml(p)}</p>`)
    .join('\n');

  const faqsHtml = landing.faqs
    .map(
      (faq) => `
      <div style="margin-bottom:16px;padding:14px;background:#18181b;border:1px solid #27272a;border-radius:8px;">
        <h3 style="font-size:1rem;font-weight:700;color:#ffffff;margin-bottom:6px;">${escapeHtml(faq.question)}</h3>
        <p style="color:#a1a1aa;font-size:0.95rem;margin:0;">${escapeHtml(faq.answer)}</p>
      </div>`
    )
    .join('\n');

  const relatedHtml = landing.relatedTools
    .map(
      (rel) =>
        `<a href="/${escapeHtml(rel.tab)}" style="color:#38bdf8;text-decoration:underline;">${escapeHtml(rel.label)}</a>`
    )
    .join('\n');

  return renderSharedHeaderAndFooter(`
    <article>
      <p style="font-size:0.8rem;text-transform:uppercase;letter-spacing:0.06em;color:#fb7185;font-weight:700;margin-bottom:8px;">Apex Browser Utility</p>
      <h1 style="font-size:2.1rem;font-weight:800;color:#ffffff;line-height:1.2;margin-bottom:12px;">${escapeHtml(h1)}</h1>
      <p style="font-size:1.1rem;color:#e4e4e7;margin-bottom:16px;">${escapeHtml(landing.subheadline)}</p>
      <p style="color:#d4d4d8;margin-bottom:28px;">${escapeHtml(landing.introParagraph)}</p>

      <section style="margin-bottom:28px;">
        <h2 style="font-size:1.35rem;font-weight:700;color:#ffffff;margin-bottom:12px;">${escapeHtml(landing.headline)}</h2>
        ${deepDiveHtml}
      </section>

      <section style="margin-bottom:28px;">
        <h2 style="font-size:1.35rem;font-weight:700;color:#ffffff;margin-bottom:10px;">Key Capabilities</h2>
        <ul style="padding-left:20px;">${benefitsHtml}</ul>
      </section>

      <section style="margin-bottom:28px;">
        <h2 style="font-size:1.35rem;font-weight:700;color:#ffffff;margin-bottom:10px;">How to Use This Tool</h2>
        <ol style="padding-left:20px;">${stepsHtml}</ol>
      </section>

      <section style="margin-bottom:28px;">
        <h2 style="font-size:1.35rem;font-weight:700;color:#ffffff;margin-bottom:12px;">Frequently Asked Questions</h2>
        ${faqsHtml}
      </section>

      <section style="margin-top:28px;padding-top:20px;border-top:1px solid #27272a;">
        <h2 style="font-size:1.15rem;font-weight:700;color:#ffffff;margin-bottom:10px;">Related Browser Utilities</h2>
        <div style="display:flex;flex-wrap:wrap;gap:16px;">${relatedHtml}</div>
      </section>
    </article>
  `);
}
