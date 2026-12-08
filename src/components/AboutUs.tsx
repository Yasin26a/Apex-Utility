import React, { useState } from 'react';
import { Mail, Shield, Zap, Sparkles, Terminal, CheckCircle2, Bookmark, Copy, Check, Info, ArrowRight } from 'lucide-react';
import { BUSINESS_DETAILS } from '../config/businessDetails';
import { ActiveTab } from '../types';

interface AboutUsProps {
  onNavigateTab?: (tab: ActiveTab) => void;
}

export default function AboutUs({ onNavigateTab }: AboutUsProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('General Feedback');
  const [message, setMessage] = useState('');
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'ready' | 'error'>('idle');
  const [copiedDraft, setCopiedDraft] = useState(false);

  const stats = [
    { value: 'Browser-First', label: 'Local File Processing' },
    { value: '73 Tools', label: 'PDF, Image, SEO & Network' },
    { value: 'Zero File Log', label: 'No Document Storage' },
    { value: 'Open Access', label: 'No Account Required' }
  ];

  const values = [
    {
      title: 'Client-Side File Architecture',
      desc: 'PDF compression, merging, redaction, image conversion, audio trimming, and code formatting run inside your browser sandbox using Web APIs and WebAssembly. Your working files remain on your device without server storage.',
      icon: Terminal
    },
    {
      title: 'Honest Network & AI Boundaries',
      desc: 'When you explicitly run public network diagnostics (What Is My IP, DNS Test, IP Location) or AI text/transcription utilities, only the requested lookup target or prompt is transmitted to fulfill that request.',
      icon: Zap
    },
    {
      title: 'Transparency & Clear Disclosures',
      desc: 'No account walls, no hidden paywalls, and clear Consent Mode v2 privacy controls. Our free tools are supported by consent-respecting Google AdSense placements and disclosed affiliate partnerships.',
      icon: Shield
    }
  ];

  const buildMailtoHref = () => {
    const mailSubject = `[${BUSINESS_DETAILS.siteName}] ${subject} - from ${name.trim()}`;
    const mailBody = [
      `Name: ${name.trim()}`,
      `Reply Email: ${email.trim()}`,
      `Topic: ${subject}`,
      '',
      message.trim()
    ].join('\n');
    return `mailto:${BUSINESS_DETAILS.contactEmail}?subject=${encodeURIComponent(mailSubject)}&body=${encodeURIComponent(mailBody)}`;
  };

  const handleComposeEmail = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setSubmitStatus('error');
      return;
    }

    setSubmitStatus('ready');
    window.location.href = buildMailtoHref();
  };

  const handleCopyDraft = () => {
    if (!name.trim() || !email.trim() || !message.trim()) {
      setSubmitStatus('error');
      return;
    }
    const draft = `To: ${BUSINESS_DETAILS.contactEmail}\nSubject: [${BUSINESS_DETAILS.siteName}] ${subject}\nFrom: ${name.trim()} (${email.trim()})\n\n${message.trim()}`;
    navigator.clipboard?.writeText(draft).then(() => {
      setCopiedDraft(true);
      setSubmitStatus('ready');
      setTimeout(() => setCopiedDraft(false), 2500);
    }).catch(() => {});
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Editorial Profile Header */}
      <div className="beveled-panel bg-[#09090d]/95 p-6 md:p-10 border-brand-border/40 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[400px] h-[400px] rounded-full blur-[100px] pointer-events-none -mr-40 -mt-40" style={{ backgroundColor: 'var(--theme-glow)', opacity: 0.18 }} />

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center relative z-10 text-left">
          <div className="md:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-1.5 bg-brand/10 border border-brand/30 text-brand px-3 py-1 rounded-full text-[10px] font-mono uppercase tracking-widest font-extrabold shadow-sm">
              <Sparkles className="w-3 h-3 animate-pulse" />
              <span>BROWSER-FIRST UTILITY SUITE</span>
            </div>

            <h1 className="font-heading text-3xl md:text-4xl font-black tracking-wider uppercase bg-clip-text text-white leading-tight">
              About {BUSINESS_DETAILS.brandName}
            </h1>

            <p className="font-sans text-sm text-zinc-300 leading-relaxed max-w-xl">
              {BUSINESS_DETAILS.brandName} ({BUSINESS_DETAILS.legalEntity}) was built to solve a practical everyday frustration: simple file, image, JSON, and SEO tasks should not require creating accounts, dodging fake download buttons, or uploading sensitive PDFs and photos to opaque third-party servers.
            </p>
            <p className="font-sans text-xs sm:text-sm text-zinc-400 leading-relaxed max-w-xl">
              Maintained independently by <span className="text-white font-semibold">{BUSINESS_DETAILS.maintainerName}</span> ({BUSINESS_DETAILS.maintainerRole}) in the {BUSINESS_DETAILS.country} and delivered via {BUSINESS_DETAILS.hostingProvider}, our suite executes document, media, and formatting tools inside your browser tab memory while documenting every workflow transparently.
            </p>

            <div className="pt-2 flex flex-wrap gap-4 text-xs font-mono text-zinc-400">
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-brand" /> No Account Required</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-brand" /> Local Browser Execution</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-brand" /> Maintained by {BUSINESS_DETAILS.maintainerName}</span>
            </div>
          </div>

          {/* Stats Matrix Block */}
          <div className="md:col-span-5 grid grid-cols-2 gap-3.5">
            {stats.map((s, idx) => (
              <div key={idx} className="p-4 bg-zinc-950 border border-zinc-900 rounded-xl hover:border-brand/20 transition-all text-center">
                <div className="font-heading text-lg font-black text-white tracking-wide">{s.value}</div>
                <div className="font-sans text-[10px] text-zinc-400 font-medium uppercase tracking-wider mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Why We Built It & How Local Privacy Works */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
        <div className="p-6 bg-[#09090d]/90 border border-zinc-900 rounded-2xl space-y-3">
          <h2 className="font-heading text-base font-black text-white uppercase tracking-wider">
            Why {BUSINESS_DETAILS.brandName} Was Built
          </h2>
          <p className="font-sans text-xs sm:text-sm text-zinc-300 leading-relaxed">
            Most free online utility sites rely on slow server upload queues, strict two-file daily caps, watermarks, or forced sign-ups just to compress a PDF resume, strip GPS tags from a photograph, convert screenshots to WebP, or validate a JSON payload.
          </p>
          <p className="font-sans text-xs sm:text-sm text-zinc-400 leading-relaxed">
            We built {BUSINESS_DETAILS.domain} as a unified browser workspace where developers, writers, students, and small business owners can complete technical and document workflows in seconds alongside practical, tested documentation.
          </p>
        </div>

        <div className="p-6 bg-[#09090d]/90 border border-zinc-900 rounded-2xl space-y-3">
          <h2 className="font-heading text-base font-black text-white uppercase tracking-wider">
            How Local Processing Protects Your Privacy
          </h2>
          <p className="font-sans text-xs sm:text-sm text-zinc-300 leading-relaxed">
            When you open a file in our PDF compressor, merger, redactor, WebP converter, EXIF stripper, or JSON formatter, standard HTML5 Canvas, <span className="font-mono text-zinc-200">pdf-lib</span>, <span className="font-mono text-zinc-200">fflate</span>, and JavaScript engines process every byte inside your browser tab RAM—nothing is uploaded to our hosting storage.
          </p>
          <p className="font-sans text-xs sm:text-sm text-zinc-400 leading-relaxed">
            Tools that inherently require the public network (DNS-over-HTTPS checks, speed/ping tests, IP lookup) or optional AI generation communicate only the query or prompt you explicitly submit.
          </p>
        </div>
      </div>

      {/* Grid: Core Values & Direct Inquiry Composer */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
        {/* Core Pillars */}
        <div className="space-y-4">
          <h2 className="font-heading text-lg font-black text-white uppercase tracking-wider mb-2 flex items-center gap-2">
            <Bookmark className="w-5 h-5 text-brand" />
            Our Engineering &amp; Trust Pillars
          </h2>
          <div className="space-y-4">
            {values.map((v, i) => {
              const Icon = v.icon;
              return (
                <div key={i} className="p-4 bg-[#09090d]/85 border border-zinc-900/60 rounded-xl flex gap-3.5 items-start">
                  <div className="p-2 rounded-lg bg-zinc-950 text-brand border border-zinc-900 shrink-0 mt-0.5">
                    <Icon className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <h3 className="font-heading text-xs font-black text-white uppercase tracking-wider mb-1">
                      {v.title}
                    </h3>
                    <p className="font-sans text-xs text-zinc-400 leading-relaxed">
                      {v.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {onNavigateTab && (
            <div className="p-4 bg-zinc-950/70 border border-zinc-900 rounded-xl space-y-2.5">
              <div className="font-heading text-[11px] font-black text-zinc-200 uppercase tracking-wider">
                Compliance &amp; Editorial Resources
              </div>
              <div className="flex flex-wrap gap-2">
                {([
                  { tab: 'contact', label: 'Contact Support' },
                  { tab: 'privacy-policy', label: 'Privacy Policy' },
                  { tab: 'terms-of-service', label: 'Terms of Service' },
                  { tab: 'cookie-policy', label: 'Cookie Policy' },
                  { tab: 'guides', label: 'Technical Guides' }
                ] as const).map((item) => (
                  <button
                    key={item.tab}
                    type="button"
                    onClick={() => onNavigateTab(item.tab)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-[11px] font-mono text-zinc-300 hover:text-brand transition-colors cursor-pointer"
                  >
                    <span>{item.label}</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Publisher Bio card with honest mailto / copy inquiry composer */}
        <div className="beveled-panel bg-[#09090d]/95 p-6 border-brand-border/40 space-y-4">
          <div className="flex items-center gap-3 border-b border-zinc-900 pb-3 mb-1">
            <div className="w-10 h-10 rounded-full bg-brand/15 border border-brand/30 flex items-center justify-center text-brand font-heading font-black text-sm uppercase shrink-0">
              YA
            </div>
            <div>
              <div className="font-heading text-xs font-black text-white uppercase tracking-wider">SITE MAINTAINER &amp; PUBLISHER</div>
              <h3 className="font-sans text-base font-bold text-brand mt-0.5 font-heading">
                {BUSINESS_DETAILS.maintainerName} &middot; {BUSINESS_DETAILS.legalEntity}
              </h3>
              <a href={`mailto:${BUSINESS_DETAILS.contactEmail}`} className="text-[11px] font-mono text-zinc-400 hover:text-brand underline">
                {BUSINESS_DETAILS.contactEmail}
              </a>
            </div>
          </div>

          <p className="font-sans text-xs text-zinc-300 leading-relaxed mb-4">
            {BUSINESS_DETAILS.authorBio} Use the inquiry composer below to open a pre-filled email to <span className="text-white font-semibold">{BUSINESS_DETAILS.contactEmail}</span> or copy a formatted draft directly.
          </p>

          <form onSubmit={handleComposeEmail} className="space-y-3 pt-2">
            <div>
              <label htmlFor="about-name" className="block text-[9px] uppercase tracking-widest text-zinc-400 font-mono mb-1">Full Name</label>
              <input
                id="about-name"
                type="text"
                required
                placeholder="Enter your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-900 rounded-lg px-3 py-1.5 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-brand/40 animate-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="about-email" className="block text-[9px] uppercase tracking-widest text-zinc-400 font-mono mb-1">Reply Email</label>
                <input
                  id="about-email"
                  type="email"
                  required
                  placeholder="name@domain.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-900 rounded-lg px-3 py-1.5 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-brand/40 animate-none"
                />
              </div>
              <div>
                <label htmlFor="about-topic" className="block text-[9px] uppercase tracking-widest text-zinc-400 font-mono mb-1">Topic</label>
                <select
                  id="about-topic"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-900 rounded-lg px-3 py-1.5 text-xs text-zinc-200 focus:outline-none focus:border-brand/40 cursor-pointer animate-none"
                >
                  <option value="General Feedback">General Feedback</option>
                  <option value="Compliance & Privacy Inquiry">Compliance &amp; Privacy Inquiry</option>
                  <option value="Feature Request">Feature Request</option>
                  <option value="Bug Report">Bug Report</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="about-message" className="block text-[9px] uppercase tracking-widest text-zinc-400 font-mono mb-1">Message Details</label>
              <textarea
                id="about-message"
                required
                rows={3}
                placeholder="Include the tool URL, browser, or inquiry details..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-900 rounded-lg px-3 py-1.5 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-brand/40 resize-none animate-none"
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <button
                type="submit"
                className="flex-1 py-2 bg-brand text-zinc-950 hover:bg-brand-hover hover:text-white transition-all font-heading text-xs font-black tracking-wider uppercase rounded-lg flex items-center justify-center gap-2 cursor-pointer"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Open Email Draft</span>
              </button>
              <button
                type="button"
                onClick={handleCopyDraft}
                className="px-3.5 py-2 bg-zinc-900 text-zinc-200 hover:bg-zinc-800 border border-zinc-800 transition-all font-heading text-xs font-bold tracking-wider uppercase rounded-lg flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {copiedDraft ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedDraft ? 'Copied' : 'Copy Draft'}</span>
              </button>
            </div>

            {submitStatus === 'ready' && (
              <p className="text-[10px] font-mono text-emerald-400 text-center leading-relaxed">
                Draft prepared for {BUSINESS_DETAILS.contactEmail}. If your mail client did not open automatically, use Copy Draft or email {BUSINESS_DETAILS.contactEmail} directly.
              </p>
            )}
            {submitStatus === 'error' && (
              <p className="text-[10px] font-mono text-red-400 text-center uppercase tracking-wide">
                Please complete all required input fields.
              </p>
            )}
          </form>
        </div>
      </div>

      {/* Advisory transparency note */}
      <div className="p-4 rounded-xl bg-zinc-950/60 border border-zinc-900/80 text-zinc-400 font-sans text-xs flex gap-2.5 items-start text-left">
        <Info className="w-4 h-4 text-brand shrink-0 mt-0.5" />
        <p className="leading-normal">
          <span className="text-white font-semibold">Transparency Declaration:</span> {BUSINESS_DETAILS.brandName} ({BUSINESS_DETAILS.legalEntity}) maintains free browser utilities supported by {BUSINESS_DETAILS.adNetwork} and clearly labeled affiliate recommendations where applicable. Last updated {BUSINESS_DETAILS.lastUpdatedDate}.
        </p>
      </div>
    </div>
  );
}
