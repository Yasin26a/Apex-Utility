import React, { useState } from 'react';
import { ShieldCheck, Eye, Database, Cookie, Lock, CheckCircle, Scale, SlidersHorizontal } from 'lucide-react';
import { BUSINESS_DETAILS } from '../config/businessDetails';
import { useConsent } from '../context/ConsentContext';

export default function PrivacyPolicy() {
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
      label: '1. Client-Side Tool & File Handling',
      icon: Database,
      content: (
        <div className="space-y-4 font-sans text-sm text-zinc-300 leading-relaxed">
          <p>
            At <span className="text-brand font-bold">{BUSINESS_DETAILS.brandName}</span> (operated by{' '}
            <span className="text-white font-semibold">{BUSINESS_DETAILS.legalEntity}</span> via{' '}
            <span className="font-mono text-zinc-200 underline">{BUSINESS_DETAILS.fullDomainUrl}</span>), user privacy is central to how our utilities operate:
          </p>
          <ul className="list-disc pl-5 space-y-2 text-zinc-400">
            <li>
              <span className="text-white font-semibold">Client-Side Browser Processing:</span> Files you open in our PDF, image, video, QR, code, and calculator utilities are processed locally inside your web browser sandbox.
            </li>
            <li>
              <span className="text-white font-semibold">Zero Document Uploads:</span> We do not upload your converted PDFs, images, or clipboard calculations to external file-storage databases.
            </li>
            <li>
              <span className="text-white font-semibold">Essential Local Storage:</span> We use browser <span className="font-mono bg-zinc-950 px-1 py-0.5 rounded border border-zinc-900">localStorage</span> only to remember your UI theme, tool preferences, and your Consent Mode v2 decision (<span className="font-mono">apex_consent_mode_v2</span>).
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
            To keep {BUSINESS_DETAILS.siteName} free to access, we integrate {BUSINESS_DETAILS.adNetwork} in compliance with Google Consent Mode v2 and Google Privacy &amp; Messaging.
          </p>
          <ul className="list-disc pl-5 space-y-2 text-zinc-400">
            <li>
              <span className="text-white font-semibold">Default Denied Signals:</span> Before any Google advertising or measurement scripts activate, <span className="font-mono">ad_storage</span>, <span className="font-mono">ad_user_data</span>, <span className="font-mono">ad_personalization</span>, and <span className="font-mono">analytics_storage</span> default to <span className="font-mono text-white">denied</span>.
            </li>
            <li>
              <span className="text-white font-semibold">Google Advertising Cookies:</span> When advertising consent is granted, Google and its certified partners may use cookies or local identifiers to serve and measure advertisements on {BUSINESS_DETAILS.domain}.
            </li>
            <li>
              <span className="text-white font-semibold">Manage Consent Anytime:</span> You can update or revoke your consent choices at any time using Cookie Settings below, or manage Google ad personalization at{' '}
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
      label: '3. Analytics & Hosting Access Logs',
      icon: Eye,
      content: (
        <div className="space-y-4 font-sans text-sm text-zinc-300 leading-relaxed">
          <p>
            Our static infrastructure ({BUSINESS_DETAILS.hostingProvider}) handles standard HTTP delivery and security filtering.
          </p>
          <ul className="list-disc pl-5 space-y-2 text-zinc-400">
            <li>
              <span className="text-white font-semibold">Consent-Gated Analytics:</span> Usage metrics via {BUSINESS_DETAILS.analyticsTool} are restricted to high-level interaction events (<span className="font-mono">tool_start</span>, <span className="font-mono">tool_complete</span>, <span className="font-mono">affiliate_click</span>) without logging file contents, tool outputs, or personal credentials.
            </li>
            <li>
              <span className="text-white font-semibold">Edge Delivery Logs:</span> Standard network metadata (such as browser user-agent, request timestamps, and edge security checks) is processed solely for reliability and abuse prevention.
            </li>
            <li>
              <span className="text-white font-semibold">Public Network Tools:</span> When using diagnostic network tools (such as What Is My IP or DNS lookup), your browser communicates with public resolver/IP endpoints solely to display the requested diagnostic result.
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
            We respect regional data protection regulations including the EEA/UK GDPR, Swiss FADP, and US state privacy laws (such as CCPA/CPRA):
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
            <div className="p-3 bg-zinc-950 border border-zinc-900 rounded-lg">
              <h5 className="font-heading text-xs font-extrabold text-white uppercase tracking-wider mb-1">EEA, UK &amp; Swiss Rights</h5>
              <p className="text-xs text-zinc-400 leading-relaxed">
                You have the right to withdraw consent, request access or deletion of any personal information emailed to us, and clear browser storage in your browser settings at any time.
              </p>
            </div>
            <div className="p-3 bg-zinc-950 border border-zinc-900 rounded-lg">
              <h5 className="font-heading text-xs font-extrabold text-white uppercase tracking-wider mb-1">US State Privacy Rights</h5>
              <p className="text-xs text-zinc-400 leading-relaxed">
                {BUSINESS_DETAILS.legalEntity} does not sell personal files or user-input data. You can opt out of personalized advertising cookies at any time through Cookie Settings.
              </p>
            </div>
          </div>
          <p className="text-xs text-zinc-500 font-mono mt-2">
            Children&apos;s Privacy (COPPA): {BUSINESS_DETAILS.siteName} is not intended for children under 13, and we do not knowingly collect personal data from minors.
          </p>
        </div>
      )
    },
    {
      id: 'contact',
      label: '5. Privacy Contact & Governance',
      icon: ShieldCheck,
      content: (
        <div className="space-y-4 font-sans text-sm text-zinc-300 leading-relaxed">
          <p>
            If you have privacy questions, data rights requests, or compliance inquiries regarding {BUSINESS_DETAILS.domain}, contact our publisher privacy contact directly:
          </p>
          <div className="p-4 rounded-xl bg-gradient-to-r from-brand/10 to-transparent border border-brand/20 my-2">
            <div className="flex flex-col gap-1">
              <span className="text-xs text-zinc-500 font-mono">PUBLISHER &amp; DATA CONTROLLER:</span>
              <span className="text-sm font-bold text-white uppercase tracking-wide">{BUSINESS_DETAILS.legalEntity} ({BUSINESS_DETAILS.country})</span>
              <span className="text-xs text-zinc-500 font-mono mt-1">PRIVACY CONTACT EMAIL:</span>
              <a href={`mailto:${BUSINESS_DETAILS.contactEmail}`} className="text-brand hover:underline font-mono text-sm">
                {BUSINESS_DETAILS.contactEmail}
              </a>
              <span className="text-xs text-zinc-500 font-mono mt-1">PRIMARY DOMAIN:</span>
              <span className="text-xs text-white font-mono">{BUSINESS_DETAILS.fullDomainUrl}</span>
            </div>
          </div>
        </div>
      )
    }
  ];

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
            <p className="font-mono text-xs text-zinc-500 leading-normal">
              LAST UPDATED: {BUSINESS_DETAILS.lastUpdatedDate.toUpperCase()} &bull; {BUSINESS_DETAILS.legalEntity.toUpperCase()} &bull; {BUSINESS_DETAILS.domain.toUpperCase()}
            </p>
          </div>

          <div className="flex gap-2 shrink-0 max-sm:grid max-sm:grid-cols-2">
            <div className="p-2.5 bg-zinc-950 border border-zinc-900 rounded-xl text-center">
              <div className="font-sans text-xs text-zinc-500 font-bold uppercase tracking-wider">PROCESSING</div>
              <div className="font-mono text-xs text-emerald-400 font-extrabold">CLIENT-SIDE</div>
            </div>
            <button
              type="button"
              onClick={openCookieSettings}
              className="p-2.5 bg-zinc-950 border border-zinc-900 hover:border-brand/40 rounded-xl text-center transition-colors cursor-pointer"
            >
              <div className="font-sans text-xs text-zinc-500 font-bold uppercase tracking-wider">CONSENT</div>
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
              <p className="text-[10px] text-zinc-500 leading-snug">{stamp.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Main layout container with sidebar sections */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Navigation columns */}
        <div className="lg:col-span-4 space-y-2">
          {sections.map((sec) => {
            const Icon = sec.icon;
            const isSelected = activeSection === sec.id;
            return (
              <button
                key={sec.id}
                onClick={() => setActiveSection(sec.id)}
                className={`w-full text-left p-3.5 rounded-xl border font-heading text-xs font-extrabold tracking-wider transition-all duration-300 flex items-center gap-3 cursor-pointer ${
                  isSelected
                    ? 'bg-brand/10 border-brand text-brand shadow-[0_0_15px_var(--theme-glow)]'
                    : 'bg-[#09090d]/80 border-zinc-900/60 text-zinc-400 hover:text-zinc-200 hover:border-zinc-800'
                }`}
              >
                <div className={`p-1.5 rounded-lg ${isSelected ? 'bg-brand/10 text-brand' : 'bg-zinc-950 text-zinc-600'}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <span>{sec.label.split('.')[1].trim()}</span>
              </button>
            );
          })}
        </div>

        {/* Display panels */}
        <div className="lg:col-span-8">
          <div className="beveled-panel bg-[#09090d]/95 p-6 md:p-8 border-brand-border/40 shadow-xl min-h-[380px]">
            {sections.map((sec) => {
              if (sec.id !== activeSection) return null;
              return (
                <div key={sec.id} className="space-y-4">
                  <div className="flex items-center gap-3.5 pb-4 border-b border-brand-border/20 mb-4">
                    <div className="w-8 h-8 rounded-lg bg-brand/10 flex items-center justify-center text-brand leading-none">
                      <sec.icon className="w-4.5 h-4.5" />
                    </div>
                    <h3 className="font-heading text-sm md:text-base font-extrabold text-white tracking-wider uppercase">
                      {sec.label}
                    </h3>
                  </div>
                  {sec.content}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Footer reassurance banner */}
      <div className="p-4 rounded-xl bg-zinc-950/60 border border-zinc-900 hover:border-brand-border/30 text-center flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-zinc-500 font-sans">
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
