import React, { useState } from 'react';
import { ActiveTab } from '../types';
import { getLandingPageConfig } from '../utils/seoLandingPages';
import { getToolDeepDive } from '../utils/toolDescriptions';
import { getRelatedGuideForTool } from '../utils/guideMapping';
import AdSlot from './AdSlot';
import { HelpCircle, ChevronRight, BookOpen, Layers, Sparkles, ExternalLink, ArrowRight } from 'lucide-react';

interface ToolLandingIslandProps {
  toolId: ActiveTab;
  onTabChange?: (tab: ActiveTab) => void;
  onOpenGuide?: (guideId: string) => void;
}

const NETWORK_TOOL_IDS = new Set<ActiveTab>([
  'internet-speed-test',
  'network-tools',
  'ping-test',
  'what-is-my-ip',
  'dns-test',
  'ip-location',
  'redirect-auditor',
  'rest-playpen'
]);

const AI_TOOL_IDS = new Set<ActiveTab>([
  'ai-writer',
  'ai-transcriber',
  'content-planner',
  'content-gap',
  'keyword-cluster',
  'social-hooks',
  'code-explainer',
  'alt-text-generator'
]);

export default function ToolLandingIsland({ toolId, onTabChange, onOpenGuide }: ToolLandingIslandProps) {
  const config = getLandingPageConfig(toolId);
  const deepDive = getToolDeepDive(toolId, config);
  const relatedGuide = getRelatedGuideForTool(toolId);
  const [openFaqs, setOpenFaqs] = useState<Record<number, boolean>>({ 0: true });

  const toggleFaq = (index: number) => {
    setOpenFaqs(prev => ({ ...prev, [index]: !prev[index] }));
  };

  const executionSummary = NETWORK_TOOL_IDS.has(toolId)
    ? { mode: 'Live Browser & Edge Endpoint Requests', privacy: 'No File Storage — Sends Only Requested Query Target' }
    : AI_TOOL_IDS.has(toolId)
    ? { mode: 'AI Prompt Processing via Secure Proxy', privacy: 'On-Demand Generation — Review Output Before Publishing' }
    : { mode: 'Client-Side Browser Memory / Web APIs', privacy: 'Local File Processing — Zero Document Storage' };

  return (
    <article
      className="mt-16 border-t border-brand-border/30 pt-12 max-w-4xl mx-auto space-y-12 text-zinc-300 font-sans leading-relaxed pb-8"
      id={`landing-seo-island-${toolId}`}
    >
      {/* Semantic Section Header */}
      <div className="space-y-3.5 text-center">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-brand/5 border border-brand/20 text-[10px] font-mono tracking-widest text-brand uppercase">
          <Sparkles className="w-3 h-3 text-brand" />
          <span>Usage Guide &amp; Reference</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-heading font-medium tracking-tight text-white leading-tight">
          {config.headline}
        </h2>
        <p className="text-sm text-zinc-400 font-sans max-w-2xl mx-auto">
          {config.subheadline} &mdash; <span className="text-zinc-500">{deepDive.subtitle}</span>
        </p>
      </div>

      {/* Grid containing Overview & Highlights */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-brand shrink-0" />
            <h3 className="font-heading text-[12px] uppercase tracking-wider font-bold text-zinc-200">
              How It Works &amp; Practical Overview
            </h3>
          </div>

          <div className="space-y-3.5 text-xs text-zinc-400 leading-relaxed">
            {deepDive.paragraphs.map((p, idx) => (
              <p key={idx}>
                {p}
              </p>
            ))}
          </div>

          <div className="p-3.5 rounded-xl bg-zinc-950/60 border border-zinc-900/60 font-mono text-[10px] text-zinc-400 space-y-1.5 shadow-inner">
            <div><span className="text-brand font-semibold">Execution Mode:</span> {executionSummary.mode}</div>
            <div><span className="text-brand font-semibold">Data Handling:</span> {executionSummary.privacy}</div>
          </div>
        </div>

        {/* Key Capabilities */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-brand shrink-0" />
            <h3 className="font-heading text-[12px] uppercase tracking-wider font-bold text-zinc-200">
              Key Capabilities
            </h3>
          </div>
          <ul className="space-y-3">
            {config.benefits.map((benefit, idx) => {
              const colonIdx = benefit.indexOf(': ');
              const title = colonIdx > -1 ? benefit.slice(0, colonIdx) : benefit;
              const desc = colonIdx > -1 ? benefit.slice(colonIdx + 2) : '';
              return (
                <li key={idx} className="flex gap-2.5 text-xs text-zinc-400 items-start">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand/80 shrink-0 mt-1.5" />
                  <span>
                    <strong className="text-zinc-200">{title}</strong>{desc ? `: ${desc}` : ''}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {/* Step-by-Step Instructions */}
      <div className="beveled-panel bg-zinc-950/20 p-5 rounded-lg border-brand-border/40 space-y-4">
        <h3 className="font-heading text-[12px] uppercase tracking-wider font-bold text-zinc-200">
          Step-by-Step Instructions
        </h3>
        <ol className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {config.howToSteps.map((step, idx) => (
            <li key={idx} className="space-y-1.5 flex flex-col">
              <span className="font-mono text-[10px] text-brand/80 font-bold border-b border-brand-border/30 pb-0.5 max-w-max">
                STEP 0{idx + 1}
              </span>
              <p className="text-xs text-zinc-400 leading-relaxed">
                {step}
              </p>
            </li>
          ))}
        </ol>
      </div>

      {/* Consent-Gated Ad Slot Below Main Instructions */}
      <div className="my-6">
        <AdSlot
          variant="in-content"
          className="rounded-xl"
        />
      </div>

      {/* Schema.org Compliant FAQ Section */}
      <div
        className="space-y-4"
        itemScope
        itemType="https://schema.org/FAQPage"
      >
        <div className="flex items-center gap-2">
          <HelpCircle className="w-4 h-4 text-brand shrink-0" />
          <h3 className="font-heading text-[12px] uppercase tracking-wider font-bold text-zinc-200">
            Frequently Asked Questions
          </h3>
        </div>

        <div className="space-y-2">
          {config.faqs.map((faq, idx) => {
            const isOpen = !!openFaqs[idx];
            return (
              <div
                key={idx}
                itemProp="mainEntity"
                itemScope
                itemType="https://schema.org/Question"
                className="border border-zinc-900/60 rounded overflow-hidden transition-all bg-zinc-950/20"
              >
                <button
                  type="button"
                  onClick={() => toggleFaq(idx)}
                  className="w-full p-3 text-left flex justify-between items-center transition-colors hover:bg-zinc-950/60 cursor-pointer"
                >
                  <span itemProp="name" className="text-xs font-semibold text-zinc-200 pr-4">
                    {faq.question}
                  </span>
                  <ChevronRight
                    className={`w-3.5 h-3.5 text-zinc-500 transition-transform duration-300 shrink-0 ${
                      isOpen ? 'rotate-90 text-brand' : ''
                    }`}
                  />
                </button>

                {isOpen && (
                  <div
                    itemProp="acceptedAnswer"
                    itemScope
                    itemType="https://schema.org/Answer"
                    className="p-3 bg-zinc-950/40 border-t border-zinc-900/50 text-xs text-zinc-400 leading-relaxed"
                  >
                    <p itemProp="text">
                      {faq.answer}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Related Guide Cross-Link */}
      <div className="p-5 rounded-xl border border-brand/25 bg-zinc-950/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-widest text-brand font-bold">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Related Guide &middot; {relatedGuide.readTime}</span>
          </div>
          <h3 className="text-sm sm:text-base font-bold text-white leading-snug">
            {relatedGuide.title}
          </h3>
          <p className="text-xs text-zinc-400 leading-relaxed max-w-2xl">
            {relatedGuide.summary}
          </p>
        </div>
        <a
          href={`/${relatedGuide.id}`}
          onClick={(e) => {
            if (onOpenGuide) {
              e.preventDefault();
              onOpenGuide(relatedGuide.id);
            }
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-brand/15 hover:bg-brand/25 border border-brand/30 text-white text-xs font-bold shrink-0 transition-colors"
        >
          <span>Related Guide</span>
          <ArrowRight className="w-3.5 h-3.5 text-brand" />
        </a>
      </div>

      {/* Related Tools Navigation */}
      {onTabChange && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded border border-zinc-900/40 bg-zinc-950/10">
          <span className="text-[10px] uppercase font-mono text-zinc-500 tracking-wider">
            Related browser utilities:
          </span>
          <div className="flex flex-wrap gap-2 justify-center">
            {config.relatedTools.map((related, idx) => (
              <a
                key={idx}
                href={`/${related.tab}`}
                onClick={(e) => {
                  e.preventDefault();
                  onTabChange(related.tab);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-[10px] font-mono border border-zinc-800 text-zinc-400 hover:text-brand hover:border-brand/40 bg-zinc-950 transition-all cursor-pointer"
              >
                <span>{related.label}</span>
                <ExternalLink className="w-2.5 h-2.5" />
              </a>
            ))}
          </div>
        </div>
      )}
    </article>
  );
}
