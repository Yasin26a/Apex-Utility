import { ActiveTab } from '../types';
import { AT_LEAST_20_ARTICLES, Article } from '../data/articles';
import { SEO_H1_MAPPING, SEO_DESC_MAPPING } from '../seo-mapping';
import { getLandingPageConfig } from './seoLandingPages';
import { getToolDeepDive } from './toolDescriptions';
import { getRelatedGuideForTool } from './guideMapping';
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

const GUIDE_SEO_OVERRIDES: Record<string, { title: string; description: string }> = {
  'xml-sitemaps-2026': {
    title: 'XML Sitemaps & Canonical Hygiene Guide | Apex Utility',
    description:
      'Learn how to eliminate Soft 404s, trailing-slash canonical mismatches, and stale lastmod tags in XML sitemaps to speed up Google Search Console indexing.',
  },
  'webp-demystified': {
    title: 'WebP Conversion, Compression & EXIF Stripping Guide',
    description:
      'Optimize Core Web Vitals LCP by comparing lossy vs lossless WebP settings, shrinking hero images cleanly, and stripping private camera EXIF GPS metadata.',
  },
  'json-ast-diff': {
    title: 'JSON Beautifying, Schema Validation & Diff Guide | Apex',
    description:
      'Debug broken JSON webhooks, isolate structural payload regressions with key-level diffs, and convert messy CSV exports cleanly inside your browser.',
  },
  'dns-latency-diagnostics': {
    title: 'DNS Propagation, DNSSEC & Latency Diagnostics Guide',
    description:
      'Troubleshoot slow DNS TTL propagation, verify DNSSEC records, test HTTPS ping jitter, and measure loaded latency bufferbloat directly from your browser.',
  },
  'pdf-compression-redaction-workflow': {
    title: 'Browser PDF Compression, Merging & Redaction Guide',
    description:
      'Shrink oversized scanned PDFs under 2 MB without breaking selectable text, merge or unlock files, and permanently black out sensitive PII inside your browser.',
  },
  'cryptographic-hashing-passwords-jwt': {
    title: 'Web Crypto Passwords, SHA-256 Checksums & JWT Guide',
    description:
      'Generate high-entropy CSPRNG passwords, verify SHA-256 download integrity checksums, and inspect expired JWT claims locally without leaking secrets.',
  },
  'schema-jsonld-meta-redirect-auditing': {
    title: 'JSON-LD Schema, OpenGraph Meta & Redirect Audit Guide',
    description:
      'Fix broken Google rich snippet JSON-LD properties, missing social share OpenGraph images, and multi-hop 301 redirect chains cleanly in your browser.',
  },
  'regex-sql-cron-rest-workflows': {
    title: 'Regex, SQL Formatting, Cron & REST API Debugging Guide',
    description:
      'Prevent catastrophic regex backtracking, format complex SQL CTE queries, schedule exact Unix cron expressions, and inspect REST payloads locally.',
  },
  'ipv4-subnet-cidr-vpc-planning': {
    title: 'IPv4 CIDR Subnetting, Wildcard Masks & VPC Guide | Apex',
    description:
      'Calculate usable host ranges, design non-overlapping AWS/GCP VPC CIDR blocks, and inspect public IPv4/IPv6 routes and geolocation data in your browser.',
  },
  'vertical-video-clipping-audio-captions': {
    title: '9:16 Vertical Video Clipping, Audio & Captions Guide',
    description:
      'Reframe 16:9 streams into watermark-free 9:16 vertical shorts, normalize WAV audio levels, transcribe speech to SRT subtitles, and test mic hardware.',
  },
  'guides/add-whatsapp-chat-link-qr-code': {
    title: 'How to Add a Pre-Filled WhatsApp Chat Link & QR Code to Your Shop or Bio | Apex Utility Labs',
    description:
      'Learn how to create a pre-filled wa.me WhatsApp chat link and scannable QR code for your Instagram bio, website, or shop counter in under two minutes.',
  },
};

const CUSTOM_HEAD_OVERRIDES: Record<string, CustomHeadOverride> = {
  dashboard: {
    title: 'Apex Utility Labs | Browser PDF, Image & SEO Tools',
    description:
      'Free browser-based PDF, WebP image, developer, SEO, and network diagnostic tools. Run private local file conversions and audits safely with zero login.',
    keywords:
      'free pdf compressor, webp converter, json beautifier, sitemap generator, internet speed test, browser developer tools, apex utility labs',
    applicationCategory: 'UtilitiesApplication',
  },
  'whop-video-clipping-tool': {
    title: 'Free Whop Video Clipping Tool – 9:16 No Watermark',
    description:
      'Cut long streams and podcasts into vertical 9:16 shorts for TikTok & Reels with auto-crop and bold captions. Export watermark-free MP4 clips in your browser.',
    keywords:
      'whop video clipping tool, clip videos online, vertical video converter 9:16, content rewards clipping, watermark free video clipper',
    applicationCategory: 'MultimediaApplication',
  },
  'compress-pdf': {
    title: 'Compress PDF Online Free – Reduce File Size | Apex',
    description:
      'Shrink oversized PDFs for job applications and email portals directly inside your browser without uploading private documents to any remote cloud server.',
    keywords:
      'compress pdf, pdf size reducer, reduce pdf file size, compress pdf to 2mb, local pdf compressor',
    applicationCategory: 'BusinessApplication',
  },
  'webp-converter': {
    title: 'Free WebP Converter – WebP, PNG & JPG in Browser',
    description:
      'Convert WebP images to JPG or transparent PNG—or optimize PNG/JPG photos into lightweight WebP files—locally in your browser with instant batch downloads.',
    keywords:
      'webp converter, webp to jpg, webp to png, png to webp, browser image converter',
    applicationCategory: 'MultimediaApplication',
  },
  'json-beautifier': {
    title: 'JSON Beautifier, Formatter & Validator | Apex',
    description:
      'Format minified JSON, pinpoint syntax errors with exact line numbers, and switch between 2-space, 4-space, and minified payloads locally in your browser.',
    keywords:
      'json beautifier, json formatter, json validator, format json online, json minifier',
    applicationCategory: 'DeveloperApplication',
  },
  'sitemap-generator': {
    title: 'Free XML Sitemap & Robots.txt Generator | Apex',
    description:
      'Build search-compliant UTF-8 sitemap.xml files with normalized canonical URLs, ISO lastmod dates, and matching robots.txt rules directly in your browser.',
    keywords:
      'xml sitemap generator, create sitemap.xml, robots.txt builder, google search console sitemap',
    applicationCategory: 'DeveloperApplication',
  },
  'meta-tag-auditor': {
    title: 'SEO Meta Tag Auditor & Social Card Previewer | Apex',
    description:
      'Inspect HTML head markup for title lengths, meta descriptions, canonical links, OpenGraph tags, and live social share card previews before you publish.',
    keywords:
      'meta tag auditor, opengraph checker, canonical tag checker, twitter card previewer, seo head audit',
    applicationCategory: 'DeveloperApplication',
  },
  'image-to-pdf': {
    title: 'Free Image to PDF Converter – JPG & PNG to PDF',
    description:
      'Combine JPG, PNG, and WebP photos into A4 or US Letter PDF files with custom margins, clean aspect ratios, and drag page reordering right in your browser.',
    keywords: 'image to pdf, jpg to pdf, png to pdf, combine images into pdf',
    applicationCategory: 'MultimediaApplication',
  },
  'join-pdf': {
    title: 'Free PDF Merger – Combine & Reorder PDFs Locally',
    description:
      'Merge contracts, invoices, and scanned PDFs into one clean document and reorder pages directly in browser memory without server uploads or watermarks.',
    keywords: 'merge pdf, join pdf, combine pdf files, reorder pdf pages',
    applicationCategory: 'BusinessApplication',
  },
  'password-generator': {
    title: 'Secure Password Generator (Web Crypto) | Apex',
    description:
      'Generate high-entropy passwords locally using window.crypto.getRandomValues with real-time entropy estimation and ambiguous character filtering.',
    keywords:
      'secure password generator, web crypto password generator, random password creator, entropy checker',
    applicationCategory: 'SecurityApplication',
  },
  'qr-generator': {
    title: 'Free QR Code Generator – PNG & SVG Export | Apex',
    description:
      'Create high-resolution PNG and scalable SVG QR codes for URLs, plain text, and Wi-Fi credentials with adjustable error correction levels locally.',
    keywords: 'qr code generator, svg qr code, wifi qr code, custom qr generator',
    applicationCategory: 'DesignApplication',
  },
  'svg-rasterizer': {
    title: 'Free SVG to PNG/JPEG Converter (Up to 8x Scale)',
    description:
      'Render raw SVG vector code, preview edits in real time, and export crisp raster PNG, JPG, or WebP assets scaled up to 8x resolution locally in browser.',
    keywords: 'svg to png, svg to jpg, svg rasterizer, export svg high res',
    applicationCategory: 'MultimediaApplication',
  },
  'json-diff': {
    title: 'Free JSON Diff Checker – Compare Two Payloads',
    description:
      'Compare two JSON documents side by side in your browser to highlight added keys, removed arrays, and modified property values without exposing API data.',
    keywords: 'json diff, compare json, json diff checker, structural json diff',
    applicationCategory: 'DeveloperApplication',
  },
  'secure-hash': {
    title: 'Free Hash Generator – SHA-256, SHA-512 & MD5',
    description:
      'Compute cryptographic SHA-256, SHA-512, SHA-1, and MD5 digests for text strings or downloaded files completely offline inside your browser memory.',
    keywords: 'sha256 generator, md5 hash, sha512 checksum, verify file hash',
    applicationCategory: 'SecurityApplication',
  },
  'color-palette': {
    title: 'Free Color Palette & WCAG Contrast Generator | Apex',
    description:
      'Build cohesive UI color schemes, verify WCAG AA/AAA text contrast ratios, simulate color blindness, and copy HEX, RGB, or HSL tokens offline.',
    keywords: 'color palette generator, wcag contrast checker, hex color scheme',
    applicationCategory: 'DesignApplication',
  },
  'seo-optimizer': {
    title: 'Free SEO Content Analyzer & Readability Tool | Apex',
    description:
      'Audit heading hierarchy, keyword density, title length, and semantic content coverage in real time to strengthen search engine indexability.',
    keywords: 'seo content optimizer, keyword density checker, seo readability tool',
    applicationCategory: 'BusinessApplication',
  },
  'base64-converter': {
    title: 'Free Base64 Encoder & Decoder – Text & Files',
    description:
      'Encode plain text, UTF-8 strings, or binary images into Base64 data URIs—and decode Base64 payloads back to readable text—privately in your browser.',
    keywords: 'base64 encoder, base64 decoder, text to base64, image to base64',
    applicationCategory: 'DeveloperApplication',
  },
  'regex-tester': {
    title: 'Free Regex Tester & Pattern Debugger | Apex',
    description:
      'Test JavaScript regular expressions with live match highlighting, capture group inspection, flag toggles, and backtracking checks in your browser.',
    keywords: 'regex tester, regular expression debugger, test js regex online',
    applicationCategory: 'DeveloperApplication',
  },
  'csv-json-converter': {
    title: 'Free CSV to JSON & JSON to CSV Converter | Apex',
    description:
      'Convert spreadsheet CSV files into clean JSON arrays—or flatten nested JSON records back into downloadable CSV tables—instantaneously in your browser.',
    keywords: 'csv to json, json to csv, csv parser, convert spreadsheet to json',
    applicationCategory: 'DeveloperApplication',
  },
  'image-compressor': {
    title: 'Free Image Compressor – Shrink JPG, PNG & WebP',
    description:
      'Reduce JPEG, PNG, and WebP file sizes locally with side-by-side visual quality previews so websites load faster without uploading photos to servers.',
    keywords: 'image compressor, compress jpg, compress png, shrink webp size',
    applicationCategory: 'MultimediaApplication',
  },
  'rich-text-stats': {
    title: 'Free Word Counter & Readability Statistics Tool',
    description:
      'Count characters, words, sentences, reading time, and Flesch-Kincaid grade scores privately in your browser for articles, essays, and landing copy.',
    keywords: 'word counter, character counter, flesch kincaid score, text statistics',
    applicationCategory: 'UtilitiesApplication',
  },
  'audio-trimmer': {
    title: 'Free Online Audio Trimmer – Cut WAV & MP3 Clips',
    description:
      'Visualize audio waveforms, set exact trim handles, normalize levels, and export clean WAV or MP3 clips directly in your browser without file uploads.',
    keywords: 'audio trimmer, cut audio online, wav trimmer, mp3 cutter in browser',
    applicationCategory: 'MultimediaApplication',
  },
  'ai-transcriber': {
    title: 'Free AI Audio Transcriber – Speech to Text & SRT',
    description:
      'Turn voice memos, podcasts, and interviews into clean text transcripts or time-coded SRT captions cleanly from your local browser workspace.',
    keywords: 'ai audio transcriber, speech to text, audio to srt captions',
    applicationCategory: 'MultimediaApplication',
  },
  'pdf-analyst': {
    title: 'Free PDF Structure Analyst & Q&A Inspector | Apex',
    description:
      'Inspect PDF metadata, embedded text layers, page counts, and document details locally in your browser before compressing, signing, or sharing files.',
    keywords: 'pdf analyst, inspect pdf metadata, pdf document extractor',
    applicationCategory: 'BusinessApplication',
  },
  'exif-stripper': {
    title: 'Free EXIF Metadata Stripper – Clean Photo Data',
    description:
      'Remove GPS coordinates, camera serial numbers, timestamps, and EXIF tags from JPG and PNG images locally inside your browser before publishing.',
    keywords: 'exif stripper, remove exif metadata, strip gps from photo',
    applicationCategory: 'SecurityApplication',
  },
  'image-vectorizer': {
    title: 'Free Image Vectorizer – Convert PNG/JPG to SVG',
    description:
      'Trace PNG and JPEG logos or illustrations into crisp, scalable SVG paths directly in your browser without proprietary desktop design software.',
    keywords: 'image vectorizer, png to svg, jpg to svg, raster to vector',
    applicationCategory: 'MultimediaApplication',
  },
  'code-snapshot': {
    title: 'Free Code Snapshot Maker – Syntax Code Images',
    description:
      'Turn source code snippets into polished, syntax-highlighted PNG screenshots with custom dark themes, padding, and window controls completely offline.',
    keywords: 'code snapshot, code screenshot generator, syntax highlighted code image',
    applicationCategory: 'DesignApplication',
  },
  'private-sketchpad': {
    title: 'Free Private Sketchpad & Diagram Canvas | Apex',
    description:
      'Draw wireframes, architecture diagrams, and quick notes on an encrypted-feeling offline canvas that saves only locally inside your browser storage.',
    keywords: 'online sketchpad, local whiteboard, wireframe drawing canvas',
    applicationCategory: 'DesignApplication',
  },
  'case-converter': {
    title: 'Free Case Converter – Upper, Lower & CamelCase',
    description:
      'Transform text instantly between UPPERCASE, lowercase, Title Case, Sentence case, camelCase, snake_case, and kebab-case right in your browser.',
    keywords: 'case converter, title case converter, camelcase converter, snake case',
    applicationCategory: 'UtilitiesApplication',
  },
  'lorem-generator': {
    title: 'Free Lorem Ipsum Placeholder Text Generator | Apex',
    description:
      'Generate clean placeholder paragraphs, sentences, bullet lists, or HTML markup in exact word counts offline for UI wireframes and typography mocks.',
    keywords: 'lorem ipsum generator, placeholder text, dummy text creator',
    applicationCategory: 'UtilitiesApplication',
  },
  'image-cropper': {
    title: 'Free Image Cropper – Aspect Ratios & Resizing',
    description:
      'Crop photos to locked 16:9, 4:3, 9:16, or 1:1 aspect ratios, adjust pixel dimensions, and export clean JPG, PNG, or WebP images locally in browser.',
    keywords: 'image cropper, crop jpg online, aspect ratio cropper, resize image',
    applicationCategory: 'MultimediaApplication',
  },
  'date-calculator': {
    title: 'Free Date Calculator – Duration & Business Days',
    description:
      'Calculate exact days, weeks, and working business days between two calendar dates or add and subtract custom intervals locally in your browser.',
    keywords: 'date calculator, days between dates, business days calculator',
    applicationCategory: 'UtilitiesApplication',
  },
  'content-planner': {
    title: 'Free Content Planner & Search Outline Tool | Apex',
    description:
      'Structure search-focused article outlines, align H2/H3 heading hierarchy with user search intent, and organize editorial publication schedules faster.',
    keywords: 'content planner, seo outline generator, editorial calendar tool',
    applicationCategory: 'BusinessApplication',
  },
  'content-gap': {
    title: 'Free SEO Content-Gap & Topic Analyzer | Apex',
    description:
      'Compare draft articles against search intent requirements to uncover missing subtopics, FAQs, and semantic entity gaps before publishing online.',
    keywords: 'content gap analyzer, seo topic gap finder, content audit tool',
    applicationCategory: 'BusinessApplication',
  },
  'keyword-cluster': {
    title: 'Free Keyword Cluster & Search Intent Tool | Apex',
    description:
      'Group unorganized search phrases into structured topical hubs, classify buyer intent, and avoid keyword cannibalization across your site architecture.',
    keywords: 'keyword cluster tool, semantic keyword grouping, seo topic clusters',
    applicationCategory: 'BusinessApplication',
  },
  'css-generator': {
    title: 'Free CSS Glassmorphism & Box Shadow Generator',
    description:
      'Tune backdrop blur, frosted opacity, border highlights, and layered CSS box-shadows with live visual previews and instant CSS or Tailwind copy.',
    keywords: 'css glassmorphism generator, css box shadow generator, tailwind shadow',
    applicationCategory: 'DesignApplication',
  },
  'passport-photo': {
    title: 'Free Passport & ID Photo Cropper Tool | Apex',
    description:
      'Crop and format standard 2x2 inch US or international biometric passport photos onto printable 4x6 sheets locally with zero image server uploads.',
    keywords: 'passport photo maker, 2x2 photo cropper, printable id photo tool',
    applicationCategory: 'MultimediaApplication',
  },
  'pdf-form-filler': {
    title: 'Free PDF Form Filler – Edit & Type on PDFs',
    description:
      'Open interactive or flat PDF documents, type text onto form lines, check boxes, and save filled copies locally inside your browser without uploads.',
    keywords: 'pdf form filler, fill out pdf online, edit pdf fields locally',
    applicationCategory: 'BusinessApplication',
  },
  'pdf-signer': {
    title: 'Free PDF E-Signer – Draw & Place Signatures',
    description:
      'Draw crisp handwritten signatures or type initials and stamp them onto PDF agreements directly in your browser with full document confidentiality.',
    keywords: 'pdf signer, sign pdf online free, electronic signature pdf browser',
    applicationCategory: 'BusinessApplication',
  },
  'cron-builder': {
    title: 'Free Cron Expression Builder & Schedule Tester',
    description:
      'Build 5-field Unix crontab schedules visually, read plain-English translations, and verify the next upcoming execution timestamps in your browser.',
    keywords: 'cron expression builder, crontab generator, cron schedule tester',
    applicationCategory: 'DeveloperApplication',
  },
  'jwt-decoder': {
    title: 'Free JWT Decoder – Inspect Headers & Claims Local',
    description:
      'Decode JSON Web Token headers, inspect exp/iat expiration timestamps, and debug payload claims completely client-side so auth tokens never leak.',
    keywords: 'jwt decoder, decode json web token, inspect jwt payload locally',
    applicationCategory: 'DeveloperApplication',
  },
  'favicon-generator': {
    title: 'Free Favicon & Web App Manifest Generator | Apex',
    description:
      'Generate crisp 16x16, 32x32, Apple Touch 180x180, and PWA 512x512 icons plus site.webmanifest files from SVG, text, or images in your browser.',
    keywords: 'favicon generator, site.webmanifest creator, apple touch icon maker',
    applicationCategory: 'DesignApplication',
  },
  'video-recorder': {
    title: 'Free Online Screen & Webcam Recorder | Apex',
    description:
      'Record your desktop screen, browser tab, or camera with microphone audio and export clean WebM or looping GIF captures locally with zero watermarks.',
    keywords: 'screen recorder online, browser video capturer, record screen to gif',
    applicationCategory: 'MultimediaApplication',
  },
  'microphone-tester': {
    title: 'Free Online Microphone Test – Live Decibel Check',
    description:
      'Test your microphone input gain, background noise floor, sample rate, and loopback playback cleanly in your browser before calls or recordings.',
    keywords: 'microphone tester, test mic online, live mic decibel check',
    applicationCategory: 'MultimediaApplication',
  },
  'webcam-check': {
    title: 'Free Webcam Test Online – Resolution & FPS Check',
    description:
      'Verify your webcam video feed, resolution, aspect ratio, framing, and lighting locally in your browser without recording or uploading video.',
    keywords: 'webcam test, check camera online, webcam resolution test',
    applicationCategory: 'MultimediaApplication',
  },
  'speaker-tester': {
    title: 'Free Speaker & Stereo Headphone Tester | Apex',
    description:
      'Verify left and right stereo audio channels, headphone balance, and clean audible frequency sweeps completely locally inside your browser tab.',
    keywords: 'speaker test, left right audio test, headphone frequency sweep',
    applicationCategory: 'MultimediaApplication',
  },
  'bento-grid': {
    title: 'Free CSS Bento Grid Layout Composer | Apex',
    description:
      'Design responsive Bento Grid layouts visually by adjusting row spans, column tracks, rounded borders, and export clean CSS Grid or Tailwind markup.',
    keywords: 'bento grid generator, css grid composer, tailwind bento layout',
    applicationCategory: 'DesignApplication',
  },
  'tailwind-grid': {
    title: 'Free Tailwind CSS Grid Layout Builder | Apex',
    description:
      'Configure responsive CSS Grid columns, rows, gap spacing, and spanning cards visually and export copy-ready Tailwind utility classes locally.',
    keywords: 'tailwind grid builder, css grid visualizer, tailwind layout generator',
    applicationCategory: 'DesignApplication',
  },
  'clip-path': {
    title: 'Free CSS Clip-Path Polygon Generator | Apex',
    description:
      'Drag polygon vertices on a live canvas to sculpt custom triangles, chevrons, and masked shapes, then copy exact CSS clip-path rules instantaneously.',
    keywords: 'css clip-path generator, polygon clip path editor, css shape maker',
    applicationCategory: 'DesignApplication',
  },
  'json-node-map': {
    title: 'Free JSON Node Map & Visual Tree Explorer | Apex',
    description:
      'Inspect deeply nested JSON payloads as an interactive node graph inside your browser to trace object keys, arrays, and API structures cleanly.',
    keywords: 'json visualizer, json node map, interactive json graph explorer',
    applicationCategory: 'DeveloperApplication',
  },
  'bezier-spline': {
    title: 'Free Cubic Bézier & SVG Curve Playground | Apex',
    description:
      'Manipulate cubic and quadratic Bézier control handles interactively to craft smooth SVG paths and CSS animation timing curves in your browser.',
    keywords: 'bezier curve editor, css cubic bezier generator, svg path playground',
    applicationCategory: 'DesignApplication',
  },
  'redirect-auditor': {
    title: 'Free HTTP Redirect Chain & Header Auditor | Apex',
    description:
      'Trace 301/302 redirect hops, spot broken loops, and verify canonical targets alongside HSTS, CSP, and cache response headers from your browser.',
    keywords: 'redirect checker, 301 redirect chain auditor, http response headers',
    applicationCategory: 'DeveloperApplication',
  },
  'sql-formatter': {
    title: 'Free SQL Formatter & Query Beautifier | Apex',
    description:
      'Format messy PostgreSQL, MySQL, SQLite, and T-SQL queries with clean indentation, uppercase keywords, and minification locally in your browser.',
    keywords: 'sql formatter, format postgresql query, mysql beautifier, minify sql',
    applicationCategory: 'DeveloperApplication',
  },
  'subnet-cidr': {
    title: 'Free IPv4 Subnet & CIDR Block Calculator | Apex',
    description:
      'Calculate IPv4 network addresses, broadcast IPs, wildcard masks, usable host counts, and non-overlapping VPC subnet splits visually in your browser.',
    keywords: 'subnet calculator, cidr calculator, ipv4 wildcard mask, vpc planner',
    applicationCategory: 'UtilitiesApplication',
  },
  'social-hooks': {
    title: 'Free Social Media Hook & Opener Generator | Apex',
    description:
      'Draft scroll-stopping opening lines for short-form video scripts, LinkedIn posts, and threads tailored to specific audience problems in seconds.',
    keywords: 'social media hook generator, video hook writer, thread opener tool',
    applicationCategory: 'BusinessApplication',
  },
  'code-explainer': {
    title: 'Free Code Explainer & Language Translator | Apex',
    description:
      'Break down unfamiliar functions line by line, inspect time and space complexity, and port snippets cleanly across TypeScript, Python, Go, or Rust.',
    keywords: 'code explainer, translate code languages, time complexity helper',
    applicationCategory: 'DeveloperApplication',
  },
  'alt-text-generator': {
    title: 'Free Image Alt-Text Generator – WCAG & SEO | Apex',
    description:
      'Create clear, descriptive WCAG 2.2 accessibility alt text for product photos, diagrams, and editorial imagery to strengthen screen-reader support.',
    keywords: 'alt text generator, wcag image alt text, seo image description',
    applicationCategory: 'BusinessApplication',
  },
  'url-slugifier': {
    title: 'Free SEO URL Slugifier & Permalink Cleaner',
    description:
      'Convert messy article headlines into concise, lowercase, stop-word-free URL slugs and clean canonical permalinks directly inside your browser.',
    keywords: 'url slug generator, permalink cleaner, seo friendly slug tool',
    applicationCategory: 'DeveloperApplication',
  },
  'rest-playpen': {
    title: 'Free Browser REST API Client & Payload Tester',
    description:
      'Send GET, POST, PUT, and DELETE HTTP requests, customize headers and JSON request bodies, and inspect response latency right inside your browser.',
    keywords: 'rest api tester, browser http client, test json api endpoint',
    applicationCategory: 'DeveloperApplication',
  },
  'markdown-compiler': {
    title: 'Free Live Markdown & LaTeX Editor | Apex',
    description:
      'Write GitHub-Flavored Markdown tables, code fences, and KaTeX/LaTeX math formulas in a live split-pane browser editor with clean HTML export.',
    keywords: 'markdown editor online, latex math compiler, gfm live preview',
    applicationCategory: 'DeveloperApplication',
  },
  'visual-pdf-organizer': {
    title: 'Free Visual PDF Page Organizer – Reorder & Rotate',
    description:
      'Preview PDF page thumbnails in a clean grid to drag-reorder pages, rotate upside-down scans, or delete extra sheets locally in browser memory.',
    keywords: 'organize pdf pages, reorder pdf thumbnails, rotate pdf online',
    applicationCategory: 'BusinessApplication',
  },
  'pdf-unlocker': {
    title: 'Free PDF Password Remover & Decryptor | Apex',
    description:
      'Remove owner print or password restrictions from authorized PDF files locally in your browser without uploading sensitive records to third parties.',
    keywords: 'unlock pdf online, remove pdf password locally, decrypt pdf browser',
    applicationCategory: 'SecurityApplication',
  },
  'pdf-redactor': {
    title: 'Free PDF PII Redactor – Black Out Sensitive Data',
    description:
      'Detect and permanently burn out Social Security numbers, emails, phone numbers, and card digits inside PDFs locally with zero server uploads.',
    keywords: 'pdf redactor, redact sensitive data pdf, blackout pii in pdf',
    applicationCategory: 'SecurityApplication',
  },
  'freelance-rate-estimator': {
    title: 'Free Freelance Hourly Rate & Tax Estimator | Apex',
    description:
      'Calculate realistic freelance hourly rates, day rates, and monthly retainers accounting for non-billable time, overhead, and self-employment taxes.',
    keywords: 'freelance rate calculator, consultant hourly rate, tax estimator',
    applicationCategory: 'BusinessApplication',
  },
  'mortgage-refinance-visualizer': {
    title: 'Free Mortgage Refinance & Amortization Calculator',
    description:
      'Compare current versus refinanced mortgage rates, inspect break-even closing timelines, and visualize full principal vs interest amortization curves.',
    keywords: 'mortgage refinance calculator, amortization schedule, break even months',
    applicationCategory: 'BusinessApplication',
  },
  'svg-pattern-architect': {
    title: 'Free SVG Wave, Mesh & Pattern Generator | Apex',
    description:
      'Design seamless SVG backgrounds, layered hero waves, dot matrices, and mesh gradients with live color controls and clean SVG or CSS code export.',
    keywords: 'svg wave generator, svg background pattern, mesh gradient svg',
    applicationCategory: 'DesignApplication',
  },
  'schema-rich-snippet-builder': {
    title: 'Free Schema.org JSON-LD Rich Snippet Builder',
    description:
      'Build valid JSON-LD structured data for Article, FAQPage, Product, HowTo, and LocalBusiness with live SERP previews and property validation.',
    keywords: 'schema markup generator, json-ld builder, google rich snippet tool',
    applicationCategory: 'DeveloperApplication',
  },
  'internet-speed-test': {
    title: 'Free Internet Speed Test – Mbps, Ping & Jitter',
    description:
      'Measure real-time download Mbps, upload throughput, idle ping latency, loaded bufferbloat, and jitter against global edge servers in your browser.',
    keywords:
      'internet speed test, bandwidth speed test, ping and jitter test, cloudflare speed test',
    applicationCategory: 'UtilitiesApplication',
  },
  'network-tools': {
    title: 'Free Network Tools – Speed, Ping, IP & DNS Suite',
    description:
      'Run internet speed benchmarks, HTTPS latency ping checks, DNS-over-HTTPS record lookups, and IP geolocation diagnostics in one browser workspace.',
    keywords:
      'network tools, online ping test, dns lookup, what is my ip, ip geolocation lookup',
    applicationCategory: 'UtilitiesApplication',
  },
  'ping-test': {
    title: 'Free Online Ping Test – Edge Latency & Jitter',
    description:
      'Measure live HTTPS round-trip latency, min/average/max ping spikes, packet jitter, and connection stability directly from your browser window.',
    keywords: 'online ping test, check latency and jitter, edge ping monitor',
    applicationCategory: 'UtilitiesApplication',
  },
  'what-is-my-ip': {
    title: 'What Is My IP Address? – Public IPv4 & IPv6 Check',
    description:
      'Instantly view your public IPv4 or IPv6 address, Internet Service Provider, ASN number, approximate city location, and browser network details.',
    keywords: 'what is my ip, check ipv4 ipv6 address, public ip asn lookup',
    applicationCategory: 'UtilitiesApplication',
  },
  'dns-test': {
    title: 'Free DNS Lookup & Resolver Speed Benchmark | Apex',
    description:
      'Query live A, AAAA, MX, TXT, NS, and SOA DNS records and compare DNS-over-HTTPS resolver lookup speeds across Cloudflare and Google endpoints.',
    keywords: 'dns lookup tool, dns speed benchmark, check mx txt records',
    applicationCategory: 'UtilitiesApplication',
  },
  'ip-location': {
    title: 'Free IP Location Lookup – Trace IP & ASN Details',
    description:
      'Look up any public IPv4 address or hostname to inspect its country, city, ISP organization, ASN routing details, and approximate map coordinates.',
    keywords: 'ip location lookup, trace ip address, ip geolocation asn finder',
    applicationCategory: 'UtilitiesApplication',
  },
  'whatsapp-link-generator': {
    title: 'WhatsApp Direct Link & Message Generator | Apex Utility Labs',
    description:
      'Generate free official wa.me WhatsApp direct chat links and custom pre-filled message QR codes directly in your browser. No login or number storage required.',
    keywords: 'whatsapp link generator, wa.me link creator, whatsapp qr code generator, click to chat link',
    applicationCategory: 'UtilitiesApplication',
  },
  'tools/crypto-payment-qr': {
    title: 'Crypto Payment URI & QR Code Generator | Apex Utility Labs',
    description:
      'Generate free BIP-21 Bitcoin and EIP-681 Ethereum payment URIs and downloadable QR codes locally in your browser. No wallet connection or key storage required.',
    keywords: 'crypto payment uri generator, bip-21 bitcoin qr code, eip-681 ethereum payment uri, offline crypto qr code',
    applicationCategory: 'UtilitiesApplication',
  },
  'tools/stock-metadata-studio': {
    title: 'Stock Metadata Studio & CSV Exporter | Apex Utility Labs',
    description:
      'Free browser-based stock metadata editor and batch CSV/XMP exporter for Adobe Stock, Shutterstock, and Vecteezy. 100% local, no login or uploads required.',
    keywords: 'stock metadata editor, adobe stock csv exporter, shutterstock csv generator, vecteezy csv export, xmp sidecar zip',
    applicationCategory: 'MultimediaApplication',
  },
  'about-us': {
    title: 'About Apex Utility Labs – Tools & Publisher Info',
    description:
      'Learn why Apex Utility Labs was built, how our client-side tools protect document privacy locally, and who maintains the platform and guides.',
    keywords:
      'about apex utility labs, browser utilities publisher, editorial standards, contact support',
  },
  contact: {
    title: 'Contact Apex Utility Labs – Support & Privacy',
    description:
      'Contact Apex Utility Labs maintainer Youssef Adraouen for bug reports, technical feedback, GDPR/CCPA privacy requests, or publisher inquiries.',
    keywords:
      'contact apex utility labs, technical support, bug report, privacy requests',
  },
  'privacy-policy': {
    title: 'Privacy Policy & Consent Mode v2 | Apex Utility',
    description:
      'Read how Apex Utility Labs handles local browser files, Google AdSense, Consent Mode v2 preferences, GDPR/CCPA rights, and diagnostic network checks.',
    keywords:
      'privacy policy, google consent mode v2, gdpr, ccpa, local file processing privacy',
  },
  'terms-of-service': {
    title: 'Terms of Service & Usage Rules | Apex Utility Labs',
    description:
      'Review acceptable use rules, AS-IS software disclaimers, advertising disclosures, and external endpoint limits for Apex Utility Labs web utilities.',
    keywords: 'terms of service, acceptable use, software disclaimer, apex utility labs',
  },
  'cookie-policy': {
    title: 'Cookie Policy & Consent Mode v2 | Apex Utility',
    description:
      'Understand strictly necessary browser storage, analytics signals, Google AdSense cookie controls, and how to manage Consent Mode v2 settings anytime.',
    keywords: 'cookie policy, consent mode v2, localstorage preferences, adsense cookies',
  },
  'affiliate-disclosure': {
    title: 'Affiliate Disclosure & Editorial Standards | Apex',
    description:
      'Review our FTC-compliant disclosure explaining tool objectivity, transparent outbound link labeling, and editorial review standards on Apex Utility.',
    keywords: 'affiliate disclosure, ftc compliance, editorial independence',
  },
  guides: {
    title: 'Technical Guides, Tutorials & Playbooks | Apex',
    description:
      'Read practical step-by-step guides and workflow playbooks on XML sitemaps, canonical hygiene, PDF compression, WebP optimization, and DNS latency.',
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
    const guideSeo = GUIDE_SEO_OVERRIDES[matchedArticle.id];
    const title = guideSeo?.title || `${matchedArticle.title.slice(0, 52).trim()} | Apex`;
    const description = guideSeo?.description || clampDescription(
      matchedArticle.summary || matchedArticle.content[0] || '',
      'Read step-by-step configuration examples and troubleshooting tips on Apex Utility Labs.'
    );
    const keywords = `${matchedArticle.id.replace(/-/g, ' ')}, ${matchedArticle.category.toLowerCase()}, technical guide, apex utility labs`;
    const publishIso = parseToISODate(matchedArticle.publishDate);
    const modifiedIso =
      Date.parse(publishIso) > Date.parse('2026-12-16T00:00:00.000Z')
        ? publishIso
        : '2026-12-16T00:00:00.000Z';

    const articleSchema = {
      '@type': 'Article',
      headline: matchedArticle.title,
      description,
      image: `${PRIMARY_CANONICAL_ORIGIN}/favicon.svg`,
      datePublished: publishIso,
      dateModified: modifiedIso,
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
        if (trimmed.startsWith('#### ')) {
          return `<h3 style="font-size:1.1rem;font-weight:700;color:#ffffff;margin-top:20px;margin-bottom:8px;">${renderInlineMarkdownHtml(trimmed.slice(5))}</h3>`;
        }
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
        if (trimmed.startsWith('|') && trimmed.includes('\n|')) {
          const rows = trimmed
            .split('\n')
            .map((r) => r.trim())
            .filter(Boolean);
          if (rows.length >= 2) {
            const parseCells = (row: string) =>
              row
                .replace(/^\||\|$/g, '')
                .split('|')
                .map((cell) => cell.trim());
            const headerCells = parseCells(rows[0]);
            const isDivider = (row: string) => /^[\|\s:\-]+$/.test(row);
            const bodyRows = rows.slice(isDivider(rows[1]) ? 2 : 1);
            const theadHtml = `<thead><tr>${headerCells
              .map(
                (cell) =>
                  `<th style="text-align:left;padding:10px 12px;border:1px solid #27272a;background:#18181b;color:#ffffff;font-size:0.9rem;">${renderInlineMarkdownHtml(cell)}</th>`
              )
              .join('')}</tr></thead>`;
            const tbodyHtml = `<tbody>${bodyRows
              .map(
                (row) =>
                  `<tr>${parseCells(row)
                    .map(
                      (cell) =>
                        `<td style="padding:10px 12px;border:1px solid #27272a;color:#d4d4d8;font-size:0.9rem;vertical-align:top;">${renderInlineMarkdownHtml(cell)}</td>`
                    )
                    .join('')}</tr>`
              )
              .join('')}</tbody>`;
            return `<div style="overflow-x:auto;margin:18px 0;"><table style="width:100%;border-collapse:collapse;background:#0f0f12;">${theadHtml}${tbodyHtml}</table></div>`;
          }
        }
        if (trimmed.startsWith('- ') && trimmed.includes('\n- ')) {
          const items = trimmed
            .split('\n')
            .map((line) => line.trim())
            .filter((line) => line.startsWith('- '))
            .map((line) => `<li style="margin-bottom:8px;color:#d4d4d8;">${renderInlineMarkdownHtml(line.slice(2))}</li>`)
            .join('');
          return `<ul style="padding-left:22px;margin:12px 0 18px;list-style:disc;">${items}</ul>`;
        }
        if (/^\d+\.\s/.test(trimmed) && /\n\d+\.\s/.test(trimmed)) {
          const items = trimmed
            .split('\n')
            .map((line) => line.trim())
            .filter((line) => /^\d+\.\s/.test(line))
            .map((line) => `<li style="margin-bottom:8px;color:#e4e4e7;">${renderInlineMarkdownHtml(line.replace(/^\d+\.\s*/, ''))}</li>`)
            .join('');
          return `<ol style="padding-left:22px;margin:12px 0 18px;list-style:decimal;">${items}</ol>`;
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

  const relatedGuide =
    cleanSlug === 'tools/crypto-payment-qr' || cleanSlug === 'tools/stock-metadata-studio'
      ? null
      : getRelatedGuideForTool(cleanSlug as ActiveTab);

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

      ${
        relatedGuide
          ? `<section style="margin-top:28px;padding:18px;background:#18181b;border:1px solid #27272a;border-radius:10px;margin-bottom:24px;">
        <h2 style="font-size:1.15rem;font-weight:700;color:#ffffff;margin-bottom:6px;">Related Guide</h2>
        <p style="color:#d4d4d8;font-size:0.95rem;margin-bottom:10px;">${escapeHtml(relatedGuide.summary)}</p>
        <a href="/${escapeHtml(relatedGuide.id)}" style="color:#38bdf8;text-decoration:underline;font-weight:600;">Related Guide: ${escapeHtml(relatedGuide.title)} &rarr;</a>
      </section>`
          : ''
      }

      <section style="margin-top:24px;padding-top:20px;border-top:1px solid #27272a;">
        <h2 style="font-size:1.15rem;font-weight:700;color:#ffffff;margin-bottom:10px;">Related Browser Utilities</h2>
        <div style="display:flex;flex-wrap:wrap;gap:16px;">${relatedHtml}</div>
      </section>
    </article>
  `);
}
