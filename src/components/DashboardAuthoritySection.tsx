import React, { useState } from 'react';
import {
  ShieldCheck, Cpu, Zap, Lock, BookOpen,
  CheckCircle2, ArrowRight, Terminal, Globe,
  HelpCircle, ChevronDown, ChevronUp, Sparkles, Scale
} from 'lucide-react';
import { ActiveTab } from '../types';

interface DashboardAuthoritySectionProps {
  onTabChange?: (tab: ActiveTab) => void;
}

export default function DashboardAuthoritySection({ onTabChange }: DashboardAuthoritySectionProps) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const toggleFaq = (idx: number) => {
    setOpenFaq(prev => prev === idx ? null : idx);
  };

  const architecturalPillars = [
    {
      title: 'Browser-Memory File Execution',
      icon: Cpu,
      color: 'text-cyan-400',
      bgColor: 'bg-cyan-500/10 border-cyan-500/20',
      description: 'PDF compression, merging, redaction, image cropping, WebP conversion, and audio trimming run locally inside your browser using WebAssembly, Web Workers, and HTML5 Canvas APIs so your working files stay on your device.'
    },
    {
      title: 'Core Web Vitals & Asset Optimization',
      icon: Zap,
      color: 'text-amber-400',
      bgColor: 'bg-amber-500/10 border-amber-500/20',
      description: 'Convert oversized PNGs and JPEGs to WebP, strip camera EXIF bloat, minify JSON payloads, and keep PDF portfolios under strict 2 MB upload caps without losing crisp typography.'
    },
    {
      title: 'Clear Privacy & Network Boundaries',
      icon: Lock,
      color: 'text-emerald-400',
      bgColor: 'bg-emerald-500/10 border-emerald-500/20',
      description: 'Document and developer formatters require zero uploads. When you explicitly launch public network diagnostics (Speed Test, DNS Lookup, What Is My IP) or AI writers, only the requested lookup or prompt is processed.'
    },
    {
      title: 'Technical SEO & Site Diagnostics',
      icon: Globe,
      color: 'text-rose-400',
      bgColor: 'bg-rose-500/10 border-rose-500/20',
      description: 'Build compliant XML sitemaps, validate Schema.org JSON-LD rich snippets, inspect meta tags and OpenGraph previews, and audit HTTP redirect chains before submitting pages to Google Search Console.'
    }
  ];

  const practicalPlaybooks: Array<{
    title: string;
    tab: ActiveTab;
    cta: string;
    steps: string[];
    example: string;
  }> = [
    {
      title: 'Shrink a Portfolio or Resume PDF Under 2 MB',
      tab: 'compress-pdf',
      cta: 'Open PDF Compressor',
      steps: [
        'Drop your exported resume or brochure PDF into the compressor.',
        'Choose balanced downsampling to preserve selectable vector text for ATS parsers.',
        'Download and verify file size (< 2 MB) before uploading to job or visa portals.'
      ],
      example: 'Example: A 6.4 MB Figma-exported portfolio with 300 DPI screenshots drops to ~1.4 MB while keeping headings selectable.'
    },
    {
      title: 'Audit Canonical Links, Meta Tags & Sitemap Before Indexing',
      tab: 'sitemap-generator',
      cta: 'Open Sitemap Builder',
      steps: [
        'Inspect title length, description, and OpenGraph cards in Meta Tag Auditor.',
        'Generate clean UTF-8 XML entries only for canonical 200 OK URLs in Sitemap Builder.',
        'Verify Content-Type: application/xml and submit the sitemap in Search Console.'
      ],
      example: 'Example: Removing parameterized filter URLs and adding accurate <lastmod> dates prevents duplicate-canonical crawl waste.'
    },
    {
      title: 'Convert & Optimize Web Images for Faster LCP',
      tab: 'webp-converter',
      cta: 'Open WebP Converter',
      steps: [
        'Drop PNG, JPEG, or WebP assets into the batch queue.',
        'Set quality around 80–85% for photographs or lossless PNG for transparent UI assets.',
        'Strip GPS/camera EXIF headers with EXIF Stripper before publishing.'
      ],
      example: 'Example: Converting a 1.8 MB hero JPEG to 82% WebP reduces transfer payload to ~240 KB, improving Largest Contentful Paint.'
    },
    {
      title: 'Diagnose Video Call Lag, Jitter & DNS Slowdowns',
      tab: 'internet-speed-test',
      cta: 'Open Speed Test',
      steps: [
        'Pause cloud syncs and run a 10s Speed Test to inspect Download, Upload, and Jitter.',
        'Compare Idle Ping vs. Loaded Ping to spot router bufferbloat under upload saturation.',
        'Run DNS Test to compare Cloudflare (1.1.1.1) vs. ISP resolver latency.'
      ],
      example: 'Example: If idle ping is 18 ms but loaded ping spikes above 140 ms, enabling router SQM/QoS eliminates Zoom audio stutter.'
    }
  ];

  const comparisonRows = [
    {
      feature: 'File & Document Handling',
      apex: 'Processed Locally in Browser Memory',
      legacy: 'Uploaded to Remote Third-Party Servers'
    },
    {
      feature: 'Turnaround Time',
      apex: 'Immediate Local Execution (No Upload Queue)',
      legacy: 'Wait for Upload, Queue & Download Round-Trips'
    },
    {
      feature: 'Account Requirements',
      apex: 'No Sign-Up or Email Wall Required',
      legacy: 'Account Login or Daily File Caps'
    },
    {
      feature: 'Export Restrictions',
      apex: 'Watermark-Free Direct Downloads',
      legacy: 'Watermarks Added on Free Exports'
    },
    {
      feature: 'Offline Support',
      apex: 'Supported for Local File & Dev Tools via Browser Cache',
      legacy: 'Requires Continuous Server Connection'
    }
  ];

  const editorialFaqs = [
    {
      question: 'Which tools run offline in my browser vs. over the network?',
      answer: 'PDF utilities (Compress, Merge, Unlock, Sign, Redact), image tools (WebP Converter, Image Compressor, Cropper, EXIF Stripper), audio trimming, calculators, and formatters (JSON, Regex, SQL, Hash) process inputs locally in browser memory. Network diagnostics (Speed Test, Ping, What Is My IP, DNS Test, IP Location) and AI assistants intentionally connect to edge endpoints or APIs when you run a check.'
    },
    {
      question: 'How do the image and PDF tools improve Google PageSpeed Core Web Vitals?',
      answer: 'Oversized hero images and heavy downloadable PDFs slow Largest Contentful Paint (LCP) and increase bounce rates on mobile connections. Converting photos to WebP at 80–85% quality typically cuts file weight by 50–80%, while PDF downsampling strips redundant embedded streams so documents load quickly.'
    },
    {
      question: 'Are my uploaded documents or redacted PDFs stored on a server?',
      answer: 'No. File conversions, password unlocking, and PII redactions run locally in temporary browser memory and are cleared when you close or refresh the tab.'
    },
    {
      question: 'Why use JSON-LD structured data instead of Microdata?',
      answer: 'JSON-LD separates structured metadata into a dedicated <script type="application/ld+json"> block rather than mixing attributes throughout HTML layout tags. Search engines recommend JSON-LD because it stays cleaner during UI changes and is easy to test in Google Rich Results Test.'
    },
    {
      question: 'How do I verify an XML sitemap works properly on a React or Cloudflare site?',
      answer: 'Fetch https://yourdomain.com/sitemap.xml using curl -I or your browser DevTools Network tab and confirm it returns status 200 OK with Content-Type: application/xml (not text/html from a SPA fallback rule). Then submit it in Google Search Console.'
    }
  ];

  return (
    <section className="mt-16 pt-12 border-t border-brand-border/30 max-w-5xl mx-auto space-y-14 text-zinc-300 font-sans leading-relaxed">

      {/* Section Header */}
      <div className="space-y-4 text-center max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand/5 border border-brand/20 text-[11px] font-mono tracking-widest text-brand uppercase font-bold">
          <Sparkles className="w-3.5 h-3.5 text-brand" />
          <span>Workflow Guide &amp; Architecture</span>
        </div>
        <h2 className="text-2xl sm:text-4xl font-heading font-extrabold tracking-tight text-white leading-tight">
          Practical Browser Utilities for Documents, SEO &amp; Networks
        </h2>
        <p className="text-sm text-zinc-400 font-sans leading-relaxed">
          Clear workflows, privacy boundaries, and step-by-step guides to help developers, creators, and webmasters finish common file and diagnostic tasks quickly.
        </p>
      </div>

      {/* 4 Architectural Pillars Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {architecturalPillars.map((pillar, idx) => {
          const Icon = pillar.icon;
          return (
            <div
              key={idx}
              className="p-6 rounded-2xl bg-zinc-950/70 border border-zinc-900/80 hover:border-zinc-800 transition-all duration-300 space-y-3.5 shadow-lg relative group"
            >
              <div className="flex items-center gap-3">
                <div className={`p-2.5 rounded-xl border ${pillar.bgColor} ${pillar.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-heading text-sm font-bold text-white uppercase tracking-wider">
                  {pillar.title}
                </h3>
              </div>
              <p className="text-xs text-zinc-400 leading-relaxed">
                {pillar.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* Practical Workflow Playbooks with Real Examples */}
      <div className="space-y-5">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-brand shrink-0" />
          <h3 className="font-heading text-sm font-bold text-zinc-100 uppercase tracking-wider">
            Practical Step-by-Step Workflows
          </h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {practicalPlaybooks.map((guide, idx) => (
            <article key={idx} className="p-6 rounded-2xl bg-[#07070b] border border-zinc-900 space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                <h4 className="font-heading text-sm font-bold text-white leading-snug">
                  {guide.title}
                </h4>
                <ol className="list-decimal pl-5 space-y-1.5 text-xs text-zinc-400 leading-relaxed">
                  {guide.steps.map((step, sIdx) => (
                    <li key={sIdx}>{step}</li>
                  ))}
                </ol>
                <p className="text-[11px] text-zinc-300 bg-zinc-950 border border-zinc-900 rounded-lg p-3 leading-relaxed">
                  {guide.example}
                </p>
              </div>
              {onTabChange && (
                <button
                  type="button"
                  onClick={() => onTabChange(guide.tab)}
                  className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-brand hover:underline cursor-pointer pt-1 w-fit"
                >
                  <span>{guide.cta}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </article>
          ))}
        </div>
      </div>

      {/* Architecture Overview */}
      <article className="p-7 rounded-2xl bg-[#07070b] border border-zinc-900 space-y-4 text-xs sm:text-sm text-zinc-400 leading-relaxed shadow-xl">
        <div className="flex items-center gap-2.5 border-b border-zinc-900 pb-3.5">
          <Terminal className="w-4 h-4 text-brand shrink-0" />
          <h3 className="font-heading text-sm font-bold text-zinc-100 uppercase tracking-wider">
            How Local Processing Works in Modern Browsers
          </h3>
        </div>
        <p>
          Traditional conversion sites require uploading sensitive resumes, contracts, or photos to remote servers before waiting in a processing queue. Modern browsers support <strong className="text-zinc-200">WebAssembly (WASM)</strong>, <strong className="text-zinc-200">HTML5 Canvas</strong>, <strong className="text-zinc-200">Web Workers</strong>, and the <strong className="text-zinc-200">Web Cryptography API</strong>, allowing file parsing and compression to happen directly in local browser memory.
        </p>
        <p>
          For everyday file, image, and formatting jobs, keeping execution inside your browser eliminates upload waiting times and avoids third-party document storage. For tasks that genuinely require network access—such as DNS-over-HTTPS queries, IP lookups, or AI-assisted writing—requests run on demand only when you trigger them.
        </p>
      </article>

      {/* Side-by-Side Comparison Matrix */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Scale className="w-4 h-4 text-brand shrink-0" />
          <h3 className="font-heading text-sm font-bold text-zinc-100 uppercase tracking-wider">
            Browser-First Utilities vs. Legacy Upload Portals
          </h3>
        </div>

        <div className="overflow-x-auto rounded-xl border border-zinc-900 bg-zinc-950/60 shadow-xl">
          <table className="w-full text-left font-sans text-xs">
            <thead>
              <tr className="border-b border-zinc-900 bg-zinc-900/40 text-[10px] font-mono uppercase tracking-wider text-zinc-400">
                <th className="p-3.5 pl-4">Workflow Aspect</th>
                <th className="p-3.5 text-brand font-bold">Apex Utility Labs</th>
                <th className="p-3.5 text-zinc-500">Typical Upload Converters</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-900/60 text-zinc-300">
              {comparisonRows.map((row, idx) => (
                <tr key={idx} className="hover:bg-zinc-900/20 transition-colors">
                  <td className="p-3.5 pl-4 font-medium text-zinc-200">{row.feature}</td>
                  <td className="p-3.5 text-emerald-400 font-mono">
                    <span className="inline-flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      <span>{row.apex}</span>
                    </span>
                  </td>
                  <td className="p-3.5 text-zinc-400 font-mono">{row.legacy}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Editorial FAQ Section */}
      <div className="space-y-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-brand shrink-0" />
            <h3 className="font-heading text-sm font-bold text-zinc-100 uppercase tracking-wider">
              Frequently Asked Questions
            </h3>
          </div>
          <p className="text-xs text-zinc-400">
            Clear answers about local processing, network diagnostics, SEO tooling, and privacy.
          </p>
        </div>

        <div className="space-y-3">
          {editorialFaqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={idx}
                className="rounded-xl border border-zinc-900 hover:border-zinc-800 bg-[#07070b] overflow-hidden transition-all duration-200"
              >
                <button
                  type="button"
                  onClick={() => toggleFaq(idx)}
                  className="w-full p-4 flex items-center justify-between text-left font-heading text-xs sm:text-sm font-semibold text-zinc-200 hover:text-white transition-colors cursor-pointer select-none"
                >
                  <span className="flex items-center gap-3">
                    <span className="font-mono text-[10px] text-zinc-400 bg-zinc-900 px-2 py-0.5 rounded border border-zinc-800">
                      0{idx + 1}
                    </span>
                    <span>{faq.question}</span>
                  </span>
                  <div className="p-1 rounded bg-zinc-900 text-zinc-400 shrink-0">
                    {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </div>
                </button>

                {isOpen && (
                  <div className="p-4 pt-2 border-t border-zinc-900/60 font-sans text-xs text-zinc-400 leading-relaxed bg-zinc-950/30">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Publisher Review Notice */}
      <div className="p-5 rounded-2xl bg-zinc-950/80 border border-zinc-900 text-center space-y-2">
        <div className="flex items-center justify-center gap-2 text-zinc-400 font-mono text-[10px] uppercase tracking-wider">
          <ShieldCheck className="w-4 h-4 text-emerald-500" />
          <span>Maintained by Apex Utility Labs LLC</span>
        </div>
        <p className="text-xs text-zinc-500 max-w-2xl mx-auto leading-relaxed">
          All tools and guides are maintained by Apex Utility Labs LLC and reviewed periodically for modern browser compatibility, Core Web Vitals, and privacy accuracy.
        </p>
      </div>

    </section>
  );
}
