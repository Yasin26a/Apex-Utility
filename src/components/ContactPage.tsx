import React, { useState, useEffect } from 'react';
import {
  Mail, MessageSquare, Send, CheckCircle2, ShieldCheck,
  Clock, Globe, Copy, Check, ChevronDown, ChevronUp,
  HelpCircle, ChevronRight, AlertCircle, Building2, Lock
} from 'lucide-react';
import { BUSINESS_DETAILS } from '../config/businessDetails';
import { ActiveTab } from '../types';

interface ContactPageProps {
  onNavigateTab?: (tab: ActiveTab) => void;
}

const INQUIRY_LABELS: Record<string, string> = {
  general: 'General Inquiry',
  support: 'Technical Support & Bug Report',
  feature: 'Feature & Tool Request',
  licensing: 'Partnerships & Licensing',
  privacy: 'Security & Privacy Compliance'
};

export function ContactPage({ onNavigateTab }: ContactPageProps) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    inquiryType: 'general',
    subject: '',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState<string | null>(null);
  const [copiedMessage, setCopiedMessage] = useState(false);
  const [openFaq, setOpenFaq] = useState<Record<number, boolean>>({ 0: true });

  const toggleFaq = (idx: number) => {
    setOpenFaq(prev => ({ ...prev, [idx]: !prev[idx] }));
  };

  const copyEmail = (email: string) => {
    navigator.clipboard?.writeText(email);
    setCopiedEmail(email);
    setTimeout(() => setCopiedEmail(null), 2000);
  };

  const buildFormattedBody = () => {
    const categoryLabel = INQUIRY_LABELS[formData.inquiryType] || formData.inquiryType;
    return [
      `Name: ${formData.name.trim()}`,
      `Reply Email: ${formData.email.trim()}`,
      `Category: ${categoryLabel}`,
      `Subject: ${formData.subject.trim() || categoryLabel}`,
      '',
      formData.message.trim()
    ].join('\n');
  };

  const buildMailtoHref = () => {
    const categoryLabel = INQUIRY_LABELS[formData.inquiryType] || formData.inquiryType;
    const subjectLine = `[${BUSINESS_DETAILS.siteName}] ${formData.subject.trim() || categoryLabel}`;
    return `mailto:${BUSINESS_DETAILS.contactEmail}?subject=${encodeURIComponent(subjectLine)}&body=${encodeURIComponent(buildFormattedBody())}`;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      setErrorMessage('Please fill in your name, email address, and message.');
      return;
    }

    if (!formData.email.includes('@') || !formData.email.includes('.')) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }

    setSubmitted(true);
    window.location.href = buildMailtoHref();
  };

  const handleCopyInquiry = () => {
    const fullCopy = `To: ${BUSINESS_DETAILS.contactEmail}\n${buildFormattedBody()}`;
    navigator.clipboard?.writeText(fullCopy).then(() => {
      setCopiedMessage(true);
      setTimeout(() => setCopiedMessage(false), 2500);
    }).catch(() => {});
  };

  // Structured Data (JSON-LD) for ContactPage
  useEffect(() => {
    const contactSchema = {
      '@context': 'https://schema.org',
      '@type': 'ContactPage',
      name: `Contact ${BUSINESS_DETAILS.brandName}`,
      description: `Official contact portal for ${BUSINESS_DETAILS.brandName} (${BUSINESS_DETAILS.legalEntity}). Reach our team for technical support, feature requests, and privacy inquiries.`,
      url: `${BUSINESS_DETAILS.fullDomainUrl}/contact`,
      mainEntity: {
        '@type': 'Organization',
        name: BUSINESS_DETAILS.legalEntity,
        url: BUSINESS_DETAILS.fullDomainUrl,
        email: BUSINESS_DETAILS.contactEmail,
        contactPoint: [
          {
            '@type': 'ContactPoint',
            email: BUSINESS_DETAILS.contactEmail,
            contactType: 'Customer Support & Privacy Inquiries',
            availableLanguage: ['English']
          }
        ]
      }
    };

    const script = document.createElement('script');
    script.id = 'jsonld-contact-page';
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(contactSchema);
    document.head.appendChild(script);

    return () => {
      const el = document.getElementById('jsonld-contact-page');
      if (el) el.remove();
    };
  }, []);

  const faqs = [
    {
      q: `How quickly does the ${BUSINESS_DETAILS.brandName} team respond?`,
      a: 'Support and compliance emails are reviewed Monday through Friday. For bug reports, feature suggestions, and general questions, please allow 24 to 48 business hours for a reply.'
    },
    {
      q: 'What details should I include when reporting a tool bug?',
      a: 'Include the exact tool URL (for example, /compress-pdf or /internet-speed-test), your browser name and version, your operating system, and non-sensitive reproduction steps. Never attach confidential PDFs, passwords, or private keys to support emails.'
    },
    {
      q: 'Do you store or log form message contents on a server?',
      a: `No. This static application does not write contact submissions to a database. Clicking "Prepare Email" launches your default email client addressed to ${BUSINESS_DETAILS.contactEmail}, or you can copy the formatted draft directly.`
    },
    {
      q: 'How do I submit a DMCA, privacy, GDPR/CCPA, or security notice?',
      a: `Send complete details—including the specific page URL and description of your request—directly to ${BUSINESS_DETAILS.contactEmail} with "Privacy & Security" or "Compliance" in the subject line.`
    }
  ];

  return (
    <article className="max-w-5xl mx-auto space-y-10 pb-20 text-zinc-100">
      {/* Breadcrumb Navigation */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-zinc-400 pt-2">
        <button
          type="button"
          onClick={() => onNavigateTab && onNavigateTab('dashboard')}
          className="hover:text-white transition-colors cursor-pointer"
        >
          Home
        </button>
        <ChevronRight className="w-3.5 h-3.5 text-zinc-600" />
        <span className="text-zinc-200 font-semibold" aria-current="page">Contact Us</span>
      </nav>

      {/* Header */}
      <header className="space-y-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-950/60 border border-red-800/40 text-red-400 text-xs font-semibold uppercase tracking-wider">
            <Mail className="w-3.5 h-3.5" />
            Official Support Channel
          </span>
          <span className="text-zinc-600">&middot;</span>
          <span className="text-xs text-zinc-400">Response within 24–48 business hours</span>
          <span className="text-zinc-600">&middot;</span>
          <span className="text-xs text-emerald-400 font-medium">{BUSINESS_DETAILS.legalEntity}</span>
        </div>

        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-tight">
          Contact {BUSINESS_DETAILS.brandName}
        </h1>

        <p className="text-sm sm:text-base text-zinc-400 max-w-3xl leading-relaxed">
          Have questions regarding our browser utilities, privacy rights, advertising compliance, bug reports, or tool requests? Prepare an email draft or write directly to our publisher address below.
        </p>
      </header>

      {/* Main Grid: Form + Details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Contact Composer (Left Column, 7 cols) */}
        <section className="lg:col-span-7 bg-zinc-950 border border-zinc-800 rounded-3xl p-6 sm:p-8 shadow-2xl relative">
          <div className="flex items-center justify-between pb-6 border-b border-zinc-800/80 mb-6">
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-red-400" />
                <span>Compose Inquiry</span>
              </h2>
              <p className="text-xs text-zinc-400">All fields marked with an asterisk (*) are required.</p>
            </div>
            <span className="text-[10px] font-mono bg-zinc-900 border border-zinc-800 text-zinc-400 px-2 py-1 rounded-lg">
              Direct Email Composer
            </span>
          </div>

          {submitted ? (
            <div className="py-10 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-950/60 border border-emerald-500/40 text-emerald-400 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-white">Email Draft Prepared</h3>
              <p className="text-sm text-zinc-400 max-w-md mx-auto leading-relaxed">
                Thank you, <span className="font-semibold text-zinc-200">{formData.name}</span>. Your mail client was prompted to send your inquiry to{' '}
                <a href={buildMailtoHref()} className="text-emerald-400 font-mono text-xs bg-zinc-900 px-1.5 py-0.5 rounded underline">
                  {BUSINESS_DETAILS.contactEmail}
                </a>.
              </p>
              <p className="text-xs text-zinc-500">
                If your browser does not have a default mail handler configured, copy the formatted message below and send it from your email provider.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <a
                  href={buildMailtoHref()}
                  className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-semibold transition-colors inline-flex items-center gap-2"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Reopen Email Client</span>
                </a>
                <button
                  type="button"
                  onClick={handleCopyInquiry}
                  className="px-5 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-700 transition-colors text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
                >
                  {copiedMessage ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedMessage ? 'Inquiry Copied' : 'Copy Inquiry Text'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setFormData({ name: '', email: '', inquiryType: 'general', subject: '', message: '' });
                  }}
                  className="px-5 py-2.5 rounded-xl bg-zinc-950 hover:bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800 transition-colors text-xs font-semibold cursor-pointer"
                >
                  Reset Form
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {errorMessage && (
                <div className="p-3.5 rounded-xl bg-red-950/40 border border-red-800/60 text-red-300 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="contact-name" className="block text-xs font-semibold text-zinc-300">
                    Your Full Name <span className="text-red-400">*</span>
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={formData.name}
                    onChange={e => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Enter your full name"
                    className="w-full px-3.5 py-2.5 bg-zinc-900/80 border border-zinc-800 rounded-xl text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-red-500/80 transition-colors"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="contact-email" className="block text-xs font-semibold text-zinc-300">
                    Your Email Address <span className="text-red-400">*</span>
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={e => setFormData(prev => ({ ...prev, email: e.target.value }))}
                    placeholder="name@domain.com"
                    className="w-full px-3.5 py-2.5 bg-zinc-900/80 border border-zinc-800 rounded-xl text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-red-500/80 transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="contact-inquiry-type" className="block text-xs font-semibold text-zinc-300">
                    Inquiry Category
                  </label>
                  <select
                    id="contact-inquiry-type"
                    value={formData.inquiryType}
                    onChange={e => setFormData(prev => ({ ...prev, inquiryType: e.target.value }))}
                    className="w-full px-3.5 py-2.5 bg-zinc-900/80 border border-zinc-800 rounded-xl text-sm text-white focus:outline-none focus:border-red-500/80 transition-colors cursor-pointer"
                  >
                    <option value="general">General Inquiry</option>
                    <option value="support">Technical Support &amp; Bug Report</option>
                    <option value="feature">Feature &amp; Tool Request</option>
                    <option value="licensing">Partnerships &amp; Licensing</option>
                    <option value="privacy">Security &amp; Privacy Compliance</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="contact-subject" className="block text-xs font-semibold text-zinc-300">
                    Subject Line
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    value={formData.subject}
                    onChange={e => setFormData(prev => ({ ...prev, subject: e.target.value }))}
                    placeholder="Brief summary of your inquiry"
                    className="w-full px-3.5 py-2.5 bg-zinc-900/80 border border-zinc-800 rounded-xl text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-red-500/80 transition-colors"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="contact-message" className="block text-xs font-semibold text-zinc-300">
                  Detailed Message <span className="text-red-400">*</span>
                </label>
                <textarea
                  id="contact-message"
                  required
                  rows={5}
                  value={formData.message}
                  onChange={e => setFormData(prev => ({ ...prev, message: e.target.value }))}
                  placeholder="Include the relevant tool route, browser details, or compliance question..."
                  className="w-full px-3.5 py-2.5 bg-zinc-900/80 border border-zinc-800 rounded-xl text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-red-500/80 transition-colors resize-y"
                />
              </div>

              <div className="pt-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <p className="text-[11px] text-zinc-500 leading-normal flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                  <span>No form data is stored on external databases; drafts open in your email client.</span>
                </p>

                <button
                  type="submit"
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-[0_0_20px_rgba(239,68,68,0.35)] flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Prepare Email</span>
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>
          )}
        </section>

        {/* Publisher Details & Operations (Right Column, 5 cols) */}
        <aside className="lg:col-span-5 space-y-6">
          {/* Direct Email Card */}
          <div className="bg-zinc-950 border border-zinc-800 rounded-3xl p-6 space-y-5">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-red-950/60 border border-red-800/40 text-red-400">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-white">Publisher &amp; Maintainer Information</h2>
                <p className="text-xs text-zinc-400">
                  {BUSINESS_DETAILS.maintainerName} ({BUSINESS_DETAILS.maintainerRole}) &middot; {BUSINESS_DETAILS.legalEntity}
                </p>
              </div>
            </div>

            <div className="space-y-3.5 text-xs">
              <div className="p-3.5 rounded-xl bg-zinc-900/70 border border-zinc-800/80 space-y-1">
                <span className="text-[10px] uppercase tracking-wider text-zinc-400 font-mono font-semibold block">
                  Support, Privacy &amp; Compliance Email
                </span>
                <div className="flex items-center justify-between gap-2">
                  <a href={`mailto:${BUSINESS_DETAILS.contactEmail}`} className="text-sm font-bold text-white hover:text-red-400 transition-colors break-all">
                    {BUSINESS_DETAILS.contactEmail}
                  </a>
                  <button
                    type="button"
                    onClick={() => copyEmail(BUSINESS_DETAILS.contactEmail)}
                    className="p-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-800 transition-colors shrink-0 cursor-pointer"
                    title="Copy email address"
                  >
                    {copiedEmail === BUSINESS_DETAILS.contactEmail ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2 text-zinc-400 pt-1">
                <Clock className="w-4 h-4 text-zinc-500 shrink-0" />
                <span>Support hours: Monday – Friday, 9:00 AM – 6:00 PM UTC</span>
              </div>

              <div className="flex items-center gap-2 text-zinc-400">
                <Globe className="w-4 h-4 text-zinc-500 shrink-0" />
                <span>Jurisdiction: {BUSINESS_DETAILS.country} &middot; {BUSINESS_DETAILS.domain}</span>
              </div>
            </div>
          </div>

          {/* Trust & Compliance Badge */}
          <div className="bg-zinc-950 border border-zinc-800 rounded-3xl p-6 space-y-3">
            <div className="flex items-center gap-2.5 text-emerald-400">
              <ShieldCheck className="w-5 h-5 shrink-0" />
              <h3 className="text-sm font-bold text-white">Transparency &amp; Compliance Policies</h3>
            </div>
            <p className="text-xs text-zinc-400 leading-relaxed">
              {BUSINESS_DETAILS.brandName} follows Google Consent Mode v2, GDPR, and CCPA privacy transparency standards. Review our{' '}
              <button
                type="button"
                onClick={() => onNavigateTab && onNavigateTab('about-us')}
                className="text-red-400 hover:underline font-medium cursor-pointer"
              >
                About Us
              </button>,{' '}
              <button
                type="button"
                onClick={() => onNavigateTab && onNavigateTab('privacy-policy')}
                className="text-red-400 hover:underline font-medium cursor-pointer"
              >
                Privacy Policy
              </button>,{' '}
              <button
                type="button"
                onClick={() => onNavigateTab && onNavigateTab('cookie-policy')}
                className="text-red-400 hover:underline font-medium cursor-pointer"
              >
                Cookie Policy
              </button>,{' '}
              <button
                type="button"
                onClick={() => onNavigateTab && onNavigateTab('terms-of-service')}
                className="text-red-400 hover:underline font-medium cursor-pointer"
              >
                Terms of Service
              </button>, and{' '}
              <button
                type="button"
                onClick={() => onNavigateTab && onNavigateTab('affiliate-disclosure')}
                className="text-red-400 hover:underline font-medium cursor-pointer"
              >
                Affiliate Disclosure
              </button>.
            </p>
          </div>
        </aside>
      </div>

      {/* Frequently Asked Questions */}
      <section aria-label="Support FAQs" className="space-y-4 pt-6 border-t border-zinc-800">
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-red-400" />
            <span>Support &amp; Contact FAQs</span>
          </h2>
          <p className="text-xs text-zinc-400">Common questions regarding communication, bug reporting, and privacy requests.</p>
        </div>

        <div className="space-y-2.5 pt-2">
          {faqs.map((faq, idx) => {
            const isOpen = !!openFaq[idx];
            return (
              <div
                key={idx}
                className="rounded-2xl border border-zinc-800/80 bg-zinc-950 overflow-hidden transition-colors hover:border-zinc-700"
              >
                <button
                  type="button"
                  onClick={() => toggleFaq(idx)}
                  className="w-full p-4 sm:p-5 text-left flex items-center justify-between gap-4 text-sm font-semibold text-zinc-200 hover:text-white transition-colors cursor-pointer"
                  aria-expanded={isOpen}
                >
                  <span>{faq.q}</span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-red-400 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-zinc-400 shrink-0" />
                  )}
                </button>
                {isOpen && (
                  <div className="px-4 sm:px-5 pb-5 text-xs sm:text-sm text-zinc-400 leading-relaxed border-t border-zinc-900 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </article>
  );
}

export default ContactPage;
