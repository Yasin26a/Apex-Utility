import React, { useState } from 'react';
import { BookOpen, Search, Clock, ArrowRight, FileCode, User } from 'lucide-react';
import { ActiveTab } from '../types';
import { AT_LEAST_20_ARTICLES, Article as CoreArticle } from '../data/articles';
import { BUSINESS_DETAILS } from '../config/businessDetails';

export interface Article {
  id: string;
  title: string;
  excerpt: string;
  topic: string;
  icon: typeof BookOpen;
  readTime: string;
  date: string;
  author: string;
  role: string;
  relatedTool: ActiveTab;
  tags: string[];
  content: React.ReactNode;
  image?: string;
}

interface GuidesProps {
  onTabChange: (tab: ActiveTab) => void;
}

export default function Guides({ onTabChange }: GuidesProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedArticleId, setSelectedArticleId] = useState<string | null>(null);

  const filteredArticles = AT_LEAST_20_ARTICLES.filter((art) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      art.title.toLowerCase().includes(q) ||
      art.summary.toLowerCase().includes(q) ||
      art.category.toLowerCase().includes(q)
    );
  });

  const activeArticle: CoreArticle | null = selectedArticleId
    ? AT_LEAST_20_ARTICLES.find((a) => a.id === selectedArticleId) || null
    : null;

  if (activeArticle) {
    const authorName = activeArticle.authorName || BUSINESS_DETAILS.maintainerName;
    const authorRole = activeArticle.authorRole || BUSINESS_DETAILS.maintainerRole;

    return (
      <div className="space-y-6 text-slate-100">
        <button
          onClick={() => setSelectedArticleId(null)}
          className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs font-semibold text-slate-300 hover:text-white cursor-pointer"
        >
          Back to Technical Guides
        </button>

        <article className="bg-slate-950 border border-slate-800 rounded-2xl p-6 space-y-5">
          <div className="space-y-2 border-b border-slate-800 pb-4">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-rose-400">
              {activeArticle.category}
            </span>
            <h1 className="text-2xl font-extrabold text-white">{activeArticle.title}</h1>
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 font-mono">
              <span className="inline-flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-rose-400" />
                By{' '}
                <a
                  href="/about-us"
                  onClick={(e) => {
                    e.preventDefault();
                    onTabChange('about-us');
                  }}
                  className="text-slate-200 hover:text-rose-400 underline font-semibold"
                >
                  {authorName}
                </a>
                <span>({authorRole})</span>
              </span>
              <span>{activeArticle.publishDate}</span>
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-rose-400" />
                {activeArticle.readTime}
              </span>
              <span>{activeArticle.wordCount} words</span>
            </div>
            <p className="text-sm text-slate-300 pt-2">{activeArticle.summary}</p>
          </div>

          <div className="space-y-4 text-sm text-slate-300 leading-relaxed">
            {activeArticle.content.map((block, idx) => {
              const trimmed = block.trim();
              if (trimmed.startsWith('### ')) {
                return (
                  <h2 key={idx} className="text-lg font-bold text-white pt-3">
                    {trimmed.slice(4)}
                  </h2>
                );
              }
              if (trimmed.startsWith('```')) {
                const code = trimmed.replace(/^```[a-zA-Z0-9]*\n?/, '').replace(/\n?```$/, '');
                return (
                  <pre
                    key={idx}
                    className="p-4 bg-black rounded-xl border border-slate-800 overflow-x-auto text-xs font-mono text-rose-300"
                  >
                    <code>{code}</code>
                  </pre>
                );
              }
              return <p key={idx}>{trimmed}</p>;
            })}
          </div>

          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
            <div className="text-xs font-bold text-white uppercase tracking-wider">
              About the Author &mdash; {authorName}
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              {BUSINESS_DETAILS.authorBio}
            </p>
            <a
              href="/about-us"
              onClick={(e) => {
                e.preventDefault();
                onTabChange('about-us');
              }}
              className="inline-flex items-center gap-1 text-xs font-semibold text-sky-400 hover:text-sky-300 underline"
            >
              Read more about {BUSINESS_DETAILS.brandName} &amp; maintainer standards <ArrowRight className="w-3 h-3" />
            </a>
          </div>

          {activeArticle.relatedTools && activeArticle.relatedTools.length > 0 && (
            <div className="pt-4 border-t border-slate-800 flex flex-wrap gap-2">
              {activeArticle.relatedTools.map((tool) => (
                <button
                  key={tool.slug}
                  onClick={() => onTabChange(tool.slug)}
                  className="px-3.5 py-2 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-xs font-bold text-rose-300 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <FileCode className="w-3.5 h-3.5" />
                  Open {tool.label}
                </button>
              ))}
            </div>
          )}
        </article>
      </div>
    );
  }

  return (
    <div className="space-y-6 text-slate-100">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Technical Guides</h1>
          <p className="text-xs text-slate-400">
            Step-by-step workflows matched to our browser utilities.
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter guides..."
            className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-9 pr-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-rose-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredArticles.map((art) => (
          <button
            key={art.id}
            onClick={() => setSelectedArticleId(art.id)}
            className="text-left p-5 rounded-xl bg-slate-950 border border-slate-800 hover:border-rose-500/40 transition-colors space-y-2.5 cursor-pointer"
          >
            <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
              <span className="text-rose-400 font-bold uppercase">{art.category}</span>
              <span>{art.readTime}</span>
            </div>
            <h2 className="text-base font-bold text-white">{art.title}</h2>
            <p className="text-xs text-slate-400 line-clamp-3">{art.summary}</p>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-400 pt-1">
              Read Guide <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
