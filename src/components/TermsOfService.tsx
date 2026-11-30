import React, { useState } from 'react';
import { Gavel, Scale, AlertCircle, Ban, Sparkles } from 'lucide-react';
import { BUSINESS_DETAILS } from '../config/businessDetails';

export default function TermsOfService() {
  const [activeTab, setActiveTab] = useState('acceptance');

  const tabs = [
    {
      id: 'acceptance',
      title: '1. Acceptance of Terms & Scope',
      icon: Gavel,
      content: (
        <div className="space-y-4 font-sans text-sm text-zinc-300 leading-relaxed">
          <p>
            By accessing or using the tools and guides available at <span className="text-brand font-bold">{BUSINESS_DETAILS.brandName}</span> (
            <span className="font-mono text-zinc-200 underline">{BUSINESS_DETAILS.fullDomainUrl}</span>), operated by{' '}
            <span className="text-white font-semibold">{BUSINESS_DETAILS.legalEntity}</span> ({BUSINESS_DETAILS.country}), you agree to be bound by these Terms of Service and applicable laws.
          </p>
          <p>
            If you do not accept these terms, please discontinue use of the website and its client-side utilities.
          </p>
          <div className="p-3.5 bg-zinc-950/60 border border-zinc-900 rounded-lg text-xs leading-normal text-zinc-400">
            <span className="text-white font-extrabold block mb-1">ELIGIBILITY:</span>
            You must be of legal age to form a binding agreement in your jurisdiction or use the site with parental or guardian supervision.
          </div>
        </div>
      )
    },
    {
      id: 'calculations',
      title: '2. Client-Side Processing & Tool Estimates',
      icon: Sparkles,
      content: (
        <div className="space-y-4 font-sans text-sm text-zinc-300 leading-relaxed">
          <p>
            {BUSINESS_DETAILS.siteName} provides free browser-based utilities for productivity, document processing, SEO diagnostics, and creator calculations. You acknowledge that:
          </p>
          <ul className="list-disc pl-5 space-y-2 text-zinc-400">
            <li>
              <span className="text-white font-semibold">Local Browser Execution:</span> File transformations and utility calculations run inside your browser session. You are responsible for keeping independent backups of important documents.
            </li>
            <li>
              <span className="text-white font-semibold">Informational Estimates:</span> Calculators (including earnings, tax, loan, and SEO metrics) and network diagnostics (including approximate IP geolocation) provide informational estimates and do not constitute financial, legal, or certified auditing advice.
            </li>
            <li>
              <span className="text-white font-semibold">Local Preferences:</span> Theme and consent preferences are stored in your browser&apos;s local storage and can be cleared via your browser controls at any time.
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
              <span className="text-white font-semibold">Abuse Infrastructure:</span> Conduct automated scraping, denial-of-service attempts, or unauthorized framing of the platform.
            </li>
            <li>
              <span className="text-white font-semibold">Process Unlawful Content:</span> Use conversion or hosting workflows in violation of copyright, privacy, or applicable local laws.
            </li>
            <li>
              <span className="text-white font-semibold">Site Intellectual Property:</span> The source code, interface design, original editorial guides, and branding of {BUSINESS_DETAILS.brandName} belong to {BUSINESS_DETAILS.legalEntity}. You retain full ownership of files and outputs you create or convert using the utilities.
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
            Always verify critical converted files, legal disclosures, or financial calculations before relying on them in production workflows.
          </p>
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
            <div className="inline-flex items-center gap-2 bg-brand/10 border border-brand/35 text-brand px-3 py-1 rounded-full text-[10px] font-mono uppercase tracking-wider font-extrabold">
              <Scale className="w-3.5 h-3.5" />
              <span>Service Terms &amp; Disclosures</span>
            </div>
            <h1 className="font-heading text-2xl md:text-3xl font-black tracking-wider uppercase bg-clip-text text-white">
              Terms of Service
            </h1>
            <p className="font-mono text-xs text-zinc-500 leading-normal">
              EFFECTIVE: {BUSINESS_DETAILS.effectiveDate.toUpperCase()} &bull; LAST UPDATED: {BUSINESS_DETAILS.lastUpdatedDate.toUpperCase()} &bull; {BUSINESS_DETAILS.domain.toUpperCase()}
            </p>
          </div>

          <div className="flex flex-col text-right max-md:text-left">
            <span className="text-[10px] text-zinc-500 font-mono uppercase">OPERATOR</span>
            <span className="text-sm font-extrabold text-white font-sans uppercase">{BUSINESS_DETAILS.legalEntity}</span>
          </div>
        </div>
      </div>

      {/* Workspace Selector Block */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Navigation Sidebar */}
        <div className="lg:col-span-4 space-y-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full text-left p-3.5 rounded-xl border font-heading text-xs font-extrabold tracking-wider transition-all duration-300 flex items-center gap-3 cursor-pointer ${
                  isSelected
                    ? 'bg-brand/10 border-brand text-brand shadow-[0_0_15px_var(--theme-glow)]'
                    : 'bg-[#09090d]/80 border-zinc-900/60 text-zinc-400 hover:text-zinc-200 hover:border-zinc-800'
                }`}
              >
                <div className={`p-1.5 rounded-lg ${isSelected ? 'bg-brand/10 text-brand' : 'bg-zinc-950 text-zinc-600'}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <span>{tab.title.split('.')[1].trim()}</span>
              </button>
            );
          })}
        </div>

        {/* Content reader terminal */}
        <div className="lg:col-span-8">
          <div className="beveled-panel bg-[#09090d]/95 p-6 md:p-8 border-brand-border/40 shadow-xl min-h-[350px]">
            {tabs.map((tab) => {
              if (tab.id !== activeTab) return null;
              return (
                <div key={tab.id} className="space-y-4">
                  <div className="flex items-center gap-3 pb-4 border-b border-brand-border/20 mb-4">
                    <tab.icon className="w-5 h-5 text-brand" />
                    <h3 className="font-heading text-sm md:text-base font-extrabold text-white tracking-wider uppercase">
                      {tab.title}
                    </h3>
                  </div>
                  {tab.content}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Compliance stamp info bar */}
      <div className="p-4 rounded-xl bg-zinc-950/60 border border-zinc-900 text-center text-[10px] text-zinc-500 font-mono">
        {BUSINESS_DETAILS.legalEntity} ({BUSINESS_DETAILS.country}) reserves the right to update or discontinue free browser utilities at any time. Questions:{' '}
        <a href={`mailto:${BUSINESS_DETAILS.contactEmail}`} className="text-brand hover:underline">
          {BUSINESS_DETAILS.contactEmail}
        </a>.
      </div>
    </div>
  );
}
