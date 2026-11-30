import React, { useState } from 'react';
import { Mail, Shield, Zap, Sparkles, Terminal, CheckCircle2, Bookmark, Copy, Check, Info } from 'lucide-react';
import { BUSINESS_DETAILS } from '../config/businessDetails';

export default function AboutUs() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('General Feedback');
  const [message, setMessage] = useState('');
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'ready' | 'error'>('idle');
  const [copiedDraft, setCopiedDraft] = useState(false);

  const stats = [
    { value: '100% Client', label: 'Local Browser Execution' },
    { value: '100+ Tools', label: 'High-Performance Utilities' },
    { value: 'Zero File Log', label: 'Local File Isolation' },
    { value: 'Open Access', label: 'No Account Required' }
  ];

  const values = [
    {
      title: 'Client-Side Architecture',
      desc: 'File parsing, image conversion, PDF editing, and media processing run directly inside your web browser using Web APIs and WebAssembly. Your working files remain on your device.',
      icon: Terminal
    },
    {
      title: 'Performance & Precision',
      desc: 'Engineered to execute transformations such as WebP optimization, schema validation, and cryptographic hashing cleanly with predictable client-side speed.',
      icon: Zap
    },
    {
      title: 'Transparency & Freedom',
      desc: 'No hidden paywalls, no registration hurdles, and clear privacy controls. Our free tools are supported by consent-respecting advertising and transparent disclosures.',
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
              {BUSINESS_DETAILS.brandName} ({BUSINESS_DETAILS.legalEntity}) builds browser-based utilities for file conversion, PDF processing, SEO diagnostics, network checks, and creator calculations. Hosted on {BUSINESS_DETAILS.hostingProvider}, our suite prioritizes local processing and fast page performance.
            </p>

            <div className="pt-2 flex flex-wrap gap-4 text-xs font-mono text-zinc-500">
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-brand" /> No Account Required</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-brand" /> Client-Side Execution</span>
            </div>
          </div>

          {/* Stats Matrix Block */}
          <div className="md:col-span-5 grid grid-cols-2 gap-3.5">
            {stats.map((s, idx) => (
              <div key={idx} className="p-4 bg-zinc-950 border border-zinc-900 rounded-xl hover:border-brand/20 transition-all text-center">
                <div className="font-heading text-lg font-black text-white tracking-wide">{s.value}</div>
                <div className="font-sans text-[10px] text-zinc-500 font-medium uppercase tracking-wider mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Grid: Core Values & Direct Inquiry Composer */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
        {/* Core Pillars */}
        <div className="space-y-4">
          <h2 className="font-heading text-lg font-black text-white uppercase tracking-wider mb-2 flex items-center gap-2">
            <Bookmark className="w-5 h-5 text-brand" />
            Our Founding Pillars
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
                    <h4 className="font-heading text-xs font-black text-white uppercase tracking-wider mb-1">
                      {v.title}
                    </h4>
                    <p className="font-sans text-xs text-zinc-400 leading-relaxed">
                      {v.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Publisher Bio card with honest mailto / copy inquiry composer */}
        <div className="beveled-panel bg-[#09090d]/95 p-6 border-brand-border/40 space-y-4">
          <div className="flex items-center gap-3 border-b border-zinc-900 pb-3 mb-1">
            <div className="w-10 h-10 rounded-full bg-brand/15 border border-brand/30 flex items-center justify-center text-brand font-heading font-black text-base uppercase shrink-0">
              AU
            </div>
            <div>
              <div className="font-heading text-xs font-black text-white uppercase tracking-wider">PUBLISHER &amp; COMPLIANCE CONTACT</div>
              <h3 className="font-sans text-base font-bold text-brand mt-0.5 font-heading">{BUSINESS_DETAILS.legalEntity}</h3>
              <a href={`mailto:${BUSINESS_DETAILS.contactEmail}`} className="text-[11px] font-mono text-zinc-400 hover:text-brand underline">
                {BUSINESS_DETAILS.contactEmail}
              </a>
            </div>
          </div>

          <p className="font-sans text-xs text-zinc-300 leading-relaxed mb-4">
            Operated from the {BUSINESS_DETAILS.country} for <span className="text-white font-semibold">{BUSINESS_DETAILS.domain}</span>. Use the inquiry composer below to open a pre-filled email to our support address or copy your formatted message for any email client.
          </p>

          <form onSubmit={handleComposeEmail} className="space-y-3 pt-2">
            <div>
              <label className="block text-[8px] uppercase tracking-widest text-[#94a3b8]/70 font-mono mb-1">Your Name</label>
              <input
                type="text"
                required
                placeholder="Your Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-900 rounded-lg px-3 py-1.5 text-xs text-zinc-300 focus:outline-none focus:border-brand/40 animate-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[8px] uppercase tracking-widest text-[#94a3b8]/70 font-mono mb-1">Reply Email</label>
                <input
                  type="email"
                  required
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-900 rounded-lg px-3 py-1.5 text-xs text-zinc-300 focus:outline-none focus:border-brand/40 animate-none"
                />
              </div>
              <div>
                <label className="block text-[8px] uppercase tracking-widest text-[#94a3b8]/70 font-mono mb-1">Topic</label>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-900 rounded-lg px-3 py-1.5 text-xs text-zinc-300 focus:outline-none focus:border-brand/40 cursor-pointer animate-none"
                >
                  <option value="General Feedback">General Feedback</option>
                  <option value="Compliance Inquiry">Compliance Inquiry</option>
                  <option value="Feature Request">Feature Request</option>
                  <option value="Bug Report">Bug Report</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[8px] uppercase tracking-widest text-[#94a3b8]/70 font-mono mb-1">Your Message</label>
              <textarea
                required
                rows={3}
                placeholder="Enter details here..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-900 rounded-lg px-3 py-1.5 text-xs text-zinc-300 focus:outline-none focus:border-brand/40 resize-none animate-none"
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
      <div className="p-4 rounded-xl bg-zinc-950/60 border border-zinc-900/80 text-zinc-500 font-sans text-xs flex gap-2.5 items-start text-left">
        <Info className="w-4 h-4 text-brand shrink-0 mt-0.5" />
        <p className="leading-normal">
          <span className="text-white font-semibold">Transparency Declaration:</span> {BUSINESS_DETAILS.siteName} operates free client-side tools supported by Google AdSense and disclosed affiliate recommendations where relevant. See our Privacy Policy, Cookie Policy, and Affiliate Disclosure in the footer for full compliance documentation.
        </p>
      </div>
    </div>
  );
}
