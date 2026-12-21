import React, { useState, useEffect, useMemo, useRef } from 'react';
import QRCode from 'qrcode';
import {
  MessageCircle,
  Copy,
  Check,
  ExternalLink,
  Download,
  ShieldCheck,
  Search,
  ChevronDown,
  ChevronRight,
  Trash2,
  QrCode,
  ShoppingBag,
  Share2,
  UserPlus,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Sparkles,
  Phone,
  BookOpen,
  ArrowRight,
} from 'lucide-react';
import AdSlot from './AdSlot';

interface CountryOption {
  iso: string;
  name: string;
  dial: string;
}

const COUNTRY_CODES: CountryOption[] = [
  { iso: 'BD', name: 'Bangladesh', dial: '880' },
  { iso: 'US', name: 'United States', dial: '1' },
  { iso: 'CA', name: 'Canada', dial: '1' },
  { iso: 'GB', name: 'United Kingdom', dial: '44' },
  { iso: 'IN', name: 'India', dial: '91' },
  { iso: 'AE', name: 'United Arab Emirates', dial: '971' },
  { iso: 'SG', name: 'Singapore', dial: '65' },
  { iso: 'AU', name: 'Australia', dial: '61' },
  { iso: 'SA', name: 'Saudi Arabia', dial: '966' },
  { iso: 'QA', name: 'Qatar', dial: '974' },
  { iso: 'KW', name: 'Kuwait', dial: '965' },
  { iso: 'OM', name: 'Oman', dial: '968' },
  { iso: 'BH', name: 'Bahrain', dial: '973' },
  { iso: 'MY', name: 'Malaysia', dial: '60' },
  { iso: 'ID', name: 'Indonesia', dial: '62' },
  { iso: 'PH', name: 'Philippines', dial: '63' },
  { iso: 'PK', name: 'Pakistan', dial: '92' },
  { iso: 'NP', name: 'Nepal', dial: '977' },
  { iso: 'LK', name: 'Sri Lanka', dial: '94' },
  { iso: 'DE', name: 'Germany', dial: '49' },
  { iso: 'FR', name: 'France', dial: '33' },
  { iso: 'ES', name: 'Spain', dial: '34' },
  { iso: 'IT', name: 'Italy', dial: '39' },
  { iso: 'NL', name: 'Netherlands', dial: '31' },
  { iso: 'SE', name: 'Sweden', dial: '46' },
  { iso: 'CH', name: 'Switzerland', dial: '41' },
  { iso: 'IE', name: 'Ireland', dial: '353' },
  { iso: 'PT', name: 'Portugal', dial: '351' },
  { iso: 'PL', name: 'Poland', dial: '48' },
  { iso: 'TR', name: 'Turkey', dial: '90' },
  { iso: 'JP', name: 'Japan', dial: '81' },
  { iso: 'KR', name: 'South Korea', dial: '82' },
  { iso: 'NZ', name: 'New Zealand', dial: '64' },
  { iso: 'BR', name: 'Brazil', dial: '55' },
  { iso: 'MX', name: 'Mexico', dial: '52' },
  { iso: 'AR', name: 'Argentina', dial: '54' },
  { iso: 'CO', name: 'Colombia', dial: '57' },
  { iso: 'ZA', name: 'South Africa', dial: '27' },
  { iso: 'NG', name: 'Nigeria', dial: '234' },
  { iso: 'KE', name: 'Kenya', dial: '254' },
  { iso: 'EG', name: 'Egypt', dial: '20' },
  { iso: 'TH', name: 'Thailand', dial: '66' },
  { iso: 'VN', name: 'Vietnam', dial: '84' },
  { iso: 'HK', name: 'Hong Kong', dial: '852' },
];

const MESSAGE_TEMPLATES = [
  {
    id: 'support',
    label: 'Customer Support',
    text: 'Hi! I have a question about your service and would appreciate your help.',
  },
  {
    id: 'order',
    label: 'Product Order',
    text: "Hello! I'd like to place an order. Could you share pricing and availability?",
  },
  {
    id: 'followup',
    label: 'Meeting Follow-up',
    text: 'Hi, just following up on our recent conversation. Let me know what time works best to connect.',
  },
];

const FAQ_ITEMS = [
  {
    question: 'Does this tool save or track my phone number?',
    answer:
      'No. All link formatting, URL encoding, and QR code rendering run locally in your browser memory. Phone numbers and pre-filled messages are never logged, saved, or transmitted to our servers.',
  },
  {
    question: 'Can I use this link in an Instagram bio or email signature?',
    answer:
      'Yes. Because the output uses the official https://wa.me/ click-to-chat format, it works reliably in Instagram bios, Linktree profiles, email signatures, landing page buttons, PDF brochures, and printed flyers.',
  },
  {
    question: "Why shouldn't I include a leading zero after the country code?",
    answer:
      'Leading zeros (trunk prefixes) are only used for domestic dialing inside a country. International click-to-chat links expect the country code followed immediately by the subscriber number—adding an extra zero can break routing or open a failed chat prompt.',
  },
  {
    question: 'Can I create a scannable QR code for the link?',
    answer:
      'Yes. As soon as you enter a valid phone number, a high-contrast QR code preview updates automatically right beside the output link. Click Download QR (PNG) to save a print-ready image for receipts, business cards, or storefront signs.',
  },
];

function sanitizeLocalNumber(raw: string): string {
  // Keep digits only, then strip any leading zeros (domestic trunk prefixes)
  return raw.replace(/\D/g, '').replace(/^0+/, '');
}

interface WhatsAppLinkGeneratorProps {
  onOpenQrGenerator?: () => void;
  onOpenGuide?: () => void;
}

export default function WhatsAppLinkGenerator({
  onOpenQrGenerator,
  onOpenGuide,
}: WhatsAppLinkGeneratorProps) {
  const [selectedCountry, setSelectedCountry] = useState<CountryOption>(COUNTRY_CODES[0]);
  const [isCountryMenuOpen, setIsCountryMenuOpen] = useState(false);
  const [countrySearch, setCountrySearch] = useState('');

  const [phoneInput, setPhoneInput] = useState('');
  const [message, setMessage] = useState('');
  const [activeTemplateId, setActiveTemplateId] = useState<string | null>(null);

  const [copied, setCopied] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [qrError, setQrError] = useState<string>('');
  const [openFaqIdx, setOpenFaqIdx] = useState<number>(0);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Close country selector on outside click or Escape key
  useEffect(() => {
    const handlePointerDown = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsCountryMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsCountryMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  useEffect(() => {
    if (isCountryMenuOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 40);
    } else {
      setCountrySearch('');
    }
  }, [isCountryMenuOpen]);

  const filteredCountries = useMemo(() => {
    const q = countrySearch.trim().toLowerCase();
    if (!q) return COUNTRY_CODES;
    return COUNTRY_CODES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.iso.toLowerCase().includes(q) ||
        c.dial.includes(q.replace(/^\+/, '')) ||
        `+${c.dial}`.includes(q)
    );
  }, [countrySearch]);

  const sanitizedLocalDigits = useMemo(() => sanitizeLocalNumber(phoneInput), [phoneInput]);
  const fullDigits = useMemo(() => {
    if (!sanitizedLocalDigits) return '';
    return `${selectedCountry.dial}${sanitizedLocalDigits}`;
  }, [selectedCountry.dial, sanitizedLocalDigits]);

  const hasValidNumber = sanitizedLocalDigits.length >= 6 && fullDigits.length <= 15;
  const isTooLong = fullDigits.length > 15;

  const trimmedMessage = message.trim();
  const generatedUrl = useMemo(() => {
    if (!hasValidNumber) return '';
    const base = `https://wa.me/${fullDigits}`;
    if (!trimmedMessage) return base;
    return `${base}?text=${encodeURIComponent(trimmedMessage)}`;
  }, [hasValidNumber, fullDigits, trimmedMessage]);

  // Display example URL in output preview when user hasn't typed a number yet
  const previewUrl = generatedUrl || `https://wa.me/${selectedCountry.dial}1712345678`;

  // Generate QR code locally via existing qrcode library
  useEffect(() => {
    let cancelled = false;
    const target = generatedUrl || '';
    if (!target) {
      setQrDataUrl('');
      setQrError('');
      return;
    }

    QRCode.toDataURL(target, {
      width: 512,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#09090b',
        light: '#ffffff',
      },
    })
      .then((url) => {
        if (!cancelled) {
          setQrDataUrl(url);
          setQrError('');
        }
      })
      .catch(() => {
        if (!cancelled) {
          setQrError('Could not render QR code for this message length.');
          setQrDataUrl('');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [generatedUrl]);

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    // Allow users to paste formatted numbers while sanitizing live to digits only (no leading zeros)
    setPhoneInput(sanitizeLocalNumber(raw));
  };

  const handleTemplateClick = (template: (typeof MESSAGE_TEMPLATES)[number]) => {
    setMessage(template.text);
    setActiveTemplateId(template.id);
  };

  const handleCopyLink = async () => {
    if (!generatedUrl) return;
    try {
      await navigator.clipboard.writeText(generatedUrl);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = generatedUrl;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadQr = () => {
    if (!qrDataUrl || !fullDigits) return;
    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = `whatsapp-chat-qr-${fullDigits}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleClear = () => {
    setPhoneInput('');
    setMessage('');
    setActiveTemplateId(null);
    setCopied(false);
  };

  return (
    <div className="space-y-10" id="whatsapp-link-generator-root">
      {/* Main Interactive Tool Card */}
      <section className="rounded-2xl border border-zinc-800/90 bg-[#07070c]/95 shadow-2xl overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-zinc-800/80">
          {/* Left Panel: Inputs */}
          <div className="lg:col-span-7 p-5 sm:p-7 space-y-6">
            {/* Country Code + Phone Number */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="wa-phone-input"
                  className="text-xs font-semibold uppercase tracking-wider text-zinc-200 flex items-center gap-1.5"
                >
                  <Phone className="w-3.5 h-3.5 text-emerald-400" />
                  Recipient Phone Number
                </label>
                {(phoneInput || message) && (
                  <button
                    type="button"
                    onClick={handleClear}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                    Reset
                  </button>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                {/* Searchable Country Code Dropdown */}
                <div className="relative sm:w-52 shrink-0" ref={dropdownRef}>
                  <button
                    type="button"
                    onClick={() => setIsCountryMenuOpen((prev) => !prev)}
                    aria-haspopup="listbox"
                    aria-expanded={isCountryMenuOpen}
                    className="w-full h-11 px-3 rounded-xl bg-zinc-950 border border-zinc-800 hover:border-zinc-700 focus:border-emerald-500/60 focus:outline-none text-sm text-white flex items-center justify-between gap-2 transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span className="px-1.5 py-0.5 rounded bg-zinc-900 border border-zinc-800 font-mono text-[10px] font-bold text-zinc-300 shrink-0">
                        {selectedCountry.iso}
                      </span>
                      <span className="font-mono font-semibold text-emerald-400 shrink-0">
                        +{selectedCountry.dial}
                      </span>
                      <span className="text-xs text-zinc-400 truncate">
                        {selectedCountry.name}
                      </span>
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-zinc-500 shrink-0 transition-transform ${
                        isCountryMenuOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {isCountryMenuOpen && (
                    <div className="absolute left-0 right-0 sm:w-72 mt-1.5 z-40 rounded-xl bg-zinc-950 border border-zinc-800 shadow-2xl overflow-hidden">
                      <div className="p-2 border-b border-zinc-800/80">
                        <div className="relative">
                          <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
                          <input
                            ref={searchInputRef}
                            type="text"
                            value={countrySearch}
                            onChange={(e) => setCountrySearch(e.target.value)}
                            placeholder="Search country or code..."
                            className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-zinc-900/90 border border-zinc-800 focus:border-emerald-500/50 focus:outline-none text-xs text-white placeholder-zinc-500"
                          />
                        </div>
                      </div>
                      <ul
                        role="listbox"
                        className="max-h-60 overflow-y-auto py-1 divide-y divide-zinc-900/60"
                      >
                        {filteredCountries.length === 0 ? (
                          <li className="px-3 py-3 text-xs text-zinc-500 text-center">
                            No matching country code
                          </li>
                        ) : (
                          filteredCountries.map((country) => {
                            const isActive =
                              country.iso === selectedCountry.iso &&
                              country.dial === selectedCountry.dial;
                            return (
                              <li key={`${country.iso}-${country.dial}`}>
                                <button
                                  type="button"
                                  role="option"
                                  aria-selected={isActive}
                                  onClick={() => {
                                    setSelectedCountry(country);
                                    setIsCountryMenuOpen(false);
                                  }}
                                  className={`w-full px-3 py-2 text-left text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                                    isActive
                                      ? 'bg-emerald-500/15 text-white'
                                      : 'text-zinc-300 hover:bg-zinc-900'
                                  }`}
                                >
                                  <span className="flex items-center gap-2 min-w-0">
                                    <span className="font-mono text-[10px] text-zinc-500 w-6 shrink-0">
                                      {country.iso}
                                    </span>
                                    <span className="truncate">{country.name}</span>
                                  </span>
                                  <span className="font-mono font-semibold text-emerald-400 shrink-0">
                                    +{country.dial}
                                  </span>
                                </button>
                              </li>
                            );
                          })
                        )}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Sanitized Phone Number Input */}
                <div className="flex-1">
                  <input
                    id="wa-phone-input"
                    type="tel"
                    inputMode="numeric"
                    value={phoneInput}
                    onChange={handlePhoneChange}
                    placeholder="e.g. 1712345678 (digits only, no leading 0)"
                    autoComplete="off"
                    className="w-full h-11 px-3.5 rounded-xl bg-zinc-950 border border-zinc-800 hover:border-zinc-700 focus:border-emerald-500/60 focus:outline-none text-sm font-mono text-white placeholder-zinc-500 transition-colors"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                {isTooLong ? (
                  <p className="text-rose-400">
                    International numbers cannot exceed 15 digits total (E.164 standard).
                  </p>
                ) : phoneInput && !hasValidNumber ? (
                  <p className="text-amber-400">
                    Enter at least 6 digits after the country code to generate a live link.
                  </p>
                ) : (
                  <p className="text-zinc-400">
                    Spaces, <code className="text-zinc-300">+</code>, dashes, parentheses, and
                    leading zeros are stripped automatically.
                  </p>
                )}
                {sanitizedLocalDigits && (
                  <span className="font-mono text-zinc-500">
                    Normalized: <span className="text-emerald-400">{fullDigits}</span>
                  </span>
                )}
              </div>
            </div>

            {/* Optional Pre-filled Message */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="wa-message-input"
                  className="text-xs font-semibold uppercase tracking-wider text-zinc-200 flex items-center gap-1.5"
                >
                  <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
                  Pre-filled Message <span className="text-zinc-500 font-normal normal-case">(optional)</span>
                </label>
                <span className="font-mono text-[11px] text-zinc-500">
                  {message.length} chars
                </span>
              </div>

              {/* 3 One-Click Template Pills */}
              <div className="flex flex-wrap gap-2">
                {MESSAGE_TEMPLATES.map((tpl) => {
                  const isActive = activeTemplateId === tpl.id && message === tpl.text;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => handleTemplateClick(tpl)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-300'
                          : 'bg-zinc-950 border-zinc-800 text-zinc-300 hover:border-zinc-700 hover:text-white'
                      }`}
                    >
                      {tpl.label}
                    </button>
                  );
                })}
              </div>

              <textarea
                id="wa-message-input"
                rows={4}
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  if (activeTemplateId) setActiveTemplateId(null);
                }}
                placeholder="Write a starter message people will see when the chat opens..."
                className="w-full p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 hover:border-zinc-700 focus:border-emerald-500/60 focus:outline-none text-sm text-white placeholder-zinc-500 resize-y leading-relaxed transition-colors"
              />
              <p className="text-[11px] text-zinc-500">
                Special characters, line breaks, and emojis are safely encoded with{' '}
                <code className="font-mono text-zinc-400">encodeURIComponent</code>.
              </p>
            </div>

            {/* Privacy Note */}
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/20">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <p className="text-xs text-zinc-300 leading-relaxed">
                Runs 100% locally in your browser. Phone numbers and messages are never stored or
                sent to our servers.
              </p>
            </div>
          </div>

          {/* Right Panel: Live Output + QR Code Preview */}
          <div className="lg:col-span-5 p-5 sm:p-7 bg-zinc-950/60 flex flex-col justify-between gap-6">
            <div className="space-y-5">
              {/* Generated URL Box */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-zinc-200">
                    Generated Click-to-Chat Link
                  </span>
                  <span
                    className={`text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded border ${
                      hasValidNumber
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                        : 'bg-zinc-900 border-zinc-800 text-zinc-500'
                    }`}
                  >
                    {hasValidNumber ? 'Ready' : 'Preview'}
                  </span>
                </div>

                <div className="p-3.5 rounded-xl bg-black/70 border border-zinc-800 min-h-[76px] flex items-center">
                  <code
                    className={`text-xs font-mono break-all leading-relaxed select-all ${
                      hasValidNumber ? 'text-emerald-300' : 'text-zinc-500'
                    }`}
                  >
                    {previewUrl}
                  </code>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    disabled={!hasValidNumber}
                    className={`h-10 px-4 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all border ${
                      !hasValidNumber
                        ? 'bg-zinc-900/50 border-zinc-800 text-zinc-600 cursor-not-allowed'
                        : copied
                        ? 'bg-emerald-600 border-emerald-500 text-white cursor-pointer'
                        : 'bg-emerald-500/15 hover:bg-emerald-500/25 border-emerald-500/40 text-emerald-300 cursor-pointer'
                    }`}
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copy Link
                      </>
                    )}
                  </button>

                  {hasValidNumber ? (
                    <a
                      href={generatedUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-10 px-4 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-emerald-400" />
                      Open Chat
                    </a>
                  ) : (
                    <button
                      type="button"
                      disabled
                      className="h-10 px-4 rounded-xl bg-zinc-900/50 border border-zinc-800 text-zinc-600 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 cursor-not-allowed"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      Open Chat
                    </button>
                  )}
                </div>
              </div>

              {/* Live QR Code Preview */}
              <div className="pt-4 border-t border-zinc-800/80 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-zinc-200 flex items-center gap-1.5">
                    <QrCode className="w-3.5 h-3.5 text-emerald-400" />
                    QR Code Preview
                  </span>
                  <span className="text-[11px] font-mono text-zinc-500">512×512 PNG</span>
                </div>

                <div className="flex flex-col sm:flex-row lg:flex-col items-center gap-4">
                  <div className="w-44 h-44 rounded-2xl bg-white p-2.5 flex items-center justify-center border border-zinc-700/60 shadow-inner shrink-0">
                    {qrDataUrl ? (
                      <img
                        src={qrDataUrl}
                        alt={`QR code for WhatsApp link ${fullDigits}`}
                        className="w-full h-full object-contain rounded"
                      />
                    ) : qrError ? (
                      <p className="text-[11px] text-rose-600 text-center px-2">{qrError}</p>
                    ) : (
                      <div className="flex flex-col items-center justify-center text-zinc-400 gap-2 text-center px-3">
                        <QrCode className="w-10 h-10 text-zinc-300" />
                        <span className="text-[11px] text-zinc-500 leading-snug">
                          Enter a phone number to generate a scannable QR code
                        </span>
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={handleDownloadQr}
                    disabled={!qrDataUrl}
                    className={`w-full h-10 px-4 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 border transition-colors ${
                      qrDataUrl
                        ? 'bg-zinc-900 hover:bg-zinc-800 border-zinc-700 text-white cursor-pointer'
                        : 'bg-zinc-900/50 border-zinc-800 text-zinc-600 cursor-not-allowed'
                    }`}
                  >
                    <Download className="w-3.5 h-3.5 text-emerald-400" />
                    Download QR (PNG)
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Subtle 1-Line Disclaimer Inside Tool Card */}
        <div className="px-5 sm:px-7 py-3 bg-zinc-950 border-t border-zinc-800/80 text-center">
          <p className="text-[11px] text-zinc-500">
            Independent browser utility. Not affiliated with, endorsed by, or sponsored by WhatsApp
            or Meta.
          </p>
        </div>
      </section>

      {/* AdSense-Safe Educational Content Below the Tool */}
      <article className="space-y-10 pt-2">
        {/* Section 1: How to Format a WhatsApp Direct Link */}
        <section className="rounded-2xl border border-zinc-800/80 bg-[#07070c]/80 p-6 sm:p-8 space-y-5">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest text-emerald-400 font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              Formatting Reference
            </div>
            <h2 className="text-xl sm:text-2xl font-heading font-bold text-white tracking-tight">
              How to Format a WhatsApp Direct Link
            </h2>
            <p className="text-sm text-zinc-400 leading-relaxed max-w-3xl">
              Official click-to-chat links use the short domain{' '}
              <code className="font-mono text-zinc-200 bg-zinc-900 px-1.5 py-0.5 rounded border border-zinc-800">
                https://wa.me/&lt;countrycode&gt;&lt;number&gt;
              </code>
              . Combine your country calling code and local phone number as plain digits with no
              punctuation or leading zeros. To pre-fill a starter message, append{' '}
              <code className="font-mono text-zinc-200 bg-zinc-900 px-1.5 py-0.5 rounded border border-zinc-800">
                ?text=
              </code>{' '}
              followed by your URL-encoded text.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                Valid Format Examples
              </div>
              <ul className="space-y-2 text-xs font-mono text-zinc-200">
                <li className="p-2.5 rounded-lg bg-zinc-950/80 border border-zinc-800/80 break-all">
                  https://wa.me/8801712345678
                </li>
                <li className="p-2.5 rounded-lg bg-zinc-950/80 border border-zinc-800/80 break-all">
                  https://wa.me/8801712345678?text=Hello%20I%20have%20a%20question
                </li>
              </ul>
              <p className="text-xs text-zinc-400">
                Digits only, country code first, no trunk zero, and spaces encoded as{' '}
                <code className="font-mono text-zinc-300">%20</code>.
              </p>
            </div>

            <div className="rounded-xl border border-rose-500/25 bg-rose-500/5 p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-400">
                <XCircle className="w-4 h-4 shrink-0" />
                Common Mistakes to Avoid
              </div>
              <ul className="space-y-2 text-xs font-mono text-zinc-300">
                <li className="p-2.5 rounded-lg bg-zinc-950/80 border border-zinc-800/80 break-all">
                  https://wa.me/+880-017-1234-5678
                </li>
                <li className="p-2.5 rounded-lg bg-zinc-950/80 border border-zinc-800/80 break-all">
                  https://wa.me/0044(0)7700900123
                </li>
              </ul>
              <p className="text-xs text-zinc-400">
                Avoid <code className="font-mono text-zinc-300">+</code> symbols, brackets, hyphens,
                spaces, or an extra <code className="font-mono text-zinc-300">0</code> after the
                country code.
              </p>
            </div>
          </div>
        </section>

        {/* Section 2: 3 Practical Use Cases */}
        <section className="space-y-4">
          <h2 className="text-xl sm:text-2xl font-heading font-bold text-white tracking-tight">
            3 Practical Use Cases
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-2xl border border-zinc-800/80 bg-[#07070c]/80 p-5 space-y-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center text-emerald-400">
                <ShoppingBag className="w-4.5 h-4.5" />
              </div>
              <h3 className="text-sm font-bold text-white">Small Business Order Links</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Attach a pre-filled order message to product pages, invoices, or print flyers so
                customers can ask about availability or confirm an order in one tap.
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-800/80 bg-[#07070c]/80 p-5 space-y-2.5">
              <div className="w-9 h-9 rounded-xl bg-sky-500/10 border border-sky-500/25 flex items-center justify-center text-sky-400">
                <Share2 className="w-4.5 h-4.5" />
              </div>
              <h3 className="text-sm font-bold text-white">Social Media Bio Links</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Drop a clean click-to-chat URL into your Instagram bio, LinkedIn profile, YouTube
                description, or email signature so visitors can reach you without copying a number.
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-800/80 bg-[#07070c]/80 p-5 space-y-2.5">
              <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-center justify-center text-amber-400">
                <UserPlus className="w-4.5 h-4.5" />
              </div>
              <h3 className="text-sm font-bold text-white">Quick One-Time Chats</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Message delivery drivers, freelancers, event vendors, or marketplace sellers directly
                without cluttering your personal phone contacts list.
              </p>
            </div>
          </div>
        </section>

        {/* Consent-Gated In-Content Ad Slot */}
        <AdSlot variant="in-content" className="rounded-xl" />

        {/* Section 3: Frequently Asked Questions */}
        <section
          className="space-y-4"
          itemScope
          itemType="https://schema.org/FAQPage"
        >
          <div className="flex items-center gap-2">
            <HelpCircle className="w-4.5 h-4.5 text-emerald-400 shrink-0" />
            <h2 className="text-xl sm:text-2xl font-heading font-bold text-white tracking-tight">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-2.5">
            {FAQ_ITEMS.map((faq, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div
                  key={faq.question}
                  itemProp="mainEntity"
                  itemScope
                  itemType="https://schema.org/Question"
                  className="rounded-xl border border-zinc-800/80 bg-[#07070c]/80 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                    className="w-full p-4 text-left flex items-center justify-between gap-4 hover:bg-zinc-900/50 transition-colors cursor-pointer"
                  >
                    <span itemProp="name" className="text-sm font-semibold text-zinc-100">
                      {faq.question}
                    </span>
                    <ChevronRight
                      className={`w-4 h-4 text-zinc-500 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-90 text-emerald-400' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div
                      itemProp="acceptedAnswer"
                      itemScope
                      itemType="https://schema.org/Answer"
                      className="px-4 pb-4 pt-1 border-t border-zinc-900 text-xs sm:text-sm text-zinc-400 leading-relaxed"
                    >
                      <p itemProp="text">{faq.answer}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Related Guide & Companion Browser Tool */}
        <section className="rounded-xl border border-zinc-800/80 bg-zinc-950/60 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest text-zinc-400 font-bold">
              <BookOpen className="w-3.5 h-3.5 text-emerald-400" />
              Related Guide &amp; Tool
            </div>
            <p className="text-xs text-zinc-400">
              Learn where to place your link and QR code, or design custom styled SVG QR codes.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <a
              href="/guides/add-whatsapp-chat-link-qr-code"
              onClick={(e) => {
                if (onOpenGuide) {
                  e.preventDefault();
                  onOpenGuide();
                }
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs font-semibold transition-colors"
            >
              Related Guide: WhatsApp Chat Link &amp; QR Code
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
            <a
              href="/qr-generator"
              onClick={(e) => {
                if (onOpenQrGenerator) {
                  e.preventDefault();
                  onOpenQrGenerator();
                }
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 text-xs font-semibold transition-colors"
            >
              QR Code Generator
              <ArrowRight className="w-3.5 h-3.5 text-emerald-400" />
            </a>
          </div>
        </section>
      </article>
    </div>
  );
}
