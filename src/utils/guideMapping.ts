import { ActiveTab } from '../types';
import { AT_LEAST_20_ARTICLES, Article } from '../data/articles';

export const TOOL_TO_GUIDE_ID: Partial<Record<ActiveTab, string>> = {
  // 1. XML Sitemaps, Canonical Alignment & Search Console Verification
  'sitemap-generator': 'xml-sitemaps-2026',
  'seo-optimizer': 'xml-sitemaps-2026',
  'content-planner': 'xml-sitemaps-2026',
  'content-gap': 'xml-sitemaps-2026',
  'keyword-cluster': 'xml-sitemaps-2026',

  // 2. WebP Conversion, Compression & EXIF Stripping
  'webp-converter': 'webp-demystified',
  'image-compressor': 'webp-demystified',
  'exif-stripper': 'webp-demystified',
  'svg-rasterizer': 'webp-demystified',
  'image-vectorizer': 'webp-demystified',
  'image-cropper': 'webp-demystified',
  'passport-photo': 'webp-demystified',
  'favicon-generator': 'webp-demystified',
  'alt-text-generator': 'webp-demystified',
  'svg-pattern-architect': 'webp-demystified',
  'color-palette': 'webp-demystified',
  'css-generator': 'webp-demystified',
  'bento-grid': 'webp-demystified',
  'tailwind-grid': 'webp-demystified',
  'clip-path': 'webp-demystified',
  'bezier-spline': 'webp-demystified',
  'private-sketchpad': 'webp-demystified',
  'code-snapshot': 'webp-demystified',

  // 3. JSON Beautification, Validation & Structural Diff Workflows
  'json-beautifier': 'json-ast-diff',
  'json-diff': 'json-ast-diff',
  'csv-json-converter': 'json-ast-diff',
  'json-node-map': 'json-ast-diff',
  'markdown-compiler': 'json-ast-diff',
  'rich-text-stats': 'json-ast-diff',
  'case-converter': 'json-ast-diff',
  'lorem-generator': 'json-ast-diff',
  'ai-writer': 'json-ast-diff',
  'code-explainer': 'json-ast-diff',
  'date-calculator': 'json-ast-diff',

  // 4. DNS Propagation, DNSSEC & Latency Diagnostics
  'dns-test': 'dns-latency-diagnostics',
  'internet-speed-test': 'dns-latency-diagnostics',
  'ping-test': 'dns-latency-diagnostics',
  'network-tools': 'dns-latency-diagnostics',

  // 5. End-to-End Browser PDF Workflows: Compression, Merging, Unlocking & PII Redaction
  'compress-pdf': 'pdf-compression-redaction-workflow',
  'pdf-redactor': 'pdf-compression-redaction-workflow',
  'visual-pdf-organizer': 'pdf-compression-redaction-workflow',
  'join-pdf': 'pdf-compression-redaction-workflow',
  'pdf-unlocker': 'pdf-compression-redaction-workflow',
  'pdf-analyst': 'pdf-compression-redaction-workflow',
  'image-to-pdf': 'pdf-compression-redaction-workflow',
  'pdf-form-filler': 'pdf-compression-redaction-workflow',
  'pdf-signer': 'pdf-compression-redaction-workflow',
  'freelance-rate-estimator': 'pdf-compression-redaction-workflow',
  'mortgage-refinance-visualizer': 'pdf-compression-redaction-workflow',

  // 6. Web Crypto Password Entropy, Hashing & Local JWT Debugging
  'password-generator': 'cryptographic-hashing-passwords-jwt',
  'secure-hash': 'cryptographic-hashing-passwords-jwt',
  'jwt-decoder': 'cryptographic-hashing-passwords-jwt',
  'base64-converter': 'cryptographic-hashing-passwords-jwt',
  'qr-generator': 'cryptographic-hashing-passwords-jwt',
  'whatsapp-link-generator': 'guides/add-whatsapp-chat-link-qr-code',

  // 7. Structured Data JSON-LD, OpenGraph Meta & Redirect Chain Auditing
  'schema-rich-snippet-builder': 'schema-jsonld-meta-redirect-auditing',
  'meta-tag-auditor': 'schema-jsonld-meta-redirect-auditing',
  'redirect-auditor': 'schema-jsonld-meta-redirect-auditing',
  'url-slugifier': 'schema-jsonld-meta-redirect-auditing',

  // 8. Production Regexes, SQL Queries, Unix Cron Schedules & REST Payloads
  'regex-tester': 'regex-sql-cron-rest-workflows',
  'sql-formatter': 'regex-sql-cron-rest-workflows',
  'cron-builder': 'regex-sql-cron-rest-workflows',
  'rest-playpen': 'regex-sql-cron-rest-workflows',

  // 9. IPv4 CIDR Subnetting, Wildcard Masks & VPC Planning
  'subnet-cidr': 'ipv4-subnet-cidr-vpc-planning',
  'what-is-my-ip': 'ipv4-subnet-cidr-vpc-planning',
  'ip-location': 'ipv4-subnet-cidr-vpc-planning',

  // 10. Vertical 9:16 Video Clipping, Audio Trimming & SRT Captions
  'whop-video-clipping-tool': 'vertical-video-clipping-audio-captions',
  'audio-trimmer': 'vertical-video-clipping-audio-captions',
  'ai-transcriber': 'vertical-video-clipping-audio-captions',
  'video-recorder': 'vertical-video-clipping-audio-captions',
  'social-hooks': 'vertical-video-clipping-audio-captions',
  'microphone-tester': 'vertical-video-clipping-audio-captions',
  'webcam-check': 'vertical-video-clipping-audio-captions',
  'speaker-tester': 'vertical-video-clipping-audio-captions',
};

export function getRelatedGuideForTool(toolId: ActiveTab): Article {
  const mappedId = TOOL_TO_GUIDE_ID[toolId] || 'xml-sitemaps-2026';
  return (
    AT_LEAST_20_ARTICLES.find((art) => art.id === mappedId) ||
    AT_LEAST_20_ARTICLES[0]
  );
}
