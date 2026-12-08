import React, { useState } from 'react';
import { ShieldCheck, Eye, Database, Cookie, Lock, CheckCircle, Scale, SlidersHorizontal } from 'lucide-react';
import { BUSINESS_DETAILS } from '../config/businessDetails';
import { useConsent } from '../context/ConsentContext';
import { ActiveTab } from '../types';

interface PrivacyPolicyProps {
  onNavigateTab?: (tab: ActiveTab) => void;
}

export default function PrivacyPolicy({ onNavigateTab }: PrivacyPolicyProps) {
  const [activeSection, setActiveSection] = useState('data-processing');
  const { consent, openCookieSettings } = useConsent();

  const complianceStamps = [
    { title: 'GDPR Aligned', desc: 'Consent-first defaults and transparent regional privacy rights' },
    { title: 'CCPA Transparent', desc: 'No sale of personal files or user-processed document payloads' },
    { title: 'COPPA Compliant', desc: 'Not directed toward children under the age of 13' },
    { title: 'Consent Mode v2', desc: 'Ad and analytics storage denied until consent is granted' }
  ];

  const sections = [
    {
      id: 'data-processing',
      label: '1. Tool Processing & Local File Handling',
      icon: Database,
      content: (
        <div className="space-y-4 font-sans text-sm text-zinc-300 leading-relaxed">
          <p>
            At <span className="text-brand font-bold">{BUSINESS_DETAILS.brandName}</span> (operated by{' '}
            <span className="text-white font-semibold">{BUSINESS_DETAILS.legalEntity}</span> at{' '}
            <span className="font-mono text-zinc-200 underline">{BUSINESS_DETAILS.fullDomainUrl}</span>), we separate local file processing from optional network lookups:
          </p>
          <ul className="list-disc pl-5 space-y-2 text-zinc-400">
            <li>
              <span className="text-white font-semibold">Client-Side File Processing:</span> Files opened in our PDF, image, audio/video, QR, regex, hash, and calculator utilities are processed locally inside your browser sandbox without uploading your documents to external storage databases.
            </li>
            <li>
              <span className="text-white font-semibold">Optional AI &amp; Public Diagnostic Tools:</span> When you explicitly invoke an AI generator/transcriber or a public network diagnostic utility (such as What Is My IP, DNS lookup, or IP geolocation), only the prompt or requested diagnostic query is sent to the corresponding API or public resolver to return your result.
            </li>
            <li>
              <span className="text-white font-semibold">Essential Local Preferences:</span> We use browser <span className="font-mono bg-zinc-950 px-1 py-0.5 rounded border border-zinc-900">localStorage</span> solely to remember your UI theme, saved bookmarks, and Consent Mode v2 selection (<span className="font-mono">apex_consent_mode_v2</span>).
            </li>
          </ul>
        </div>
      )
    },
    {
      id: 'google-adsense',
      label: '2. Google AdSense & Consent Mode v2 Policy',
      icon: Cookie,
      content: (
        <div className="space-y-4 font-sans text-sm text-zinc-300 leading-relaxed">
          <p className="border-l-2 border-brand/50 pl-3 italic text-zinc-400">
            To keep {BUSINESS_DETAILS.brandName} free to access, we display advertising via {BUSINESS_DETAILS.adNetwork} in compliance with Google Consent Mode v2 and regional consent frameworks.
          </p>
          <ul className="list-disc pl-5 space-y-2 text-zinc-400">
            <li>
              <span className="text-white font-semibold">Default Denied Consent Signals:</span> Prior to user consent, <span className="font-mono">ad_storage</span>, <span className="font-mono">ad_user_data</span>, <span className="font-mono">ad_personalization</span>, and <span className="font-mono">analytics_storage</span> default to <span className="font-mono text-white">denied</span>.
            </li>
            <li>
              <span className="text-white font-semibold">Third-Party Advertising Cookies:</span> When advertising consent is granted, Google and its certified partners may use cookies or local identifiers to serve and measure ads on {BUSINESS_DETAILS.domain}.
            </li>
            <li>
              <span className="text-white font-semibold">Managing or Withdrawing Consent:</span> You may update or revoke your consent choices at any time via Cookie Settings below, or manage Google ad personalization directly at{' '}
              <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer" className="text-brand hover:underline font-mono">
                adssettings.google.com
              </a>{' '}
              and{' '}
              <a href="https://aboutads.info" target="_blank" rel="noopener noreferrer" className="text-brand hover:underline font-mono">
                aboutads.info
              </a>.
            </li>
          </ul>
          <div className="pt-2">
            <button
              type="button"
              onClick={openCookieSettings}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-brand/15 border border-brand/40 text-brand hover:bg-brand/25 text-xs font-mono font-bold transition-colors cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Open Cookie Settings (Ad Storage: {consent.ad_storage.toUpperCase()})</span>
            </button>
          </div>
        </div>
      )
    },
    {
      id: 'analytics',
      label: '3. Analytics & Edge Hosting Logs',
      icon: Eye,
      content: (
        <div className="space-y-4 font-sans text-sm text-zinc-300 leading-relaxed">
          <p>
            Our static hosting infrastructure ({BUSINESS_DETAILS.hostingProvider}) handles standard HTTPS delivery, DDoS protection, and edge caching.
          </p>
          <ul className="list-disc pl-5 space-y-2 text-zinc-400">
            <li>
              <span className="text-white font-semibold">Consent-Gated Usage Measurement:</span> {BUSINESS_DETAILS.analyticsTool} measures aggregate page and tool usage without logging uploaded document contents, generated passwords, or private inputs.
            </li>
            <li>
              <span className="text-white font-semibold">Standard Network Metadata:</span> Edge delivery logs (such as request timestamps, browser user-agent, and security verification headers) are processed solely to maintain uptime and mitigate abuse.
            </li>
            <li>
              <span className="text-white font-semibold">Network Diagnostics Transparency:</span> Speed tests, ping checks, and DNS-over-HTTPS benchmarks run directly between your browser and Cloudflare or public resolver endpoints.
            </li>
          </ul>
        </div>
      )
    },
    {
      id: 'compliance',
      label: '4. GDPR, UK, Switzerland & US Privacy Rights',
      icon: Scale,
      content: (
        <div className="space-y-4 font-sans text-sm text-zinc-300 leading-relaxed">
          <p>
            We respect regional data protection frameworks including the EEA/UK GDPR, Swiss FADP, and US state privacy statutes (including California CCPA/CPRA):
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
            <div className="p-3 bg-zinc-950 border border-zinc-900 rounded-lg">
              <h4 className="font-heading text-xs font-extrabold text-white uppercase tracking-wider mb-1">EEA, UK &amp; Swiss Rights</h4>
              <p className="text-xs text-zinc-400 leading-relaxed">
                You may withdraw ad/analytics consent at any time, request access or deletion of any personal information you have emailed to us, and clear browser storage in your browser settings.
              </p>
            </div>
            <div className="p-3 bg-zinc-950 border border-zinc-900 rounded-lg">
              <h4 className="font-heading text-xs font-extrabold text-white uppercase tracking-wider mb-1">US State Privacy Rights</h4>
              <p className="text-xs text-zinc-400 leading-relaxed">
                {BUSINESS_DETAILS.legalEntity} does not sell personal files or user-processed data. You can opt out of personalized advertising cookies at any time using Cookie Settings.
              </p>
            </div>
          </div>
          <p className="text-xs text-zinc-400 font-mono mt-2">
            Children&apos;s Privacy (COPPA): {BUSINESS_DETAILS.brandName} is not directed to children under 13, and we do not knowingly collect personal information from minors.
          </p>
        </div>
      )
    },
    {
      id: 'contact',
      label: '5. Privacy Contact & Policy Governance',
      icon: ShieldCheck,
      content: (
        <div className="space-y-4 font-sans text-sm text-zinc-300 leading-relaxed">
          <p>
            If you have privacy questions, consent inquiries, or data access requests regarding {BUSINESS_DETAILS.domain}, contact our publisher directly:
          </p>
          <div className="p-4 rounded-xl bg-gradient-to-r from-brand/10 to-transparent border border-brand/20 my-2">
            <div className="flex flex-col gap-1">
              <span className="text-xs text-zinc-400 font-mono">PUBLISHER, MAINTAINER &amp; DATA CONTROLLER:</span>
              <span className="text-sm font-bold text-white uppercase tracking-wide">
                {BUSINESS_DETAILS.maintainerName} &middot; {BUSINESS_DETAILS.legalEntity} ({BUSINESS_DETAILS.country})
              </span>
              <span className="text-xs text-zinc-400 font-mono mt-1">PRIVACY CONTACT EMAIL:</span>
              <a href={`mailto:${BUSINESS_DETAILS.contactEmail}`} className="text-brand hover:underline font-mono text-sm">
                {BUSINESS_DETAILS.contactEmail}
              </a>
              <span className="text-xs text-zinc-400 font-mono mt-1">PRIMARY DOMAIN:</span>
              <span className="text-xs text-white font-mono">{BUSINESS_DETAILS.fullDomainUrl}</span>
            </div>
          </div>
          {onNavigateTab && (
            <div className="flex flex-wrap gap-3 text-xs font-mono pt-1">
              <button type="button" onClick={() => onNavigateTab('about-us')} className="text-brand hover:underline cursor-pointer">
                About &amp; Maintainer
              </button>
              <span className="text-zinc-600">&bull;</span>
              <button type="button" onClick={() => onNavigateTab('cookie-policy')} className="text-brand hover:underline cursor-pointer">
                View Cookie Policy
              </button>
              <span className="text-zinc-600">&bull;</span>
              <button type="button" onClick={() => onNavigateTab('terms-of-service')} className="text-brand hover:underline cursor-pointer">
                View Terms of Service
              </button>
              <span className="text-zinc-600">&bull;</span>
              <button type="button" onClick={() => onNavigateTab('contact')} className="text-brand hover:underline cursor-pointer">
                Contact Support
              </button>
            </div>
          )}
        </div>
      )
    }
  ];

  const handleJumpToSection = (id: string) => {
    setActiveSection(id);
    const el = document.getElementById(`privacy-section-${id}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Visual Header card */}
      <div className="beveled-panel bg-[#09090d]/95 p-6 md:p-8 border-brand-border/40 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" style={{ backgroundColor: 'var(--theme-glow)', opacity: 0.15 }} />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 bg-brand/10 border border-brand/35 text-brand px-3 py-1 rounded-full text-[10px] font-mono uppercase tracking-wider font-extrabold shadow-sm">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Privacy &amp; Consent Compliance</span>
            </div>
            <h1 className="font-heading text-2xl md:text-3xl font-black tracking-wider uppercase bg-clip-text text-white">
              Privacy Policy
            </h1>
            <p className="font-mono text-xs text-zinc-400 leading-normal">
              EFFECTIVE: {BUSINESS_DETAILS.effectiveDate.toUpperCase()} &bull; LAST UPDATED: {BUSINESS_DETAILS.lastUpdatedDate.toUpperCase()} &bull; {BUSINESS_DETAILS.legalEntity.toUpperCase()}
            </p>
          </div>

          <div className="flex gap-2 shrink-0 max-sm:grid max-sm:grid-cols-2">
            <div className="p-2.5 bg-zinc-950 border border-zinc-900 rounded-xl text-center">
              <div className="font-sans text-xs text-zinc-400 font-bold uppercase tracking-wider">FILE TOOLS</div>
              <div className="font-mono text-xs text-emerald-400 font-extrabold">CLIENT-SIDE</div>
            </div>
            <button
              type="button"
              onClick={openCookieSettings}
              className="p-2.5 bg-zinc-950 border border-zinc-900 hover:border-brand/40 rounded-xl text-center transition-colors cursor-pointer"
            >
              <div className="font-sans text-xs text-zinc-400 font-bold uppercase tracking-wider">CONSENT</div>
              <div className="font-mono text-xs text-cyan-400 font-extrabold">MANAGE</div>
            </button>
          </div>
        </div>

        {/* Global summary badge group */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 mt-8 pt-6 border-t border-brand-border/25">
          {complianceStamps.map((stamp, idx) => (
            <div key={idx} className="p-3 bg-zinc-950/60 border border-zinc-900/80 rounded-xl hover:border-brand/30 transition-all">
              <div className="flex items-center gap-1.5 text-xs text-white font-heading font-extrabold uppercase tracking-wide mb-1">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                <span>{stamp.title}</span>
              </div>
              <p className="text-[10px] text-zinc-400 leading-snug">{stamp.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Main layout container with sticky TOC sidebar and full policy text in DOM */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <nav aria-label="Privacy Policy Sections" className="lg:col-span-4 space-y-2 lg:sticky lg:top-6">
          {sections.map((sec) => {
            const Icon = sec.icon;
            const isSelected = activeSection === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => handleJumpToSection(sec.id)}
                className={`w-full text-left p-3.5 rounded-xl border font-heading text-xs font-extrabold tracking-wider transition-all duration-300 flex items-center gap-3 cursor-pointer ${
                  isSelected
                    ? 'bg-brand/10 border-brand text-brand shadow-[0_0_15px_var(--theme-glow)]'
                    : 'bg-[#09090d]/80 border-zinc-900/60 text-zinc-400 hover:text-zinc-200 hover:border-zinc-800'
                }`}
              >
                <div className={`p-1.5 rounded-lg ${isSelected ? 'bg-brand/10 text-brand' : 'bg-zinc-950 text-zinc-500'}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <span>{sec.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="lg:col-span-8 space-y-6">
          {sections.map((sec) => (
            <section
              key={sec.id}
              id={`privacy-section-${sec.id}`}
              onMouseEnter={() => setActiveSection(sec.id)}
              className={`beveled-panel bg-[#09090d]/95 p-6 md:p-8 shadow-xl transition-colors ${
                activeSection === sec.id ? 'border-brand/50' : 'border-brand-border/40'
              }`}
            >
              <div className="flex items-center gap-3.5 pb-4 border-b border-brand-border/20 mb-4">
                <div className="w-8 h-8 rounded-lg bg-brand/10 flex items-center justify-center text-brand leading-none">
                  <sec.icon className="w-4.5 h-4.5" />
                </div>
                <h2 className="font-heading text-sm md:text-base font-extrabold text-white tracking-wider uppercase">
                  {sec.label}
                </h2>
              </div>
              {sec.content}
            </section>
          ))}
        </div>
      </div>

      {/* Footer reassurance banner */}
      <div className="p-4 rounded-xl bg-zinc-950/60 border border-zinc-900 hover:border-brand-border/30 text-center flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-zinc-400 font-sans">
        <div className="flex items-center justify-center gap-1.5">
          <Lock className="w-4 h-4 text-emerald-500" />
          <span>File conversions and utility calculations remain local to your browser session.</span>
        </div>
        <div className="flex items-center justify-center gap-4">
          <button type="button" onClick={openCookieSettings} className="hover:text-brand underline font-mono text-[10.5px] cursor-pointer">
            Cookie Settings
          </button>
          <span>&bull;</span>
          <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer" className="hover:text-brand underline font-mono text-[10.5px]">Google Ad Settings</a>
          <span>&bull;</span>
          <a href="https://aboutads.info" target="_blank" rel="noopener noreferrer" className="hover:text-brand underline font-mono text-[10.5px]">AboutAds Opt-Out</a>
        </div>
      </div>
    </div>
  );
}
