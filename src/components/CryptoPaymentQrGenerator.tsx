import React, { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import {
  Copy,
  Check,
  Download,
  QrCode,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  Trash2,
  HelpCircle,
  ChevronRight,
  FileText,
  Heart,
  Store,
  ArrowRight,
  BookOpen,
} from 'lucide-react';
import AdSlot from './AdSlot';

type CryptoNetwork = 'btc' | 'eth';

interface NetworkConfig {
  id: CryptoNetwork;
  name: string;
  symbol: string;
  standard: string;
  scheme: string;
  placeholder: string;
  presets: string[];
  amountStep: string;
}

const NETWORK_CONFIGS: Record<CryptoNetwork, NetworkConfig> = {
  btc: {
    id: 'btc',
    name: 'Bitcoin',
    symbol: 'BTC',
    standard: 'BIP-21',
    scheme: 'bitcoin:',
    placeholder: 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh',
    presets: ['0.001', '0.005', '0.01'],
    amountStep: '0.0001',
  },
  eth: {
    id: 'eth',
    name: 'Ethereum / EVM',
    symbol: 'ETH',
    standard: 'EIP-681',
    scheme: 'ethereum:',
    placeholder: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
    presets: ['0.01', '0.05', '0.1'],
    amountStep: '0.001',
  },
};

const FAQ_ITEMS = [
  {
    question: 'Does this tool connect to my wallet or store my address?',
    answer:
      'No. Everything runs 100% locally in your browser memory. This tool never asks for a wallet connection, private key, or seed phrase, and it does not save, log, or transmit your receiving address, amount, or label to any server.',
  },
  {
    question: 'What is the difference between BIP-21 and EIP-681?',
    answer:
      'BIP-21 is the Bitcoin payment URI standard using the bitcoin: scheme, decimal BTC amounts (e.g., amount=0.005), and optional URL-encoded label or message parameters. EIP-681 is the Ethereum/EVM standard using the ethereum: scheme where native ETH amounts are encoded in wei (1 ETH = 10^18 wei) via the value parameter.',
  },
  {
    question: 'Does a valid format check guarantee the address is safe to pay?',
    answer:
      'No. Client-side syntax validation only checks expected prefixes, character sets, and lengths (such as bc1/1/3 for Bitcoin or 0x plus 40 hex characters for Ethereum). It does not verify wallet ownership, checksum validity on every network, or active balance—always test with a small transfer first and confirm the address inside your own wallet.',
  },
  {
    question: 'Can I print the downloaded QR code for offline use?',
    answer:
      'Yes. Clicking Download QR (PNG) saves a high-contrast 512×512 PNG image with a clean white quiet zone around the code so phone and hardware wallet cameras can scan it reliably from printed flyers, invoices, or countertop signs.',
  },
];

interface ValidationResult {
  status: 'empty' | 'valid' | 'invalid';
  message: string;
}

function validateAddress(network: CryptoNetwork, raw: string): ValidationResult {
  const addr = raw.trim();
  if (!addr) {
    return {
      status: 'empty',
      message:
        network === 'btc'
          ? 'Expected BTC prefix: 1..., 3..., or bc1...'
          : 'Expected EVM format: 0x followed by 40 hex characters',
    };
  }

  if (network === 'btc') {
    const isBech32Lower = /^bc1[qp][ac-hj-np-z02-9]{38,59}$/.test(addr);
    const isBech32Upper = /^BC1[QP][AC-HJ-NP-Z02-9]{38,59}$/.test(addr);
    const isLegacyP2PKH = /^1[1-9A-HJ-NP-Za-km-z]{25,34}$/.test(addr);
    const isP2SH = /^3[1-9A-HJ-NP-Za-km-z]{25,34}$/.test(addr);

    if (isBech32Lower || isBech32Upper) {
      return {
        status: 'valid',
        message: 'Valid Bech32/Bech32m (bc1) Bitcoin address format.',
      };
    }
    if (isLegacyP2PKH) {
      return {
        status: 'valid',
        message: 'Valid Legacy P2PKH (1...) Bitcoin address format.',
      };
    }
    if (isP2SH) {
      return {
        status: 'valid',
        message: 'Valid P2SH (3...) Bitcoin address format.',
      };
    }
    if (/^bc1/i.test(addr) && /[A-Z]/.test(addr) && /[a-z]/.test(addr)) {
      return {
        status: 'invalid',
        message: 'Bech32 addresses should not mix uppercase and lowercase letters.',
      };
    }
    return {
      status: 'invalid',
      message: 'Unrecognized Bitcoin format. Use a valid 1..., 3..., or bc1... address.',
    };
  }

  // Ethereum / EVM
  if (/^0x[0-9a-fA-F]{40}$/.test(addr)) {
    return {
      status: 'valid',
      message: 'Valid 42-character Ethereum / EVM hex address format.',
    };
  }
  if (!addr.startsWith('0x')) {
    return {
      status: 'invalid',
      message: 'Ethereum / EVM addresses must start with 0x.',
    };
  }
  return {
    status: 'invalid',
    message: `Expected 0x plus 40 hex characters (currently ${Math.max(0, addr.length - 2)}).`,
  };
}

/**
 * Converts a decimal ETH string into exact integer wei string without floating-point drift.
 */
function ethToWei(rawAmount: string): string | null {
  const cleaned = rawAmount.trim();
  if (!cleaned) return null;
  if (!/^\d+(\.\d{1,18})?$/.test(cleaned)) return null;
  const [intPart, fracPart = ''] = cleaned.split('.');
  const paddedFrac = fracPart.padEnd(18, '0');
  const combined = `${intPart}${paddedFrac}`.replace(/^0+/, '') || '0';
  return combined === '0' ? null : combined;
}

function normalizeBtcAmount(rawAmount: string): string | null {
  const cleaned = rawAmount.trim();
  if (!cleaned) return null;
  if (!/^\d+(\.\d{1,8})?$/.test(cleaned)) return null;
  const num = Number(cleaned);
  if (!Number.isFinite(num) || num <= 0) return null;
  return cleaned;
}

interface CryptoPaymentQrGeneratorProps {
  onOpenQrGenerator?: () => void;
}

export default function CryptoPaymentQrGenerator({
  onOpenQrGenerator,
}: CryptoPaymentQrGeneratorProps) {
  const [network, setNetwork] = useState<CryptoNetwork>('btc');
  const [address, setAddress] = useState('');
  const [amount, setAmount] = useState('');
  const [label, setLabel] = useState('');
  const [copied, setCopied] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [qrError, setQrError] = useState('');
  const [openFaqIdx, setOpenFaqIdx] = useState(0);

  const config = NETWORK_CONFIGS[network];
  const trimmedAddress = address.trim();
  const trimmedLabel = label.trim();

  const validation = useMemo(() => validateAddress(network, address), [network, address]);

  const ethWei = useMemo(
    () => (network === 'eth' ? ethToWei(amount) : null),
    [network, amount]
  );

  const btcAmount = useMemo(
    () => (network === 'btc' ? normalizeBtcAmount(amount) : null),
    [network, amount]
  );

  const amountError = useMemo(() => {
    const cleaned = amount.trim();
    if (!cleaned) return '';
    if (network === 'btc' && !/^\d+(\.\d{1,8})?$/.test(cleaned)) {
      return 'Enter a valid non-negative BTC amount (up to 8 decimal places).';
    }
    if (network === 'eth' && !/^\d+(\.\d{1,18})?$/.test(cleaned)) {
      return 'Enter a valid non-negative ETH amount (up to 18 decimal places).';
    }
    return '';
  }, [network, amount]);

  const paymentUri = useMemo(() => {
    if (validation.status !== 'valid' || amountError) return '';

    const params: string[] = [];
    if (network === 'btc') {
      if (btcAmount) params.push(`amount=${encodeURIComponent(btcAmount)}`);
      if (trimmedLabel) params.push(`label=${encodeURIComponent(trimmedLabel)}`);
      const query = params.length ? `?${params.join('&')}` : '';
      return `bitcoin:${trimmedAddress}${query}`;
    }

    // Ethereum / EVM EIP-681
    if (ethWei) params.push(`value=${ethWei}`);
    if (trimmedLabel) params.push(`label=${encodeURIComponent(trimmedLabel)}`);
    const query = params.length ? `?${params.join('&')}` : '';
    return `ethereum:${trimmedAddress}${query}`;
  }, [network, trimmedAddress, validation.status, amountError, btcAmount, ethWei, trimmedLabel]);

  const previewUri = useMemo(() => {
    if (paymentUri) return paymentUri;
    if (network === 'btc') {
      return 'bitcoin:bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh?amount=0.005&label=Invoice%20104';
    }
    return 'ethereum:0x71C7656EC7ab88b098defB751B7401B5f6d8976F?value=10000000000000000';
  }, [paymentUri, network]);

  useEffect(() => {
    let cancelled = false;
    if (!paymentUri) {
      setQrDataUrl('');
      setQrError('');
      return;
    }

    QRCode.toDataURL(paymentUri, {
      width: 512,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#0F172A',
        light: '#FFFFFF',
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
          setQrDataUrl('');
          setQrError('Unable to generate QR code. Shorten the label or verify the address.');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [paymentUri]);

  const handleNetworkSwitch = (next: CryptoNetwork) => {
    if (next === network) return;
    setNetwork(next);
    setAddress('');
    setAmount('');
    setCopied(false);
    setQrDataUrl('');
    setQrError('');
  };

  const handleCopy = async () => {
    if (!paymentUri) return;
    try {
      await navigator.clipboard.writeText(paymentUri);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = paymentUri;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownloadQr = () => {
    if (!qrDataUrl) return;
    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = `${network}-payment-qr.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleClear = () => {
    setAddress('');
    setAmount('');
    setLabel('');
    setCopied(false);
  };

  return (
    <div className="space-y-10" id="crypto-payment-qr-root">
      {/* Main Interactive Tool Card */}
      <section className="rounded-2xl border border-slate-700/70 bg-[#0F172A] shadow-2xl overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-700/70">
          {/* Left Panel: Inputs */}
          <div className="lg:col-span-7 p-5 sm:p-7 space-y-6">
            {/* Network Toggle */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#E2E8F0] flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#10B981]" />
                  Network Standard
                </span>
                {(address || amount || label) && (
                  <button
                    type="button"
                    onClick={handleClear}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400 hover:text-[#E2E8F0] transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                    Reset
                  </button>
                )}
              </div>

              <div
                role="tablist"
                aria-label="Select cryptocurrency network"
                className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
              >
                {(['btc', 'eth'] as CryptoNetwork[]).map((netId) => {
                  const item = NETWORK_CONFIGS[netId];
                  const active = network === netId;
                  return (
                    <button
                      key={netId}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => handleNetworkSwitch(netId)}
                      className={`p-3 rounded-xl border text-left transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                        active
                          ? 'bg-[#38BDF8]/12 border-[#38BDF8]/60 text-[#E2E8F0]'
                          : 'bg-slate-900/70 border-slate-700/80 text-slate-400 hover:text-[#E2E8F0] hover:border-slate-600'
                      }`}
                    >
                      <div className="space-y-0.5 min-w-0">
                        <div className="text-sm font-bold flex items-center gap-1.5">
                          <span>{item.name}</span>
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-950/70 border border-slate-700/70 text-[#38BDF8]">
                            {item.symbol}
                          </span>
                        </div>
                        <div className="text-[11px] font-mono text-slate-400">
                          {item.standard} ({item.scheme})
                        </div>
                      </div>
                      <span
                        className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                          active ? 'bg-[#10B981]' : 'bg-slate-700'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Public Receiving Address */}
            <div className="space-y-2">
              <label
                htmlFor="crypto-address-input"
                className="text-xs font-semibold uppercase tracking-wider text-[#E2E8F0] block"
              >
                Public Receiving Address <span className="text-[#38BDF8]">*</span>
              </label>
              <input
                id="crypto-address-input"
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder={config.placeholder}
                autoComplete="off"
                spellCheck={false}
                className={`w-full h-11 px-3.5 rounded-xl bg-slate-950/80 border font-mono text-xs sm:text-sm text-[#E2E8F0] placeholder:text-slate-500 focus:outline-none transition-colors ${
                  validation.status === 'valid'
                    ? 'border-[#10B981]/60 focus:border-[#10B981]'
                    : validation.status === 'invalid'
                    ? 'border-rose-500/60 focus:border-rose-400'
                    : 'border-slate-700/80 focus:border-[#38BDF8]/70'
                }`}
              />
              <div className="flex items-start gap-1.5 text-[11px] leading-snug">
                {validation.status === 'valid' ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981] shrink-0 mt-0.5" />
                ) : validation.status === 'invalid' ? (
                  <AlertCircle className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
                ) : (
                  <ShieldCheck className="w-3.5 h-3.5 text-[#38BDF8] shrink-0 mt-0.5" />
                )}
                <span
                  className={
                    validation.status === 'valid'
                      ? 'text-[#10B981]'
                      : validation.status === 'invalid'
                      ? 'text-rose-300'
                      : 'text-slate-400'
                  }
                >
                  {validation.message}{' '}
                  <span className="text-slate-400">
                    Syntax validity does not verify wallet ownership.
                  </span>
                </span>
              </div>
            </div>

            {/* Optional Amount + Presets */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="crypto-amount-input"
                  className="text-xs font-semibold uppercase tracking-wider text-[#E2E8F0]"
                >
                  Payment Amount ({config.symbol}){' '}
                  <span className="text-slate-400 font-normal normal-case">(optional)</span>
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {config.presets.map((preset) => {
                    const isSelected = amount.trim() === preset;
                    return (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setAmount(preset)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-mono border transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#38BDF8]/15 border-[#38BDF8]/60 text-[#38BDF8]'
                            : 'bg-slate-900/70 border-slate-700/80 text-[#E2E8F0] hover:border-[#38BDF8]/50'
                        }`}
                      >
                        {preset} {config.symbol}
                      </button>
                    );
                  })}
                </div>
              </div>
              <input
                id="crypto-amount-input"
                type="text"
                inputMode="decimal"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder={network === 'btc' ? 'e.g. 0.005' : 'e.g. 0.05'}
                autoComplete="off"
                className="w-full h-11 px-3.5 rounded-xl bg-slate-950/80 border border-slate-700/80 focus:border-[#38BDF8]/70 focus:outline-none font-mono text-sm text-[#E2E8F0] placeholder:text-slate-500 transition-colors"
              />
              {amountError ? (
                <p className="text-[11px] text-rose-300 flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  {amountError}
                </p>
              ) : network === 'eth' && ethWei ? (
                <p className="text-[11px] font-mono text-slate-400">
                  EIP-681 wei value: <span className="text-[#38BDF8]">{ethWei}</span> wei
                </p>
              ) : null}
            </div>

            {/* Optional Label / Memo */}
            <div className="space-y-2">
              <label
                htmlFor="crypto-label-input"
                className="text-xs font-semibold uppercase tracking-wider text-[#E2E8F0] block"
              >
                Label / Memo{' '}
                <span className="text-slate-400 font-normal normal-case">
                  (optional, URL-encoded)
                </span>
              </label>
              <input
                id="crypto-label-input"
                type="text"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="e.g. Invoice #104 or Tip Jar"
                maxLength={120}
                className="w-full h-11 px-3.5 rounded-xl bg-slate-950/80 border border-slate-700/80 focus:border-[#38BDF8]/70 focus:outline-none text-sm text-[#E2E8F0] placeholder:text-slate-500 transition-colors"
              />
              {network === 'eth' && trimmedLabel && (
                <p className="text-[11px] text-slate-400">
                  Note: <code className="font-mono text-[#E2E8F0]">label</code> is standardized in
                  BIP-21 and may be ignored by some Ethereum/EVM wallets.
                </p>
              )}
            </div>

            {/* Privacy & Compliance Note */}
            <div className="rounded-xl border border-[#10B981]/25 bg-[#10B981]/8 p-3.5 flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
              <p className="text-xs text-[#E2E8F0] leading-relaxed">
                Runs 100% locally in your browser. No wallet connection, no private keys, no seed
                phrases, no custodial storage, and no financial advice.
              </p>
            </div>
          </div>

          {/* Right Panel: Live URI Output & QR Code */}
          <div className="lg:col-span-5 p-5 sm:p-7 bg-slate-950/45 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#E2E8F0] flex items-center gap-2">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      paymentUri ? 'bg-[#10B981]' : 'bg-slate-600'
                    }`}
                  />
                  Generated {config.standard} URI
                </span>
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#38BDF8]">
                  {paymentUri ? 'Ready' : 'Example Preview'}
                </span>
              </div>

              <div className="rounded-xl bg-slate-950 border border-slate-700/80 p-3.5 min-h-[76px] flex items-center">
                <code
                  className={`font-mono text-xs break-all leading-relaxed ${
                    paymentUri ? 'text-[#38BDF8]' : 'text-slate-500'
                  }`}
                >
                  {previewUri}
                </code>
              </div>

              <button
                type="button"
                onClick={handleCopy}
                disabled={!paymentUri}
                className={`w-full h-10 px-4 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors ${
                  paymentUri
                    ? 'bg-[#38BDF8] hover:bg-sky-400 text-[#0F172A] cursor-pointer'
                    : 'bg-slate-800/70 text-slate-500 border border-slate-700/70 cursor-not-allowed'
                }`}
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    Copy URI
                  </>
                )}
              </button>
            </div>

            {/* Live QR Code Preview */}
            <div className="pt-5 border-t border-slate-700/70 space-y-3.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#E2E8F0] flex items-center gap-1.5">
                  <QrCode className="w-3.5 h-3.5 text-[#38BDF8]" />
                  QR Code Preview
                </span>
                <span className="text-[11px] font-mono text-slate-400">512×512 PNG</span>
              </div>

              <div className="flex flex-col sm:flex-row lg:flex-col items-center gap-4">
                <div className="w-48 h-48 rounded-2xl bg-white p-2.5 flex items-center justify-center border border-slate-600/60 shadow-inner shrink-0">
                  {qrDataUrl ? (
                    <img
                      src={qrDataUrl}
                      alt={`QR code for ${config.name} payment URI`}
                      className="w-full h-full object-contain rounded"
                    />
                  ) : qrError ? (
                    <p className="text-[11px] text-rose-600 text-center px-2">{qrError}</p>
                  ) : (
                    <div className="flex flex-col items-center justify-center text-slate-500 gap-2 text-center px-3">
                      <QrCode className="w-10 h-10 text-slate-300" />
                      <span className="text-[11px] text-slate-500 leading-snug">
                        Enter a valid {config.symbol} address to generate a scannable QR code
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
                      ? 'bg-slate-900 hover:bg-slate-800 border-slate-600 text-[#E2E8F0] cursor-pointer'
                      : 'bg-slate-900/40 border-slate-800 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  <Download className="w-3.5 h-3.5 text-[#10B981]" />
                  Download QR (PNG)
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* AdSense-Safe Educational Content Below the Tool */}
      <article className="space-y-10 pt-2">
        {/* How BIP-21 & EIP-681 Payment URIs Work */}
        <section className="rounded-2xl border border-slate-700/70 bg-[#0F172A]/90 p-6 sm:p-8 space-y-5">
          <div className="space-y-2">
            <h2 className="text-xl sm:text-2xl font-heading font-bold text-[#E2E8F0] tracking-tight">
              How BIP-21 &amp; EIP-681 Payment URIs Work
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed max-w-3xl">
              Payment URIs bundle a receiving address with optional transaction parameters in a
              single machine-readable string so mobile and desktop wallets can pre-fill a transfer
              when scanning a QR code—reducing copy-paste mistakes and manual typing.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl border border-slate-700/80 bg-slate-950/60 p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#38BDF8]">
                <span className="w-2 h-2 rounded-full bg-[#10B981]" />
                Bitcoin (BIP-21)
              </div>
              <code className="block p-2.5 rounded-lg bg-[#0F172A] border border-slate-800 text-xs font-mono text-[#E2E8F0] break-all">
                bitcoin:bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh?amount=0.005&amp;label=Invoice%20104
              </code>
              <p className="text-xs text-slate-400 leading-relaxed">
                Uses decimal BTC for <code className="font-mono text-[#E2E8F0]">amount</code> and
                URL-encodes spaces and symbols inside{' '}
                <code className="font-mono text-[#E2E8F0]">label</code>.
              </p>
            </div>

            <div className="rounded-xl border border-slate-700/80 bg-slate-950/60 p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#38BDF8]">
                <span className="w-2 h-2 rounded-full bg-[#10B981]" />
                Ethereum / EVM (EIP-681)
              </div>
              <code className="block p-2.5 rounded-lg bg-[#0F172A] border border-slate-800 text-xs font-mono text-[#E2E8F0] break-all">
                ethereum:0x71C7656EC7ab88b098defB751B7401B5f6d8976F?value=10000000000000000
              </code>
              <p className="text-xs text-slate-400 leading-relaxed">
                Converts ETH into exact integer wei inside{' '}
                <code className="font-mono text-[#E2E8F0]">value</code> (1 ETH = 10<sup>18</sup>{' '}
                wei) so wallets parse the amount cleanly.
              </p>
            </div>
          </div>
        </section>

        {/* 3 Practical Use Cases */}
        <section className="space-y-4">
          <h2 className="text-xl sm:text-2xl font-heading font-bold text-[#E2E8F0] tracking-tight">
            3 Practical Use Cases
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-2xl border border-slate-700/70 bg-[#0F172A]/90 p-5 space-y-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#38BDF8]/12 border border-[#38BDF8]/30 flex items-center justify-center text-[#38BDF8]">
                <FileText className="w-4.5 h-4.5" />
              </div>
              <h3 className="text-sm font-bold text-[#E2E8F0]">Freelancer Invoices</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Embed a pre-filled payment URI or QR code directly on PDF invoices with the exact
                amount and invoice label so clients can pay accurately in one scan.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-700/70 bg-[#0F172A]/90 p-5 space-y-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#10B981]/12 border border-[#10B981]/30 flex items-center justify-center text-[#10B981]">
                <Heart className="w-4.5 h-4.5" />
              </div>
              <h3 className="text-sm font-bold text-[#E2E8F0]">Creator Donation QR Codes</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Add a clean QR code or payment link to open-source README files, stream overlays, or
                newsletters without connecting a custodial checkout processor.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-700/70 bg-[#0F172A]/90 p-5 space-y-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#38BDF8]/12 border border-[#38BDF8]/30 flex items-center justify-center text-[#38BDF8]">
                <Store className="w-4.5 h-4.5" />
              </div>
              <h3 className="text-sm font-bold text-[#E2E8F0]">Point-of-Sale &amp; Print Flyers</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Export the crisp 512×512 PNG QR code for countertop displays, market booths, or
                printed cards while preserving a bright border for reliable camera scanning.
              </p>
            </div>
          </div>
        </section>

        {/* Consent-Gated In-Content Ad Slot */}
        <AdSlot variant="in-content" className="rounded-xl" />

        {/* Frequently Asked Questions */}
        <section className="space-y-4" itemScope itemType="https://schema.org/FAQPage">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-4.5 h-4.5 text-[#38BDF8] shrink-0" />
            <h2 className="text-xl sm:text-2xl font-heading font-bold text-[#E2E8F0] tracking-tight">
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
                  className="rounded-xl border border-slate-700/70 bg-[#0F172A]/90 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                    className="w-full p-4 text-left flex items-center justify-between gap-4 hover:bg-slate-800/40 transition-colors cursor-pointer"
                  >
                    <span itemProp="name" className="text-sm font-semibold text-[#E2E8F0]">
                      {faq.question}
                    </span>
                    <ChevronRight
                      className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-90 text-[#38BDF8]' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div
                      itemProp="acceptedAnswer"
                      itemScope
                      itemType="https://schema.org/Answer"
                      className="px-4 pb-4 pt-1 border-t border-slate-800 text-xs sm:text-sm text-slate-300 leading-relaxed"
                    >
                      <p itemProp="text">{faq.answer}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Companion Tool Link */}
        <section className="rounded-xl border border-slate-700/70 bg-slate-950/50 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest text-[#38BDF8] font-bold">
              <BookOpen className="w-3.5 h-3.5" />
              Related Browser Tool
            </div>
            <p className="text-xs text-slate-300">
              Need custom colors, embedded logos, or SVG QR exports for general URLs and text?
            </p>
          </div>
          <a
            href="/qr-generator"
            onClick={(e) => {
              if (onOpenQrGenerator) {
                e.preventDefault();
                onOpenQrGenerator();
              }
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[#E2E8F0] text-xs font-semibold transition-colors shrink-0"
          >
            QR Code Generator
            <ArrowRight className="w-3.5 h-3.5 text-[#38BDF8]" />
          </a>
        </section>
      </article>
    </div>
  );
}
