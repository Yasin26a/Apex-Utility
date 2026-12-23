import React from 'react';
import { BookOpen, ShieldCheck, Globe, CheckCircle2, Info } from 'lucide-react';
import { ActiveTab } from '../types';
import { SEO_H1_MAPPING } from '../seo-mapping';

interface ContextualSEOSectionProps {
  activeTab: ActiveTab;
}

interface ToolCategoryMeta {
  categoryName: string;
  badgeColor: string;
  techStack: string[];
  processingModel: string;
  practicalTips: string[];
}

const CATEGORY_META_MAPPING: Record<string, ToolCategoryMeta> = {
  pdf: {
    categoryName: 'Client-Side PDF Processing',
    badgeColor: 'bg-red-500/10 text-red-400 border-red-500/20',
    techStack: ['pdfjs-dist', 'pdf-lib', 'WebAssembly', 'Browser FileReader'],
    processingModel: 'Files open and transform inside browser memory without uploading documents to external storage.',
    practicalTips: [
      'Keep an unmodified backup of contracts or filings before compressing, unlocking, or flattening pages.',
      'For sensitive redactions, verify flattened output text cannot be highlighted or copied in your PDF viewer.'
    ]
  },
  image: {
    categoryName: 'Browser Image & SVG Processing',
    badgeColor: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    techStack: ['HTML5 Canvas', 'WebP Encoder', 'SVG DOM Serializer', 'FileReader API'],
    processingModel: 'Image resizing, cropping, EXIF stripping, and SVG conversion run locally via Canvas APIs.',
    practicalTips: [
      'Use quality values between 78% and 88% when converting photos to WebP for strong visual fidelity and smaller payloads.',
      'Export SVG assets when scaling logos or geometric dividers across responsive breakpoints.'
    ]
  },
  dev: {
    categoryName: 'Developer Formatting & Security Utilities',
    badgeColor: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
    techStack: ['JSON Parser', 'Web Crypto API', 'RegExp Engine', 'Client-Side State'],
    processingModel: 'Formatting, diffing, hashing, and JWT decoding execute in browser memory; REST Playpen sends requests only to endpoints you explicitly test.',
    practicalTips: [
      'Never commit or paste production API secrets into third-party websites; verify JSON and JWT payloads locally first.',
      'Test regular expressions against both valid edge cases and long malformed strings to catch slow backtracking.'
    ]
  },
  seo: {
    categoryName: 'Technical SEO & Markup Diagnostics',
    badgeColor: 'bg-teal-500/10 text-teal-400 border-teal-500/20',
    techStack: ['XML Serializer', 'JSON-LD Schema', 'DOM Meta Parser', 'Readability Metrics'],
    processingModel: 'Markup builders and text auditors run locally; Redirect Auditor checks HTTP headers only for URLs you enter.',
    practicalTips: [
      'Keep `<link rel="canonical">`, `robots.txt`, and `sitemap.xml` URLs aligned with identical protocol and trailing-slash rules.',
      'Validate generated JSON-LD snippets in Google Rich Results Test before deploying template updates.'
    ]
  },
  ai: {
    categoryName: 'AI-Assisted Writing & Transcription',
    badgeColor: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
    techStack: ['Gemini API Proxy', 'Structured Prompt Templates', 'Web Speech / Audio Buffer'],
    processingModel: 'When you trigger generation or transcription, your prompt or audio clip is sent solely to process that request and is not published.',
    practicalTips: [
      'Review and fact-check generated copy, code explanations, and transcripts before publishing.',
      'Provide clear audience, tone, and factual context rather than single-word prompts for more accurate drafts.'
    ]
  },
  media: {
    categoryName: 'Browser Audio, Video & Hardware Checks',
    badgeColor: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    techStack: ['Web Audio API', 'MediaRecorder API', 'HTML5 Canvas', 'WebRTC MediaDevices'],
    processingModel: 'Webcam, microphone, speaker, screen recording, and video clipping operate locally inside your browser permissions.',
    practicalTips: [
      'For vertical 9:16 social clips, keep captions clear of the top and bottom 15% safe zones.',
      'Close unused browser tabs if recording 1080p video to prevent dropped frames on lower-memory devices.'
    ]
  },
  calc: {
    categoryName: 'Planning & Financial Calculators',
    badgeColor: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    techStack: ['Amortization Math', 'Calendar Arithmetic', 'WCAG Contrast Math', 'SVG Charts'],
    processingModel: 'Calculations run locally in your browser without storing financial inputs or scenarios on remote servers.',
    practicalTips: [
      'Treat tax, mortgage, and freelance rate outputs as planning estimates and confirm final figures with a licensed professional.',
      'Export amortization CSVs to compare 15-year vs. 30-year payoff break-even points side by side.'
    ]
  },
  network: {
    categoryName: 'Network & DNS Diagnostics',
    badgeColor: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    techStack: ['Performance Timing API', 'Cloudflare Edge Endpoints', 'DNS-over-HTTPS (DoH)'],
    processingModel: 'Diagnostic tests communicate directly between your browser and public Cloudflare/DoH/IP lookup endpoints to measure latency, DNS records, and approximate geolocation.',
    practicalTips: [
      'Run bandwidth and ping checks over wired Ethernet with background cloud backups paused for consistent baseline results.',
      'Remember IP geolocation maps ISP routing hubs rather than an exact street address.'
    ]
  }
};

// Map each ActiveTab to one of the category keys
const TAB_TO_CATEGORY_MAP: Record<ActiveTab, string> = {
  dashboard: 'calc',
  'compress-pdf': 'pdf',
  'webp-converter': 'image',
  'json-beautifier': 'dev',
  'sitemap-generator': 'seo',
  'image-to-pdf': 'pdf',
  'join-pdf': 'pdf',
  'pdf-redactor': 'pdf',
  'freelance-rate-estimator': 'calc',
  'mortgage-refinance-visualizer': 'calc',
  'svg-pattern-architect': 'image',
  'schema-rich-snippet-builder': 'seo',
  'whop-video-clipping-tool': 'media',
  'internet-speed-test': 'network',
  'ai-writer': 'ai',
  'password-generator': 'dev',
  'qr-generator': 'image',
  'svg-rasterizer': 'image',
  'json-diff': 'dev',
  'secure-hash': 'dev',
  'color-palette': 'calc',
  'seo-optimizer': 'seo',
  'base64-converter': 'dev',
  'regex-tester': 'dev',
  'csv-json-converter': 'dev',
  'image-compressor': 'image',
  'rich-text-stats': 'dev',
  'audio-trimmer': 'media',
  'ai-transcriber': 'ai',
  'pdf-analyst': 'pdf',
  'exif-stripper': 'image',
  'image-vectorizer': 'image',
  'code-snapshot': 'image',
  'private-sketchpad': 'image',
  'case-converter': 'dev',
  'lorem-generator': 'dev',
  'image-cropper': 'image',
  'date-calculator': 'calc',
  'privacy-policy': 'dev',
  'terms-of-service': 'dev',
  'cookie-policy': 'dev',
  'affiliate-disclosure': 'dev',
  'about-us': 'dev',
  'contact': 'dev',
  guides: 'seo',
  'content-planner': 'seo',
  'content-gap': 'seo',
  'keyword-cluster': 'seo',
  'css-generator': 'image',
  'passport-photo': 'image',
  'pdf-form-filler': 'pdf',
  'pdf-signer': 'pdf',
  'cron-builder': 'dev',
  'jwt-decoder': 'dev',
  'favicon-generator': 'image',
  'video-recorder': 'media',
  'microphone-tester': 'media',
  'webcam-check': 'media',
  'speaker-tester': 'media',
  'bento-grid': 'image',
  'tailwind-grid': 'image',
  'clip-path': 'image',
  'json-node-map': 'dev',
  'bezier-spline': 'image',
  'redirect-auditor': 'seo',
  'sql-formatter': 'dev',
  'subnet-cidr': 'dev',
  'whatsapp-link-generator': 'dev',
  'tools/crypto-payment-qr': 'dev',
  'tools/stock-metadata-studio': 'image',
  'social-hooks': 'ai',
  'code-explainer': 'ai',
  'alt-text-generator': 'ai',
  'url-slugifier': 'seo',
  'meta-tag-auditor': 'seo',
  'rest-playpen': 'dev',
  'markdown-compiler': 'dev',
  'visual-pdf-organizer': 'pdf',
  'pdf-unlocker': 'pdf',
  'network-tools': 'network',
  'ping-test': 'network',
  'what-is-my-ip': 'network',
  'dns-test': 'network',
  'ip-location': 'network',
  'not-found': 'calc'
};

export const ContextualSEOSection: React.FC<ContextualSEOSectionProps> = ({ activeTab }) => {
  if (activeTab === 'not-found') return null;

  const toolTitle = SEO_H1_MAPPING[activeTab] || 'Browser Utility Reference';
  const categoryKey = TAB_TO_CATEGORY_MAP[activeTab] || 'calc';
  const meta = CATEGORY_META_MAPPING[categoryKey];

  if (!meta) return null;

  const isNetworkOrAi = categoryKey === 'network' || categoryKey === 'ai';

  return (
    <section
      id={`seo-manual-${activeTab}`}
      className="mt-12 pt-10 border-t border-zinc-900 w-full max-w-4xl mx-auto space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1.5">
          <span className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider border ${meta.badgeColor}`}>
            {meta.categoryName}
          </span>
          <h2 className="text-lg md:text-xl font-bold text-white tracking-tight">
            Execution &amp; Privacy Notes: <span className="text-zinc-400 font-normal">{toolTitle}</span>
          </h2>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-zinc-400 font-mono shrink-0">
          {isNetworkOrAi ? (
            <Globe className="w-4 h-4 text-cyan-400" />
          ) : (
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
          )}
          <span>{isNetworkOrAi ? 'On-Demand API / Edge Lookup' : 'Local Browser Execution'}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        <div className="md:col-span-7 bg-[#050508]/70 border border-zinc-900 rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2 text-xs font-bold text-zinc-200 uppercase tracking-wider font-mono">
            <Info className="w-3.5 h-3.5 text-brand" />
            <span>How Data Is Handled</span>
          </div>
          <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed font-sans">
            {meta.processingModel}
          </p>
          <div className="space-y-2 pt-2 border-t border-zinc-900">
            <p className="text-[11px] font-mono uppercase tracking-wider text-zinc-400 font-bold">
              Practical Best Practices
            </p>
            {meta.practicalTips.map((tip, idx) => (
              <div key={idx} className="flex items-start gap-2 text-xs text-zinc-400 leading-relaxed">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                <span>{tip}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="md:col-span-5 bg-[#050508]/70 border border-zinc-900 rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2 text-xs font-bold text-zinc-200 uppercase tracking-wider font-mono">
            <BookOpen className="w-3.5 h-3.5 text-brand" />
            <span>Core Browser &amp; Web APIs</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {meta.techStack.map((tech, i) => (
              <span key={i} className="bg-zinc-900/80 text-zinc-300 text-[11px] font-mono px-2.5 py-1 rounded border border-zinc-800">
                {tech}
              </span>
            ))}
          </div>
          <p className="text-xs text-zinc-500 leading-relaxed pt-2 border-t border-zinc-900">
            No sign-up is required. For legal terms or consent preferences, visit Privacy Policy or Cookie Settings in the site footer.
          </p>
        </div>
      </div>
    </section>
  );
};
