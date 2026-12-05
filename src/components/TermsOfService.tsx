import React, { useState } from 'react';
import { Gavel, Scale, AlertCircle, Ban, Sparkles, Globe } from 'lucide-react';
import { BUSINESS_DETAILS } from '../config/businessDetails';
import { ActiveTab } from '../types';

interface TermsOfServiceProps {
  onNavigateTab?: (tab: ActiveTab) => void;
}

export default function TermsOfService({ onNavigateTab }: TermsOfServiceProps) {
  const [activeTab, setActiveTab] = useState('acceptance');

  const tabs = [
    {
      id: 'acceptance',
      title: '1. Acceptance of Terms & Scope',
      icon: Gavel,
      content: (
        <div className="space-y-4 font-sans text-sm text-zinc-300 leading-relaxed">
          <p>
            By accessing or using the utilities and technical guides at <span className="text-brand font-bold">{BUSINESS_DETAILS.brandName}</span> (
            <span className="font-mono text-zinc-200 underline">{BUSINESS_DETAILS.fullDomainUrl}</span>), operated by{' '}
            <span className="text-white font-semibold">{BUSINESS_DETAILS.legalEntity}</span> ({BUSINESS_DETAILS.country}), you agree to be bound by these Terms of Service and applicable laws.
          </p>
          <p>
            If you do not agree with any part of these terms, please discontinue use of the website and its utilities.
          </p>
          <div className="p-3.5 bg-zinc-950/60 border border-zinc-900 rounded-lg text-xs leading-normal text-zinc-400">
            <span className="text-white font-extrabold block mb-1">ELIGIBILITY:</span>
            You must be at least 13 years old (or the minimum legal age in your jurisdiction) and legally able to form a binding agreement, or use the site with parental or guardian supervision.
          </div>
        </div>
      )
    },
    {
      id: 'calculations',
      title: '2. Browser Execution & Informational Estimates',
      icon: Sparkles,
      content: (
        <div className="space-y-4 font-sans text-sm text-zinc-300 leading-relaxed">
          <p>
            {BUSINESS_DETAILS.brandName} provides 73 free browser utilities covering PDF handling, image and media workflows, SEO diagnostics, network checks, and financial/developer calculators. You acknowledge that:
          </p>
          <ul className="list-disc pl-5 space-y-2 text-zinc-400">
            <li>
              <span className="text-white font-semibold">Local File Processing &amp; Backups:</span> Document, image, audio, video, and code-formatting utilities run in browser memory without permanent cloud storage. Always keep independent backups of important source files before converting, compressing, or redacting them.
            </li>
            <li>
              <span className="text-white font-semibold">Informational Estimates Only:</span> Calculators (including freelance tax retention, mortgage amortization, and SEO metrics) and network tools (including approximate IP geolocation and speed tests) provide informational estimates and do not constitute financial, tax, legal, or certified auditing advice.
            </li>
            <li>
              <span className="text-white font-semibold">Optional AI Outputs:</span> Text, transcription, or alt-text drafts produced by AI-assisted utilities should be reviewed and verified by you before publishing or relying on them.
            </li>
          </ul>
        </div>
      )
    },
    {
      id: 'prohibited',
      title: '3. Acceptable Use & Intellectual Property',
      icon: Ban,
      content: (
        <div className="space-y-4 font-sans text-sm text-zinc-300 leading-relaxed">
          <p>
            When using {BUSINESS_DETAILS.domain}, you agree not to:
          </p>
          <ul className="list-disc pl-5 space-y-2 text-zinc-400">
            <li>
              <span className="text-white font-semibold">Abuse Infrastructure:</span> Conduct automated scraping, denial-of-service attempts, ad-fraud clicking, or unauthorized framing of the platform.
            </li>
            <li>
              <span className="text-white font-semibold">Process Unlawful Material:</span> Use any utility in violation of copyright, trademark, privacy, or applicable local laws.
            </li>
            <li>
              <span className="text-white font-semibold">Ownership Rights:</span> The site interface, source code, original editorial guides, and branding of {BUSINESS_DETAILS.brandName} belong to {BUSINESS_DETAILS.legalEntity}. You retain full ownership of all files, documents, and outputs you process or export using our utilities.
            </li>
          </ul>
        </div>
      )
    },
    {
      id: 'disclaimer',
      title: '4. Disclaimer & Limitation of Liability',
      icon: AlertCircle,
      content: (
        <div className="space-y-4 font-sans text-sm text-zinc-300 leading-relaxed">
          <p className="font-mono text-xs text-brand font-extrabold uppercase">
            SECTION 4: &ldquo;AS IS&rdquo; SERVICE DISCLAIMER
          </p>
          <p className="text-xs text-zinc-400 leading-relaxed bg-zinc-950 p-4 border border-zinc-900 rounded-lg uppercase">
            THE TOOLS, GUIDES, CALCULATORS, AND DIAGNOSTICS ON {BUSINESS_DETAILS.domain} ARE PROVIDED ON AN &ldquo;AS IS&rdquo; AND &ldquo;AS AVAILABLE&rdquo; BASIS WITHOUT WARRANTIES OF ANY KIND, EXPRESS OR IMPLIED. TO THE FULLEST EXTENT PERMITTED BY APPLICABLE LAW IN THE {BUSINESS_DETAILS.country}, {BUSINESS_DETAILS.legalEntity} SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, OR CONSEQUENTIAL DAMAGES, DATA LOSS, OR INTERRUPTIONS ARISING FROM YOUR USE OF THIS SITE.
          </p>
          <p>
            Always inspect critical redacted, converted, or compressed files and verify financial calculations before relying on them in legal or commercial workflows.
          </p>
        </div>
      )
    },
    {
      id: 'governance',
      title: '5. Advertising, External Links & Governing Law',
      icon: Globe,
      content: (
        <div className="space-y-4 font-sans text-sm text-zinc-300 leading-relaxed">
          <ul className="list-disc pl-5 space-y-2 text-zinc-400">
            <li>
              <span className="text-white font-semibold">Advertising &amp; Affiliate Disclosures:</span> Free access to {BUSINESS_DETAILS.domain} is supported by {BUSINESS_DETAILS.adNetwork} and clearly labeled affiliate recommendations. Ad personalization respects your choices under our{' '}
              {onNavigateTab ? (
                <button type="button" onClick={() => onNavigateTab('privacy-policy')} className="text-brand hover:underline cursor-pointer">
                  Privacy Policy
                </button>
              ) : (
                'Privacy Policy'
              )}{' '}
              and Cookie Settings.
            </li>
            <li>
              <span className="text-white font-semibold">Third-Party Services:</span> Public diagnostic endpoints (such as DNS resolvers and IP lookup feeds) and external reference links are operated by independent providers; {BUSINESS_DETAILS.legalEntity} is not responsible for third-party availability or external site policies.
            </li>
            <li>
              <span className="text-white font-semibold">Governing Law &amp; Updates:</span> These Terms are governed by the laws of the {BUSINESS_DETAILS.country}, without regard to conflict-of-law principles. We may update these Terms from time to time by revising the Last Updated date on this page.
            </li>
          </ul>
        </div>
      )
    }
  ];

  const handleJumpToTab = (id: string) => {
    setActiveTab(id);
    const el = document.getElementById(`terms-section-${id}`);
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
            <div className="inline-flex items-center gap-2 bg-brand/10 border border-brand/35 text-brand px-3 py-1 rounded-full text-[10px] font-mono uppercase tracking-wider font-extrabold">
              <Scale className="w-3.5 h-3.5" />
              <span>Service Terms &amp; Disclosures</span>
            </div>
            <h1 className="font-heading text-2xl md:text-3xl font-black tracking-wider uppercase bg-clip-text text-white">
              Terms of Service
            </h1>
            <p className="font-mono text-xs text-zinc-400 leading-normal">
              EFFECTIVE: {BUSINESS_DETAILS.effectiveDate.toUpperCase()} &bull; LAST UPDATED: {BUSINESS_DETAILS.lastUpdatedDate.toUpperCase()} &bull; {BUSINESS_DETAILS.domain.toUpperCase()}
            </p>
          </div>

          <div className="flex flex-col text-right max-md:text-left">
            <span className="text-[10px] text-zinc-400 font-mono uppercase">OPERATOR</span>
            <span className="text-sm font-extrabold text-white font-sans uppercase">{BUSINESS_DETAILS.legalEntity}</span>
          </div>
        </div>
      </div>

      {/* Sticky Table of Contents + full Terms rendered in DOM */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <nav aria-label="Terms of Service Sections" className="lg:col-span-4 space-y-2 lg:sticky lg:top-6">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleJumpToTab(tab.id)}
                className={`w-full text-left p-3.5 rounded-xl border font-heading text-xs font-extrabold tracking-wider transition-all duration-300 flex items-center gap-3 cursor-pointer ${
                  isSelected
                    ? 'bg-brand/10 border-brand text-brand shadow-[0_0_15px_var(--theme-glow)]'
                    : 'bg-[#09090d]/80 border-zinc-900/60 text-zinc-400 hover:text-zinc-200 hover:border-zinc-800'
                }`}
              >
                <div className={`p-1.5 rounded-lg ${isSelected ? 'bg-brand/10 text-brand' : 'bg-zinc-950 text-zinc-500'}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <span>{tab.title}</span>
              </button>
            );
          })}
        </nav>

        <div className="lg:col-span-8 space-y-6">
          {tabs.map((tab) => (
            <section
              key={tab.id}
              id={`terms-section-${tab.id}`}
              onMouseEnter={() => setActiveTab(tab.id)}
              className={`beveled-panel bg-[#09090d]/95 p-6 md:p-8 shadow-xl transition-colors ${
                activeTab === tab.id ? 'border-brand/50' : 'border-brand-border/40'
              }`}
            >
              <div className="flex items-center gap-3 pb-4 border-b border-brand-border/20 mb-4">
                <tab.icon className="w-5 h-5 text-brand shrink-0" />
                <h2 className="font-heading text-sm md:text-base font-extrabold text-white tracking-wider uppercase">
                  {tab.title}
                </h2>
              </div>
              {tab.content}
            </section>
          ))}
        </div>
      </div>

      {/* Compliance stamp info bar */}
      <div className="p-4 rounded-xl bg-zinc-950/60 border border-zinc-900 text-center text-[11px] text-zinc-400 font-mono">
        {BUSINESS_DETAILS.legalEntity} ({BUSINESS_DETAILS.country}) may update or discontinue free browser utilities at any time. Questions:{' '}
        <a href={`mailto:${BUSINESS_DETAILS.contactEmail}`} className="text-brand hover:underline">
          {BUSINESS_DETAILS.contactEmail}
        </a>.
      </div>
    </div>
  );
}
