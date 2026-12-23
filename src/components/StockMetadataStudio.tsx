import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import ExifReader from 'exifreader';
import { zipSync, strToU8 } from 'fflate';
import {
  UploadCloud,
  FileSpreadsheet,
  FileCode2,
  Copy,
  Check,
  Download,
  Trash2,
  Wand2,
  AlertTriangle,
  CheckCircle2,
  ShieldCheck,
  KeyRound,
  Sparkles,
  Image as ImageIcon,
  Film,
  PenTool,
  HelpCircle,
  ListChecks,
  Search,
  Replace,
  Plus,
  Loader2,
  Info,
  Archive,
  ChevronDown,
  ChevronUp,
  X,
  Scissors,
  SlidersHorizontal,
} from 'lucide-react';
import AdSlot from './AdSlot';

export type MarketplacePresetId = 'adobe-stock' | 'shutterstock' | 'vecteezy';

interface MarketplacePreset {
  id: MarketplacePresetId;
  label: string;
  shortLabel: string;
  headers: string[];
  minKeywords: number;
  maxKeywords: number;
  description: string;
}

const SUPPORTED_FORMATS = ['JPG', 'PNG', 'WebP', 'SVG', 'EPS', 'AI', 'MP4', 'MOV'];

const MARKETPLACE_PRESETS: Record<MarketplacePresetId, MarketplacePreset> = {
  'adobe-stock': {
    id: 'adobe-stock',
    label: 'Adobe Stock CSV',
    shortLabel: 'Adobe Stock',
    headers: ['Filename', 'Title', 'Keywords', 'Category', 'Releases'],
    minKeywords: 5,
    maxKeywords: 50,
    description:
      'Filename (≤30 chars), plain-text Title with no commas or special chars (≤70 chars), max 50 keywords ordered by importance, Category 1–21, Releases (≤30 chars). Max 5,000 rows / 1 MB.',
  },
  shutterstock: {
    id: 'shutterstock',
    label: 'Shutterstock CSV',
    shortLabel: 'Shutterstock',
    headers: ['Filename', 'Description', 'Keywords', 'Categories', 'Illustration', 'Mature Content', 'Editorial'],
    minKeywords: 7,
    maxKeywords: 50,
    description:
      'Exact Filename, Description (5–200 chars), 7–50 comma-separated keywords, 1–2 named Categories, and Yes/No agency flags.',
  },
  vecteezy: {
    id: 'vecteezy',
    label: 'Vecteezy / Generic CSV',
    shortLabel: 'Vecteezy / Generic',
    headers: ['Filename', 'Title', 'Description', 'Keywords'],
    minKeywords: 5,
    maxKeywords: 50,
    description:
      'Simple 4-column UTF-8 CSV. Toggle file extension off for FTP uploads or on for Add Data web uploads.',
  },
};

const ADOBE_CATEGORIES: Array<{ id: string; label: string }> = [
  { id: '', label: 'Select category (1–21)' },
  { id: '1', label: '1 – Animals' },
  { id: '2', label: '2 – Buildings & Architecture' },
  { id: '3', label: '3 – Business' },
  { id: '4', label: '4 – Drinks' },
  { id: '5', label: '5 – The Environment' },
  { id: '6', label: '6 – States of Mind' },
  { id: '7', label: '7 – Food' },
  { id: '8', label: '8 – Graphic Resources' },
  { id: '9', label: '9 – Hobbies & Leisure' },
  { id: '10', label: '10 – Industry' },
  { id: '11', label: '11 – Landscape' },
  { id: '12', label: '12 – Lifestyle' },
  { id: '13', label: '13 – People' },
  { id: '14', label: '14 – Plants & Flowers' },
  { id: '15', label: '15 – Culture & Religion' },
  { id: '16', label: '16 – Science' },
  { id: '17', label: '17 – Social Issues' },
  { id: '18', label: '18 – Sports' },
  { id: '19', label: '19 – Technology' },
  { id: '20', label: '20 – Transport' },
  { id: '21', label: '21 – Travel' },
];

const SHUTTERSTOCK_CATEGORIES = [
  'Abstract',
  'Animals/Wildlife',
  'Arts',
  'Backgrounds/Textures',
  'Beauty/Fashion',
  'Buildings/Landmarks',
  'Business/Finance',
  'Celebrities',
  'Education',
  'Food and drink',
  'Healthcare/Medical',
  'Holidays',
  'Industrial',
  'Interiors',
  'Miscellaneous',
  'Nature',
  'Objects',
  'Parks/Outdoor',
  'People',
  'Religion',
  'Science',
  'Signs/Symbols',
  'Sports/Recreation',
  'Technology',
  'Transportation',
  'Vintage',
];

const FAQ_ITEMS = [
  {
    question: 'Are my images, vectors, or videos uploaded to a server?',
    answer:
      'No. File parsing, metadata previews, keyword cleaning, validation, CSV generation, and XMP ZIP packaging all execute 100% locally in your browser memory. Files never leave your device.',
  },
  {
    question: 'Can I use the same CSV file for Adobe Stock and Shutterstock?',
    answer:
      'No. Each marketplace expects exact header names and rules—Adobe Stock requires Filename, Title, Keywords, Category (1–21), and Releases, while Shutterstock requires Filename, Description, Keywords (7–50), Categories (named), Illustration, Mature Content, and Editorial. Export a separate CSV for each preset from the same batch.',
  },
  {
    question: 'Why should I upload my media files before uploading the CSV?',
    answer:
      'Stock portals match CSV rows to media files already waiting in your upload queue using the exact Filename column. If you import the CSV first, rows for un-uploaded files are ignored or fail validation.',
  },
  {
    question: 'Do I need an account or paid API key to export CSV or XMP files?',
    answer:
      'No. All core editing, filename-to-title generation, keyword cleaning, Find & Replace, validation warnings, CSV exports, and single or ZIP XMP sidecar downloads are 100% free with no login, credits, or API key required.',
  },
];

type AssetKind = 'image' | 'vector' | 'video' | 'other';
type YesNo = 'No' | 'Yes';
type ReplaceTargetField = 'all' | 'title' | 'description' | 'keywords';

interface StockRow {
  id: string;
  selected: boolean;
  fileName: string;
  sizeBytes: number;
  kind: AssetKind;
  previewUrl?: string;
  dimensions?: string;
  durationSec?: number;
  metaNote?: string;
  title: string;
  description: string;
  keywords: string;
  category: string;
  releases: string;
  illustration: YesNo;
  matureContent: YesNo;
  editorial: YesNo;
}

interface KeywordAnalysis {
  rawCount: number;
  cleaned: string[];
  duplicates: string[];
  duplicatesRemoved: number;
  hasUppercase: boolean;
  cleanedString: string;
}

interface RowValidationIssue {
  field: 'filename' | 'title' | 'description' | 'keywords' | 'category' | 'releases';
  level: 'error' | 'warn';
  message: string;
}

const MAX_ADOBE_ROWS = 5000;
const MAX_ADOBE_BYTES = 1024 * 1024; // 1 MB
const SPECIAL_TITLE_REGEX = /[,;:"'!?@#$%^&*()=+[\]{}|\\/<>~`]/g;

function AutoGrowTextarea(
  props: React.TextareaHTMLAttributes<HTMLTextAreaElement>
) {
  const ref = useRef<HTMLTextAreaElement | null>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [props.value]);

  return (
    <textarea
      {...props}
      ref={ref}
      rows={1}
      className={`${props.className || ''} overflow-hidden resize-none`}
    />
  );
}

function classifyAssetKind(fileName: string, mimeType: string): AssetKind {
  const lower = fileName.toLowerCase();
  if (mimeType.startsWith('video/') || /\.(mp4|mov|webm|mkv|m4v|avi)$/.test(lower)) return 'video';
  if (mimeType === 'image/svg+xml' || /\.(svg|eps|ai|cdr|pdf)$/.test(lower)) return 'vector';
  if (mimeType.startsWith('image/') || /\.(jpe?g|png|webp|tiff?|avif|gif|heic)$/.test(lower)) return 'image';
  return 'other';
}

function getFileExtensionBadge(fileName: string): string {
  const match = fileName.match(/\.([^/.]+)$/);
  return match ? match[1].toUpperCase().slice(0, 5) : 'FILE';
}

function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function stripExtension(fileName: string): string {
  return fileName.replace(/\.[^/.]+$/, '');
}

function trimFilenameKeepingExt(fileName: string, maxLen: number): string {
  if (fileName.length <= maxLen) return fileName;
  const extMatch = fileName.match(/(\.[^/.]+)$/);
  const ext = extMatch ? extMatch[1] : '';
  const base = ext ? fileName.slice(0, -ext.length) : fileName;
  const allowedBaseLen = Math.max(1, maxLen - ext.length);
  const trimmedBase = base.slice(0, allowedBaseLen).replace(/[-_\s]+$/, '');
  return `${trimmedBase || base.slice(0, allowedBaseLen)}${ext}`;
}

function sanitizeAdobeTitle(title: string, maxLen = 70): string {
  const cleaned = title.replace(SPECIAL_TITLE_REGEX, ' ').replace(/\s+/g, ' ').trim();
  if (cleaned.length <= maxLen) return cleaned;
  return cleaned.slice(0, maxLen).replace(/\s+\S*$/, '').trim() || cleaned.slice(0, maxLen).trim();
}

function filenameToTitle(fileName: string): string {
  const base = stripExtension(fileName);
  const cleaned = base
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return base;
  const minor = new Set(['a', 'an', 'and', 'as', 'at', 'by', 'for', 'in', 'of', 'on', 'or', 'the', 'to', 'with']);
  return cleaned
    .split(' ')
    .map((word, idx) => {
      const low = word.toLowerCase();
      if (idx > 0 && minor.has(low)) return low;
      return low.charAt(0).toUpperCase() + low.slice(1);
    })
    .join(' ');
}

function analyzeKeywords(raw: string): KeywordAnalysis {
  const parts = raw
    .split(/[,\n;]+/)
    .map((k) => k.trim())
    .filter(Boolean);
  const seen = new Set<string>();
  const cleaned: string[] = [];
  const duplicates: string[] = [];
  let duplicatesRemoved = 0;
  let hasUppercase = false;

  for (const part of parts) {
    if (part !== part.toLowerCase()) hasUppercase = true;
    const normalized = part.toLowerCase();
    if (seen.has(normalized)) {
      duplicatesRemoved += 1;
      if (!duplicates.includes(normalized)) duplicates.push(normalized);
    } else {
      seen.add(normalized);
      cleaned.push(normalized);
    }
  }

  return {
    rawCount: parts.length,
    cleaned,
    duplicates,
    duplicatesRemoved,
    hasUppercase,
    cleanedString: cleaned.join(', '),
  };
}

function escapeCsvCell(value: string): string {
  const str = String(value ?? '');
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function escapeXml(value: string): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function formatVecteezyFilename(fileName: string, includeExtension: boolean): string {
  return includeExtension ? fileName : stripExtension(fileName);
}

function buildXmpSidecar(row: StockRow): string {
  const { cleaned: keywords } = analyzeKeywords(row.keywords);
  const kwXml = keywords
    .map((kw) => `          <rdf:li>${escapeXml(kw)}</rdf:li>`)
    .join('\n');

  return `<?xpacket begin="\uFEFF" id="W5M0MpCehiHzreSzNTczkc9d"?>
<x:xmpmeta xmlns:x="adobe:ns:meta/">
  <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
    <rdf:Description rdf:about=""
      xmlns:dc="http://purl.org/dc/elements/1.1/"
      xmlns:photoshop="http://ns.adobe.com/photoshop/1.0/"
      xmlns:xmp="http://ns.adobe.com/xap/1.0/">
      <dc:title>
        <rdf:Alt>
          <rdf:li xml:lang="x-default">${escapeXml(row.title)}</rdf:li>
        </rdf:Alt>
      </dc:title>
      <dc:description>
        <rdf:Alt>
          <rdf:li xml:lang="x-default">${escapeXml(row.description)}</rdf:li>
        </rdf:Alt>
      </dc:description>
      <photoshop:Headline>${escapeXml(row.title)}</photoshop:Headline>
${row.category ? `      <photoshop:Category>${escapeXml(row.category)}</photoshop:Category>\n` : ''}      <dc:subject>
        <rdf:Bag>
${kwXml}
        </rdf:Bag>
      </dc:subject>
    </rdf:Description>
  </rdf:RDF>
</x:xmpmeta>
<?xpacket end="w"?>`;
}

function validateRow(row: StockRow, preset: MarketplacePresetId): RowValidationIssue[] {
  const issues: RowValidationIssue[] = [];
  const kw = analyzeKeywords(row.keywords);

  if (!row.fileName.trim()) {
    issues.push({ field: 'filename', level: 'error', message: 'Filename is required' });
  }

  if (preset === 'adobe-stock') {
    if (row.fileName.length > 30) {
      issues.push({
        field: 'filename',
        level: 'warn',
        message: `Filename > 30 chars (${row.fileName.length}/30)`,
      });
    }
    if (!row.title.trim()) {
      issues.push({ field: 'title', level: 'warn', message: 'Missing Title' });
    } else {
      if (row.title.length > 70) {
        issues.push({
          field: 'title',
          level: 'warn',
          message: `Title > 70 chars (${row.title.length}/70)`,
        });
      }
      if (/[,;:"'!?@#$%^&*()=+[\]{}|\\/<>~`]/.test(row.title)) {
        issues.push({
          field: 'title',
          level: 'warn',
          message: 'Remove commas & special characters',
        });
      }
    }
    if (kw.cleaned.length > 50) {
      issues.push({
        field: 'keywords',
        level: 'error',
        message: `Keywords > 50 (${kw.cleaned.length}/50)`,
      });
    } else if (kw.cleaned.length < 5 && kw.cleaned.length > 0) {
      issues.push({
        field: 'keywords',
        level: 'warn',
        message: `Only ${kw.cleaned.length} keywords`,
      });
    }
    if (row.category.trim()) {
      const catNum = Number(row.category.trim());
      if (!Number.isInteger(catNum) || catNum < 1 || catNum > 21) {
        issues.push({ field: 'category', level: 'error', message: 'Category must be 1–21' });
      }
    }
    if (row.releases.length > 30) {
      issues.push({
        field: 'releases',
        level: 'warn',
        message: `Releases > 30 chars (${row.releases.length}/30)`,
      });
    }
  } else if (preset === 'shutterstock') {
    const descLen = row.description.trim().length;
    if (descLen < 5 || descLen > 200) {
      issues.push({
        field: 'description',
        level: 'error',
        message: `Description must be 5–200 chars (${descLen}/200)`,
      });
    }
    if (kw.cleaned.length < 7 || kw.cleaned.length > 50) {
      issues.push({
        field: 'keywords',
        level: 'error',
        message: `Keywords must be 7–50 (${kw.cleaned.length}/50)`,
      });
    }
    if (row.category.trim()) {
      const cats = row.category
        .split(',')
        .map((c) => c.trim())
        .filter(Boolean);
      if (cats.length > 2) {
        issues.push({
          field: 'category',
          level: 'error',
          message: `Max 2 categories (${cats.length})`,
        });
      }
    }
  } else {
    if (!row.title.trim()) {
      issues.push({ field: 'title', level: 'warn', message: 'Missing Title' });
    }
    if (kw.cleaned.length > 50) {
      issues.push({
        field: 'keywords',
        level: 'warn',
        message: `Keywords > 50 (${kw.cleaned.length}/50)`,
      });
    }
  }

  return issues;
}

function buildCsv(
  rows: StockRow[],
  preset: MarketplacePresetId,
  vecteezyIncludeExt: boolean
): string {
  const headerLine = MARKETPLACE_PRESETS[preset].headers.map(escapeCsvCell).join(',');

  const dataLines = rows.map((row) => {
    const cleanKeywords = analyzeKeywords(row.keywords).cleaned.slice(0, 50).join(', ');
    if (preset === 'adobe-stock') {
      const safeTitle = row.title.replace(/,/g, ' ').replace(/\s+/g, ' ').trim();
      return [row.fileName, safeTitle, cleanKeywords, row.category.trim(), row.releases.trim()]
        .map(escapeCsvCell)
        .join(',');
    }
    if (preset === 'shutterstock') {
      return [
        row.fileName,
        row.description.trim(),
        cleanKeywords,
        row.category.trim(),
        row.illustration,
        row.matureContent,
        row.editorial,
      ]
        .map(escapeCsvCell)
        .join(',');
    }
    return [
      formatVecteezyFilename(row.fileName, vecteezyIncludeExt),
      row.title.trim(),
      row.description.trim(),
      cleanKeywords,
    ]
      .map(escapeCsvCell)
      .join(',');
  });

  return [headerLine, ...dataLines].join('\n');
}

function extractStringTag(tags: Record<string, any>, keys: string[]): string {
  for (const key of keys) {
    const entry = tags[key];
    if (!entry) continue;
    const raw = Array.isArray(entry) ? entry : entry.description ?? entry.value;
    if (typeof raw === 'string' && raw.trim()) return raw.trim();
    if (Array.isArray(raw)) {
      const vals = raw
        .map((e) => (typeof e === 'string' ? e : e?.description ?? e?.value ?? ''))
        .map((v) => String(v).trim())
        .filter(Boolean);
      if (vals.length) return vals.join(', ');
    }
  }
  return '';
}

async function readVideoMeta(file: File): Promise<{ width: number; height: number; duration: number } | null> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement('video');
    video.preload = 'metadata';
    const done = (result: { width: number; height: number; duration: number } | null) => {
      video.removeAttribute('src');
      video.load();
      URL.revokeObjectURL(url);
      resolve(result);
    };
    const timer = window.setTimeout(() => done(null), 3000);
    video.onloadedmetadata = () => {
      window.clearTimeout(timer);
      done({
        width: video.videoWidth || 0,
        height: video.videoHeight || 0,
        duration: Number.isFinite(video.duration) ? video.duration : 0,
      });
    };
    video.onerror = () => {
      window.clearTimeout(timer);
      done(null);
    };
    video.src = url;
  });
}

async function parseFileToRow(file: File): Promise<StockRow> {
  const kind = classifyAssetKind(file.name, file.type);
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  let previewUrl: string | undefined;
  let dimensions: string | undefined;
  let durationSec: number | undefined;
  let metaNote: string | undefined;
  let title = '';
  let description = '';
  let keywords = '';

  if (kind === 'image') {
    previewUrl = URL.createObjectURL(file);
    try {
      const buffer = await file.arrayBuffer();
      const tags = ExifReader.load(buffer, { expanded: false }) as Record<string, any>;
      const w = tags['Image Width']?.value || tags['PixelXDimension']?.value;
      const h = tags['Image Height']?.value || tags['PixelYDimension']?.value;
      if (w && h) dimensions = `${w}×${h}`;
      title = extractStringTag(tags, ['title', 'Title', 'Object Name', 'Headline', 'XPTitle']);
      description = extractStringTag(tags, ['description', 'ImageDescription', 'Caption/Abstract', 'XPComment']);
      keywords = extractStringTag(tags, ['subject', 'Keywords', 'XPKeywords']);
      metaNote = title || description || keywords ? 'Embedded tags read' : 'No embedded tags';
    } catch {
      metaNote = 'No readable header';
    }
  } else if (kind === 'vector' && (file.type === 'image/svg+xml' || file.name.toLowerCase().endsWith('.svg'))) {
    previewUrl = URL.createObjectURL(file);
    try {
      const text = await file.text();
      const doc = new DOMParser().parseFromString(text, 'image/svg+xml');
      title = doc.querySelector('title')?.textContent?.trim() || '';
      description = doc.querySelector('desc')?.textContent?.trim() || '';
      const vb = doc.querySelector('svg')?.getAttribute('viewBox');
      if (vb) {
        const parts = vb.trim().split(/[\s,]+/);
        if (parts.length === 4) dimensions = `${parts[2]}×${parts[3]}`;
      }
      metaNote = title || description ? 'SVG tags read' : 'SVG loaded';
    } catch {
      metaNote = 'SVG loaded';
    }
  } else if (kind === 'video') {
    const meta = await readVideoMeta(file);
    if (meta) {
      if (meta.width && meta.height) dimensions = `${meta.width}×${meta.height}`;
      durationSec = meta.duration;
      metaNote = 'Video meta read';
    } else {
      metaNote = 'CSV/XMP ready';
    }
  } else {
    metaNote = 'CSV/XMP ready';
  }

  return {
    id,
    selected: true,
    fileName: file.name,
    sizeBytes: file.size,
    kind,
    previewUrl,
    dimensions,
    durationSec,
    metaNote,
    title: title || filenameToTitle(file.name),
    description: description || '',
    keywords: keywords ? analyzeKeywords(keywords).cleanedString : '',
    category: '',
    releases: '',
    illustration: kind === 'vector' ? 'Yes' : 'No',
    matureContent: 'No',
    editorial: 'No',
  };
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

interface StockMetadataStudioProps {
  onNavigateTab?: (tab: string) => void;
}

export default function StockMetadataStudio({ onNavigateTab }: StockMetadataStudioProps) {
  const [rows, setRows] = useState<StockRow[]>([]);
  const [preset, setPreset] = useState<MarketplacePresetId>('adobe-stock');
  const [vecteezyIncludeExt, setVecteezyIncludeExt] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [copiedCsv, setCopiedCsv] = useState(false);
  const [expandedXmpRowId, setExpandedXmpRowId] = useState<string | null>(null);

  // Batch Tools: Find & Replace + Apply to Selected
  const [showBatchTools, setShowBatchTools] = useState(false);
  const [findText, setFindText] = useState('');
  const [replaceText, setReplaceText] = useState('');
  const [replaceField, setReplaceField] = useState<ReplaceTargetField>('all');
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [bulkCategory, setBulkCategory] = useState('');
  const [bulkReleases, setBulkReleases] = useState('');
  const [bulkKeywords, setBulkKeywords] = useState('');
  const [bulkKeywordMode, setBulkKeywordMode] = useState<'append' | 'replace'>('append');
  const [bulkIllustration, setBulkIllustration] = useState<YesNo | ''>('');
  const [bulkMature, setBulkMature] = useState<YesNo | ''>('');
  const [bulkEditorial, setBulkEditorial] = useState<YesNo | ''>('');

  // Optional BYO API Key (collapsed & session-only, off by default)
  const [byoOpen, setByoOpen] = useState(false);
  const [byoApiKey, setByoApiKey] = useState('');
  const [byoError, setByoError] = useState<string | null>(null);
  const [isSuggesting, setIsSuggesting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const objectUrlsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const urls = objectUrlsRef.current;
    return () => {
      urls.forEach((u) => URL.revokeObjectURL(u));
      urls.clear();
    };
  }, []);

  const flash = useCallback((msg: string) => {
    setStatusMessage(msg);
    window.setTimeout(() => {
      setStatusMessage((curr) => (curr === msg ? null : curr));
    }, 3500);
  }, []);

  const handleFiles = useCallback(
    async (fileList: FileList | File[]) => {
      const files = Array.from(fileList);
      if (!files.length) return;
      setIsParsing(true);
      try {
        const parsed = await Promise.all(files.map((f) => parseFileToRow(f)));
        parsed.forEach((r) => {
          if (r.previewUrl) objectUrlsRef.current.add(r.previewUrl);
        });
        setRows((prev) => [...prev, ...parsed]);
        flash(`Added ${parsed.length} file${parsed.length === 1 ? '' : 's'} locally.`);
      } finally {
        setIsParsing(false);
      }
    },
    [flash]
  );

  const onDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragging(false);
      if (e.dataTransfer.files?.length) {
        void handleFiles(e.dataTransfer.files);
      }
    },
    [handleFiles]
  );

  const addSampleRows = () => {
    const sampleRows: StockRow[] = [
      {
        id: `sample-${Date.now()}-1`,
        selected: true,
        fileName: 'coffee_cup_linen.jpg',
        sizeBytes: 2451200,
        kind: 'image',
        dimensions: '4000×2667',
        metaNote: 'Sample asset',
        title: 'Minimal Ceramic Coffee Cup on Linen Table',
        description: 'White matte ceramic coffee cup on a textured linen table in soft morning sunlight.',
        keywords: 'coffee, ceramic cup, morning light, minimal, linen, cafe, warm shadow, breakfast',
        category: preset === 'adobe-stock' ? '4' : preset === 'shutterstock' ? 'Food and drink' : '',
        releases: '',
        illustration: 'No',
        matureContent: 'No',
        editorial: 'No',
      },
      {
        id: `sample-${Date.now()}-2`,
        selected: true,
        fileName: 'cloud_nodes_diagram.svg',
        sizeBytes: 42800,
        kind: 'vector',
        dimensions: '1920×1080',
        metaNote: 'Sample asset',
        title: 'Isometric Cloud Network Diagram Vector',
        description: 'Clean isometric vector illustration showing connected cloud server nodes and data flow.',
        keywords: 'cloud computing, network diagram, isometric, server, data flow, technology, vector, node',
        category: preset === 'adobe-stock' ? '19' : preset === 'shutterstock' ? 'Technology' : '',
        releases: '',
        illustration: 'Yes',
        matureContent: 'No',
        editorial: 'No',
      },
    ];
    setRows((prev) => [...prev, ...sampleRows]);
    flash('Loaded 2 sample rows to test validation, CSV, and XMP ZIP export.');
  };

  const updateRow = useCallback((id: string, patch: Partial<StockRow>) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  }, []);

  const removeRow = useCallback((id: string) => {
    setRows((prev) => {
      const target = prev.find((r) => r.id === id);
      if (target?.previewUrl) {
        URL.revokeObjectURL(target.previewUrl);
        objectUrlsRef.current.delete(target.previewUrl);
      }
      return prev.filter((r) => r.id !== id);
    });
    setExpandedXmpRowId((curr) => (curr === id ? null : curr));
  }, []);

  const clearAllRows = () => {
    rows.forEach((r) => {
      if (r.previewUrl) {
        URL.revokeObjectURL(r.previewUrl);
        objectUrlsRef.current.delete(r.previewUrl);
      }
    });
    setRows([]);
    setExpandedXmpRowId(null);
    flash('Cleared batch workspace.');
  };

  const addEmptyRow = () => {
    const newRow: StockRow = {
      id: `manual-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      selected: true,
      fileName: `asset_${rows.length + 1}.jpg`,
      sizeBytes: 0,
      kind: 'image',
      metaNote: 'Manual row',
      title: '',
      description: '',
      keywords: '',
      category: '',
      releases: '',
      illustration: 'No',
      matureContent: 'No',
      editorial: 'No',
    };
    setRows((prev) => [...prev, newRow]);
  };

  const selectedCount = useMemo(() => rows.filter((r) => r.selected).length, [rows]);
  const allSelected = rows.length > 0 && selectedCount === rows.length;

  const toggleSelectAll = () => {
    setRows((prev) => prev.map((r) => ({ ...r, selected: !allSelected })));
  };

  const handleAutoTitleSelected = () => {
    const useSelected = selectedCount > 0;
    setRows((prev) =>
      prev.map((r) =>
        !useSelected || r.selected ? { ...r, title: filenameToTitle(r.fileName) } : r
      )
    );
    flash(`Generated Title Case titles for ${useSelected ? selectedCount : rows.length} row(s).`);
  };

  const handleCleanKeywordsSelected = () => {
    const useSelected = selectedCount > 0;
    let totalRemoved = 0;
    setRows((prev) =>
      prev.map((r) => {
        if (useSelected && !r.selected) return r;
        const analysis = analyzeKeywords(r.keywords);
        totalRemoved += analysis.duplicatesRemoved;
        return { ...r, keywords: analysis.cleanedString };
      })
    );
    flash(`Normalized lowercase & deduped keywords (${totalRemoved} duplicate(s) removed).`);
  };

  const handleFindReplace = () => {
    if (!findText) return;
    const escaped = findText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, caseSensitive ? 'g' : 'gi');
    const targetSelected = selectedCount > 0;
    let changes = 0;

    setRows((prev) =>
      prev.map((r) => {
        if (targetSelected && !r.selected) return r;
        const next = { ...r };
        const fields: Array<'title' | 'description' | 'keywords'> =
          replaceField === 'all' ? ['title', 'description', 'keywords'] : [replaceField];
        for (const f of fields) {
          const updated = next[f].replace(regex, replaceText);
          if (updated !== next[f]) {
            next[f] = f === 'keywords' ? analyzeKeywords(updated).cleanedString : updated;
            changes += 1;
          }
        }
        return next;
      })
    );
    flash(`Replaced text across ${changes} field(s).`);
  };

  const handleApplyToSelected = () => {
    if (selectedCount === 0) return;
    setRows((prev) =>
      prev.map((r) => {
        if (!r.selected) return r;
        const next = { ...r };
        if (bulkCategory.trim()) next.category = bulkCategory.trim();
        if (bulkReleases.trim()) next.releases = bulkReleases.trim();
        if (bulkKeywords.trim()) {
          next.keywords =
            bulkKeywordMode === 'append'
              ? analyzeKeywords(`${r.keywords}, ${bulkKeywords}`).cleanedString
              : analyzeKeywords(bulkKeywords).cleanedString;
        }
        if (bulkIllustration) next.illustration = bulkIllustration;
        if (bulkMature) next.matureContent = bulkMature;
        if (bulkEditorial) next.editorial = bulkEditorial;
        return next;
      })
    );
    flash(`Applied batch updates to ${selectedCount} selected row(s).`);
  };

  const csvContent = useMemo(
    () => buildCsv(rows, preset, vecteezyIncludeExt),
    [rows, preset, vecteezyIncludeExt]
  );

  const csvByteSize = useMemo(() => new TextEncoder().encode(csvContent).length, [csvContent]);

  const rowIssuesMap = useMemo(() => {
    const map = new Map<string, RowValidationIssue[]>();
    for (const row of rows) {
      map.set(row.id, validateRow(row, preset));
    }
    return map;
  }, [rows, preset]);

  const { totalIssueCount, errorCount } = useMemo(() => {
    let total = 0;
    let errors = 0;
    rowIssuesMap.forEach((arr) => {
      total += arr.length;
      errors += arr.filter((i) => i.level === 'error').length;
    });
    return { totalIssueCount: total, errorCount: errors };
  }, [rowIssuesMap]);

  const adobeBatchWarnings = useMemo(() => {
    if (preset !== 'adobe-stock') return [];
    const warnings: string[] = [];
    if (rows.length > MAX_ADOBE_ROWS) {
      warnings.push(`Row count (${rows.length}) exceeds Adobe Stock's 5,000-row CSV limit.`);
    }
    if (csvByteSize > MAX_ADOBE_BYTES) {
      warnings.push(`CSV size (${formatBytes(csvByteSize)}) exceeds Adobe Stock's 1 MB CSV limit.`);
    }
    return warnings;
  }, [preset, rows.length, csvByteSize]);

  const handleExportCsv = () => {
    if (!rows.length) return;
    const dateStamp = new Date().toISOString().split('T')[0];
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    downloadBlob(blob, `${preset}-metadata-${dateStamp}.csv`);
    flash(`Exported ${rows.length} row(s) as ${MARKETPLACE_PRESETS[preset].label} (${formatBytes(csvByteSize)}).`);
  };

  const handleCopyCsv = async () => {
    if (!rows.length) return;
    try {
      await navigator.clipboard.writeText(csvContent);
      setCopiedCsv(true);
      window.setTimeout(() => setCopiedCsv(false), 1800);
    } catch {
      flash('Clipboard blocked—use Export CSV to download.');
    }
  };

  const handleDownloadSingleXmp = (row: StockRow) => {
    const xmp = buildXmpSidecar(row);
    const base = stripExtension(row.fileName) || 'asset';
    downloadBlob(new Blob([xmp], { type: 'application/rdf+xml;charset=utf-8;' }), `${base}.xmp`);
    flash(`Downloaded ${base}.xmp sidecar.`);
  };

  const handleDownloadXmpZip = () => {
    if (!rows.length) return;
    const filesMap: Record<string, Uint8Array> = {};
    const usedNames = new Map<string, number>();

    for (const row of rows) {
      const base = stripExtension(row.fileName).replace(/[\\/:*?"<>|]/g, '_') || 'asset';
      const count = usedNames.get(base) || 0;
      usedNames.set(base, count + 1);
      const uniqueName = count === 0 ? `${base}.xmp` : `${base}_${count}.xmp`;
      filesMap[uniqueName] = strToU8(buildXmpSidecar(row));
    }

    const zipped = zipSync(filesMap, { level: 6 });
    const zipBytes = new Uint8Array(zipped);
    const dateStamp = new Date().toISOString().split('T')[0];
    downloadBlob(new Blob([zipBytes], { type: 'application/zip' }), `stock-xmp-sidecars-${dateStamp}.zip`);
    flash(`Downloaded ${rows.length} .xmp sidecar(s) in ZIP archive.`);
  };

  const handleByoSuggest = async () => {
    const targetRow = rows.find((r) => r.selected) || rows[0];
    if (!targetRow || !byoApiKey.trim()) return;
    setIsSuggesting(true);
    setByoError(null);
    try {
      const promptText = `Return strict JSON with keys "title" (plain text, no commas or special characters, <=70 chars), "description" (1 factual sentence, <=190 chars), and "keywords" (array of 20-30 lowercase relevant keywords ordered most important first, no brand names or filler).
Filename: ${targetRow.fileName}
Current title: ${targetRow.title}
Current description: ${targetRow.description}`;

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(byoApiKey.trim())}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: promptText }] }],
            generationConfig: { temperature: 0.3, responseMimeType: 'application/json' },
          }),
        }
      );
      if (!res.ok) {
        throw new Error(`Provider returned HTTP ${res.status}. Verify your API key and quota.`);
      }
      const data = await res.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      const parsed = JSON.parse(rawText);
      const nextKeywords = Array.isArray(parsed.keywords)
        ? analyzeKeywords(parsed.keywords.join(', ')).cleaned.slice(0, 50).join(', ')
        : targetRow.keywords;
      updateRow(targetRow.id, {
        title: typeof parsed.title === 'string' && parsed.title.trim() ? parsed.title.trim() : targetRow.title,
        description:
          typeof parsed.description === 'string' && parsed.description.trim()
            ? parsed.description.trim()
            : targetRow.description,
        keywords: nextKeywords,
      });
      flash(`Updated metadata for ${targetRow.fileName} using your session API key.`);
    } catch (err) {
      setByoError(err instanceof Error ? err.message : 'Unable to generate suggestions.');
    } finally {
      setIsSuggesting(false);
    }
  };

  const activePreset = MARKETPLACE_PRESETS[preset];

  return (
    <div className="space-y-8" id="stock-metadata-studio-root">
      {/* Privacy & Compliance Notice */}
      <div className="rounded-xl border border-[#10B981]/30 bg-[#111C33] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-start sm:items-center gap-2.5 text-xs text-[#E2E8F0]">
          <span className="w-2 h-2 rounded-full bg-[#10B981] shrink-0 mt-1 sm:mt-0" />
          <p className="leading-relaxed">
            Runs 100% locally in your browser. Files never leave your device, no account is required, and auto-formatted metadata should be reviewed for model/property releases, trademarks, and editorial accuracy before submission.
          </p>
        </div>
        {statusMessage && (
          <span className="text-[11px] font-mono text-[#38BDF8] shrink-0">{statusMessage}</span>
        )}
      </div>

      {/* Main Studio Shell */}
      <section className="rounded-2xl border border-[rgba(148,163,184,0.16)] bg-[#0F172A] p-4 sm:p-6 lg:p-7 shadow-2xl space-y-6">
        {/* Preset Selector & Export Header */}
        <div className="flex flex-col xl:flex-row xl:items-start justify-between gap-5 pb-5 border-b border-[rgba(148,163,184,0.16)]">
          <div className="space-y-2.5 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              {(Object.keys(MARKETPLACE_PRESETS) as MarketplacePresetId[]).map((pid) => {
                const p = MARKETPLACE_PRESETS[pid];
                const isActive = preset === pid;
                return (
                  <button
                    key={pid}
                    type="button"
                    onClick={() => setPreset(pid)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                      isActive
                        ? 'bg-[#38BDF8]/15 border-[#38BDF8] text-[#38BDF8] shadow-[0_0_20px_rgba(56,189,248,0.12)]'
                        : 'bg-[#111C33] border-[rgba(148,163,184,0.16)] text-slate-300 hover:text-[#E2E8F0] hover:border-slate-500'
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-400">
              <span>
                Headers:{' '}
                <code className="font-mono text-[#E2E8F0] bg-[#111C33] px-2 py-0.5 rounded border border-[rgba(148,163,184,0.16)] text-[11px]">
                  {activePreset.headers.join(', ')}
                </code>
              </span>
              {preset === 'vecteezy' && (
                <label className="inline-flex items-center gap-2 text-[#38BDF8] font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={vecteezyIncludeExt}
                    onChange={(e) => setVecteezyIncludeExt(e.target.checked)}
                    className="accent-[#38BDF8] cursor-pointer"
                  />
                  Include file extension in Filename ({vecteezyIncludeExt ? 'Add Data web upload' : 'FTP upload'})
                </label>
              )}
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">{activePreset.description}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={!rows.length}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#38BDF8] hover:bg-sky-300 disabled:opacity-40 disabled:cursor-not-allowed text-slate-950 text-xs font-bold transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Export CSV ({rows.length})
            </button>
            <button
              type="button"
              onClick={() => void handleCopyCsv()}
              disabled={!rows.length}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#111C33] hover:bg-[#162238] disabled:opacity-40 disabled:cursor-not-allowed border border-[rgba(148,163,184,0.16)] text-[#E2E8F0] text-xs font-semibold transition-colors cursor-pointer"
            >
              {copiedCsv ? <Check className="w-3.5 h-3.5 text-[#10B981]" /> : <Copy className="w-3.5 h-3.5 text-[#38BDF8]" />}
              {copiedCsv ? 'Copied' : 'Copy CSV'}
            </button>
            <button
              type="button"
              onClick={handleDownloadXmpZip}
              disabled={!rows.length}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#111C33] hover:bg-[#10B981]/10 disabled:opacity-40 disabled:cursor-not-allowed border border-[#10B981]/40 text-[#10B981] text-xs font-semibold transition-colors cursor-pointer"
            >
              <Archive className="w-3.5 h-3.5" />
              XMP ZIP
            </button>
          </div>
        </div>

        {/* 1. Command-Deck Dropzone Header */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={onDrop}
          className={`relative overflow-hidden rounded-2xl border-2 border-dashed min-h-[124px] p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-5 transition-all ${
            isDragging
              ? 'border-[#38BDF8] bg-[radial-gradient(circle_at_top_left,rgba(56,189,248,0.16),rgba(17,28,51,0.95)_65%)]'
              : 'border-[rgba(148,163,184,0.28)] bg-[#111C33] hover:border-[#38BDF8]/60 hover:bg-[radial-gradient(circle_at_top_left,rgba(56,189,248,0.10),rgba(17,28,51,0.98)_60%)]'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".jpg,.jpeg,.png,.webp,.svg,.eps,.ai,.mp4,.mov,image/*,video/*"
            onChange={(e) => {
              if (e.target.files?.length) void handleFiles(e.target.files);
              e.target.value = '';
            }}
            className="hidden"
          />

          <div className="flex items-start sm:items-center gap-4 min-w-0">
            <div className="w-14 h-14 rounded-2xl bg-[#162238] border border-[#38BDF8]/30 flex items-center justify-center text-[#38BDF8] shrink-0 shadow-[0_0_24px_rgba(56,189,248,0.12)]">
              {isParsing ? <Loader2 className="w-6 h-6 animate-spin" /> : <UploadCloud className="w-6 h-6" />}
            </div>
            <div className="space-y-2 min-w-0">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-[#E2E8F0] tracking-tight">
                  Drop stock media to build your local batch
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Reads embedded EXIF/IPTC/XMP on photos, SVG title/desc tags, and video dimensions in browser memory.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {SUPPORTED_FORMATS.map((fmt) => (
                  <span
                    key={fmt}
                    className="px-2 py-0.5 rounded-md bg-[#0F172A] border border-[rgba(148,163,184,0.16)] text-[10px] font-mono font-semibold text-slate-300"
                  >
                    {fmt}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#38BDF8] hover:bg-sky-300 text-slate-950 text-xs font-bold transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Select Files
            </button>
            <button
              type="button"
              onClick={addEmptyRow}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#162238] hover:bg-slate-700/70 border border-[rgba(148,163,184,0.2)] text-[#E2E8F0] text-xs font-semibold transition-colors cursor-pointer"
            >
              + Blank Row
            </button>
            <button
              type="button"
              onClick={addSampleRows}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-transparent hover:bg-[#162238] border border-[rgba(148,163,184,0.2)] text-slate-300 hover:text-[#E2E8F0] text-xs font-medium transition-colors cursor-pointer"
            >
              Load Sample Batch
            </button>
          </div>
        </div>

        {/* Batch Limits / Adobe Warnings */}
        {adobeBatchWarnings.length > 0 && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-300 flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              {adobeBatchWarnings.map((w) => (
                <p key={w}>{w}</p>
              ))}
            </div>
          </div>
        )}

        {/* 2. Sticky Batch Telemetry & Action Bar */}
        {rows.length > 0 && (
          <div className="sticky top-3 z-20 rounded-xl border border-[rgba(148,163,184,0.18)] bg-[#111C33]/95 backdrop-blur-md p-3 sm:px-4 shadow-lg space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              {/* Segmented Status Telemetry Pills */}
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-[#0F172A] border border-[rgba(148,163,184,0.16)] text-xs text-[#E2E8F0] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={toggleSelectAll}
                    className="accent-[#38BDF8] cursor-pointer"
                  />
                  <span className="font-mono text-[11px]">
                    {selectedCount}/{rows.length} selected
                  </span>
                </label>

                <div className="inline-flex items-center rounded-lg border border-[rgba(148,163,184,0.16)] bg-[#0F172A] overflow-hidden text-[11px] font-mono">
                  <span className="px-2.5 py-1.5 text-[#E2E8F0] border-r border-[rgba(148,163,184,0.16)]">
                    {rows.length} row{rows.length === 1 ? '' : 's'}
                  </span>
                  <span className="px-2.5 py-1.5 text-slate-300">
                    {formatBytes(csvByteSize)} CSV
                  </span>
                </div>

                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg font-mono text-[11px] font-semibold border ${
                    errorCount > 0
                      ? 'bg-rose-500/15 border-rose-500/40 text-rose-300'
                      : totalIssueCount > 0
                      ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                      : 'bg-[#10B981]/15 border-[#10B981]/40 text-[#10B981]'
                  }`}
                >
                  {totalIssueCount > 0 ? (
                    <>
                      <AlertTriangle className="w-3.5 h-3.5" />
                      {totalIssueCount} rule warning{totalIssueCount === 1 ? '' : 's'}
                    </>
                  ) : (
                    <>
                      <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
                      Ready for {activePreset.shortLabel}
                    </>
                  )}
                </span>
              </div>

              {/* Toolbar Actions + Compact Export Readiness Triggers */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleAutoTitleSelected}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#162238] hover:bg-[#38BDF8]/15 border border-[rgba(148,163,184,0.16)] hover:border-[#38BDF8]/50 text-[#E2E8F0] hover:text-[#38BDF8] text-[11px] font-semibold transition-colors cursor-pointer"
                >
                  <Wand2 className="w-3.5 h-3.5 text-[#38BDF8]" />
                  Filename-to-Title
                </button>
                <button
                  type="button"
                  onClick={handleCleanKeywordsSelected}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#162238] hover:bg-[#10B981]/15 border border-[rgba(148,163,184,0.16)] hover:border-[#10B981]/50 text-[#E2E8F0] hover:text-[#10B981] text-[11px] font-semibold transition-colors cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#10B981]" />
                  Clean &amp; Dedupe Tags
                </button>
                <button
                  type="button"
                  onClick={() => setShowBatchTools((v) => !v)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[11px] font-semibold transition-colors cursor-pointer ${
                    showBatchTools
                      ? 'bg-[#38BDF8]/15 border-[#38BDF8] text-[#38BDF8]'
                      : 'bg-[#162238] hover:bg-[#38BDF8]/10 border-[rgba(148,163,184,0.16)] text-[#E2E8F0]'
                  }`}
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  Find &amp; Bulk Apply
                </button>

                <span className="hidden sm:inline-block h-5 w-px bg-[rgba(148,163,184,0.2)] mx-0.5" />

                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#38BDF8] hover:bg-sky-300 text-slate-950 text-[11px] font-bold transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  CSV
                </button>
                <button
                  type="button"
                  onClick={handleDownloadXmpZip}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#10B981]/15 hover:bg-[#10B981]/25 border border-[#10B981]/40 text-[#10B981] text-[11px] font-bold transition-colors cursor-pointer"
                >
                  <Archive className="w-3.5 h-3.5" />
                  XMP ZIP
                </button>
                <button
                  type="button"
                  onClick={clearAllRows}
                  className="p-1.5 rounded-lg border border-[rgba(148,163,184,0.16)] text-slate-400 hover:text-rose-400 hover:border-rose-500/40 transition-colors cursor-pointer"
                  title="Clear all rows"
                  aria-label="Clear all rows"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Expandable Find & Replace + Apply to Selected Drawer */}
            {showBatchTools && (
              <div className="rounded-xl border border-[rgba(148,163,184,0.16)] bg-[#0F172A] p-4 grid grid-cols-1 lg:grid-cols-2 gap-5">
                <div className="space-y-2.5">
                  <p className="text-[11px] font-mono uppercase tracking-wider text-[#38BDF8] font-bold flex items-center gap-1.5">
                    <Replace className="w-3.5 h-3.5" />
                    Find &amp; Replace ({selectedCount > 0 ? `${selectedCount} selected` : 'all rows'})
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      value={findText}
                      onChange={(e) => setFindText(e.target.value)}
                      placeholder="Find text..."
                      className="rounded-lg border border-[rgba(148,163,184,0.2)] bg-[#111C33] px-3 py-2 text-xs text-[#E2E8F0] placeholder:text-slate-500 focus:border-[#38BDF8] focus:outline-none"
                    />
                    <input
                      type="text"
                      value={replaceText}
                      onChange={(e) => setReplaceText(e.target.value)}
                      placeholder="Replace with..."
                      className="rounded-lg border border-[rgba(148,163,184,0.2)] bg-[#111C33] px-3 py-2 text-xs text-[#E2E8F0] placeholder:text-slate-500 focus:border-[#38BDF8] focus:outline-none"
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <select
                      value={replaceField}
                      onChange={(e) => setReplaceField(e.target.value as ReplaceTargetField)}
                      className="rounded-lg border border-[rgba(148,163,184,0.2)] bg-[#111C33] px-2.5 py-1.5 text-slate-200 focus:outline-none"
                    >
                      <option value="all">All text fields</option>
                      <option value="title">Title only</option>
                      <option value="description">Description only</option>
                      <option value="keywords">Keywords only</option>
                    </select>
                    <label className="inline-flex items-center gap-1.5 text-slate-400 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={caseSensitive}
                        onChange={(e) => setCaseSensitive(e.target.checked)}
                        className="accent-[#38BDF8]"
                      />
                      Match case
                    </label>
                    <button
                      type="button"
                      onClick={handleFindReplace}
                      disabled={!findText}
                      className="ml-auto inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#38BDF8]/15 hover:bg-[#38BDF8]/25 disabled:opacity-40 border border-[#38BDF8]/40 text-[#38BDF8] text-xs font-semibold cursor-pointer"
                    >
                      <Search className="w-3.5 h-3.5" />
                      Run Replace
                    </button>
                  </div>
                </div>

                <div className="space-y-2.5 border-t lg:border-t-0 lg:border-l border-[rgba(148,163,184,0.16)] pt-4 lg:pt-0 lg:pl-5">
                  <p className="text-[11px] font-mono uppercase tracking-wider text-[#10B981] font-bold">
                    Apply to Selected Rows ({selectedCount})
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <input
                      type="text"
                      value={bulkCategory}
                      onChange={(e) => setBulkCategory(e.target.value)}
                      placeholder={preset === 'adobe-stock' ? 'Category (1–21)' : 'Category'}
                      className="rounded-lg border border-[rgba(148,163,184,0.2)] bg-[#111C33] px-3 py-2 text-xs text-[#E2E8F0] placeholder:text-slate-500 focus:border-[#38BDF8] focus:outline-none"
                    />
                    <input
                      type="text"
                      value={bulkReleases}
                      onChange={(e) => setBulkReleases(e.target.value)}
                      placeholder="Releases filename"
                      className="rounded-lg border border-[rgba(148,163,184,0.2)] bg-[#111C33] px-3 py-2 text-xs text-[#E2E8F0] placeholder:text-slate-500 focus:border-[#38BDF8] focus:outline-none"
                    />
                    <select
                      value={bulkKeywordMode}
                      onChange={(e) => setBulkKeywordMode(e.target.value as 'append' | 'replace')}
                      className="rounded-lg border border-[rgba(148,163,184,0.2)] bg-[#111C33] px-2.5 py-2 text-xs text-slate-200 focus:outline-none"
                    >
                      <option value="append">Append keywords</option>
                      <option value="replace">Replace keywords</option>
                    </select>
                  </div>
                  <input
                    type="text"
                    value={bulkKeywords}
                    onChange={(e) => setBulkKeywords(e.target.value)}
                    placeholder="Shared keywords (comma-separated)..."
                    className="w-full rounded-lg border border-[rgba(148,163,184,0.2)] bg-[#111C33] px-3 py-2 text-xs text-[#E2E8F0] placeholder:text-slate-500 focus:border-[#38BDF8] focus:outline-none"
                  />
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <select
                      value={bulkIllustration}
                      onChange={(e) => setBulkIllustration(e.target.value as YesNo | '')}
                      className="rounded-lg border border-[rgba(148,163,184,0.2)] bg-[#111C33] px-2.5 py-1.5 text-slate-300"
                    >
                      <option value="">Illustration: keep</option>
                      <option value="Yes">Illustration: Yes</option>
                      <option value="No">Illustration: No</option>
                    </select>
                    <select
                      value={bulkMature}
                      onChange={(e) => setBulkMature(e.target.value as YesNo | '')}
                      className="rounded-lg border border-[rgba(148,163,184,0.2)] bg-[#111C33] px-2.5 py-1.5 text-slate-300"
                    >
                      <option value="">Mature: keep</option>
                      <option value="Yes">Mature: Yes</option>
                      <option value="No">Mature: No</option>
                    </select>
                    <select
                      value={bulkEditorial}
                      onChange={(e) => setBulkEditorial(e.target.value as YesNo | '')}
                      className="rounded-lg border border-[rgba(148,163,184,0.2)] bg-[#111C33] px-2.5 py-1.5 text-slate-300"
                    >
                      <option value="">Editorial: keep</option>
                      <option value="Yes">Editorial: Yes</option>
                      <option value="No">Editorial: No</option>
                    </select>
                    <button
                      type="button"
                      onClick={handleApplyToSelected}
                      disabled={selectedCount === 0}
                      className="ml-auto px-3.5 py-1.5 rounded-lg bg-[#10B981]/15 hover:bg-[#10B981]/25 disabled:opacity-40 border border-[#10B981]/40 text-[#10B981] font-semibold cursor-pointer"
                    >
                      Apply Selected
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 3. Spacious Card-Row Batch Studio (Zero Horizontal Clipping) */}
        {rows.length === 0 ? (
          <div className="rounded-2xl border border-[rgba(148,163,184,0.16)] bg-[#111C33] p-10 text-center space-y-2.5">
            <FileSpreadsheet className="w-9 h-9 text-slate-500 mx-auto" />
            <p className="text-base font-bold text-[#E2E8F0]">Your batch studio is ready</p>
            <p className="text-xs text-slate-400 max-w-lg mx-auto leading-relaxed">
              Drop images, vectors, or video files above—or click &ldquo;Load Sample Batch&rdquo;—to edit spacious metadata cards, fix rule warnings in one click, and export Adobe Stock, Shutterstock, or Vecteezy CSV and XMP ZIP files.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {rows.map((row, rowIndex) => {
              const kw = analyzeKeywords(row.keywords);
              const issues = rowIssuesMap.get(row.id) || [];
              const fileIssues = issues.filter((i) => i.field === 'filename');
              const titleIssues = issues.filter((i) => i.field === 'title');
              const descIssues = issues.filter((i) => i.field === 'description');
              const kwIssues = issues.filter((i) => i.field === 'keywords');
              const catIssues = issues.filter((i) => i.field === 'category');
              const relIssues = issues.filter((i) => i.field === 'releases');
              const isXmpOpen = expandedXmpRowId === row.id;
              const extBadge = getFileExtensionBadge(row.fileName);
              const filenameOverAdobe = preset === 'adobe-stock' && row.fileName.length > 30;
              const titleOverAdobe = preset === 'adobe-stock' && row.title.length > 70;
              const titleHasSpecial =
                preset === 'adobe-stock' && /[,;:"'!?@#$%^&*()=+[\]{}|\\/<>~`]/.test(row.title);
              const relOverAdobe = preset === 'adobe-stock' && row.releases.length > 30;
              const descOutOfRange =
                preset === 'shutterstock' &&
                (row.description.trim().length < 5 || row.description.trim().length > 200);
              const kwCountBad =
                kw.cleaned.length > activePreset.maxKeywords ||
                (preset === 'shutterstock' && kw.cleaned.length < 7);

              return (
                <article
                  key={row.id}
                  className={`rounded-2xl border transition-colors bg-[#111C33] overflow-hidden ${
                    row.selected
                      ? 'border-[#38BDF8]/40 shadow-[0_0_0_1px_rgba(56,189,248,0.12)]'
                      : 'border-[rgba(148,163,184,0.16)]'
                  }`}
                >
                  {/* Top Asset Strip */}
                  <div className="bg-[#162238] px-4 sm:px-5 py-3.5 border-b border-[rgba(148,163,184,0.16)] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
                      <input
                        type="checkbox"
                        checked={row.selected}
                        onChange={(e) => updateRow(row.id, { selected: e.target.checked })}
                        aria-label={`Select ${row.fileName}`}
                        className="accent-[#38BDF8] w-4 h-4 shrink-0 mt-2 sm:mt-0 cursor-pointer"
                      />

                      <div className="w-12 h-12 rounded-xl bg-[#0F172A] border border-[rgba(148,163,184,0.2)] overflow-hidden flex items-center justify-center shrink-0">
                        {row.previewUrl ? (
                          <img src={row.previewUrl} alt="" className="w-full h-full object-cover" />
                        ) : row.kind === 'video' ? (
                          <Film className="w-5 h-5 text-[#38BDF8]" />
                        ) : row.kind === 'vector' ? (
                          <PenTool className="w-5 h-5 text-amber-400" />
                        ) : (
                          <ImageIcon className="w-5 h-5 text-slate-400" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                          <input
                            type="text"
                            value={row.fileName}
                            onChange={(e) => updateRow(row.id, { fileName: e.target.value })}
                            aria-label={`Filename for row ${rowIndex + 1}`}
                            className={`w-full sm:max-w-lg rounded-lg border bg-[#0F172A] px-3 py-1.5 text-xs font-mono text-[#E2E8F0] focus:outline-none ${
                              filenameOverAdobe
                                ? 'border-amber-500/70 focus:border-amber-400'
                                : 'border-[rgba(148,163,184,0.22)] focus:border-[#38BDF8]'
                            }`}
                          />
                          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                            <span className="px-2 py-0.5 rounded-md bg-[#0F172A] border border-[rgba(148,163,184,0.16)] text-[10px] font-mono font-bold text-[#38BDF8]">
                              {extBadge}
                            </span>
                            {row.dimensions && (
                              <span className="px-2 py-0.5 rounded-md bg-[#0F172A] border border-[rgba(148,163,184,0.16)] text-[10px] font-mono text-slate-300">
                                {row.dimensions}
                              </span>
                            )}
                            {preset === 'adobe-stock' && (
                              <span
                                className={`px-2 py-0.5 rounded-md border text-[10px] font-mono font-semibold ${
                                  filenameOverAdobe
                                    ? 'bg-amber-500/15 border-amber-500/50 text-amber-300'
                                    : 'bg-[#10B981]/10 border-[#10B981]/30 text-[#10B981]'
                                }`}
                              >
                                {row.fileName.length}/30
                              </span>
                            )}
                            {row.metaNote && (
                              <span className="text-[11px] text-slate-400 hidden sm:inline">
                                {row.metaNote}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Inline filename warning + one-click Trim */}
                        {fileIssues.length > 0 && (
                          <div className="flex flex-wrap items-center gap-2 text-[11px] text-amber-300">
                            <span className="inline-flex items-center gap-1">
                              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                              {fileIssues.map((i) => i.message).join(' • ')}
                            </span>
                            {filenameOverAdobe && (
                              <button
                                type="button"
                                onClick={() =>
                                  updateRow(row.id, {
                                    fileName: trimFilenameKeepingExt(row.fileName, 30),
                                  })
                                }
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/50 text-amber-200 font-semibold cursor-pointer"
                              >
                                <Scissors className="w-3 h-3" />
                                Trim to 30
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Row Actions */}
                    <div className="flex items-center gap-2 shrink-0 pl-7 sm:pl-0">
                      <button
                        type="button"
                        onClick={() => handleDownloadSingleXmp(row)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#0F172A] hover:bg-[#10B981]/15 border border-[rgba(148,163,184,0.2)] hover:border-[#10B981]/50 text-[#10B981] text-[11px] font-semibold transition-colors cursor-pointer"
                      >
                        <FileCode2 className="w-3.5 h-3.5" />
                        .XMP
                      </button>
                      <button
                        type="button"
                        onClick={() => setExpandedXmpRowId(isXmpOpen ? null : row.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0F172A] hover:border-[#38BDF8]/50 border border-[rgba(148,163,184,0.2)] text-slate-300 hover:text-[#38BDF8] text-[11px] font-medium transition-colors cursor-pointer"
                      >
                        {isXmpOpen ? 'Hide XMP' : 'Preview XMP'}
                      </button>
                      <button
                        type="button"
                        onClick={() => removeRow(row.id)}
                        aria-label={`Remove ${row.fileName}`}
                        className="p-1.5 rounded-lg bg-[#0F172A] border border-[rgba(148,163,184,0.2)] text-slate-400 hover:text-rose-400 hover:border-rose-500/40 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Main 2-Column Editor Grid */}
                  <div className="p-4 sm:p-5 space-y-5">
                    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
                      {/* Left Column: Title + Description */}
                      <div className="xl:col-span-5 space-y-4">
                        {/* Title (auto-expanding, zero inner scrollbar) */}
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <label className="font-semibold text-[#E2E8F0]">Title</label>
                            <div className="flex items-center gap-2 text-[11px] font-mono">
                              <span className={titleOverAdobe ? 'text-amber-300 font-semibold' : 'text-slate-400'}>
                                {row.title.length}
                                {preset === 'adobe-stock' ? '/70' : ''} chars
                              </span>
                              <button
                                type="button"
                                onClick={() => updateRow(row.id, { title: filenameToTitle(row.fileName) })}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#162238] hover:bg-[#38BDF8]/15 border border-[rgba(148,163,184,0.16)] text-[#38BDF8] font-sans font-semibold cursor-pointer"
                              >
                                <Wand2 className="w-3 h-3" />
                                Auto
                              </button>
                            </div>
                          </div>
                          <AutoGrowTextarea
                            value={row.title}
                            onChange={(e) => updateRow(row.id, { title: e.target.value })}
                            placeholder="Plain-text descriptive title (avoid commas on Adobe Stock)"
                            className={`w-full rounded-xl border bg-[#0F172A] px-3.5 py-2.5 text-sm text-[#E2E8F0] placeholder:text-slate-500 focus:outline-none leading-relaxed ${
                              titleIssues.length > 0
                                ? 'border-amber-500/60 focus:border-amber-400'
                                : 'border-[rgba(148,163,184,0.2)] focus:border-[#38BDF8]'
                            }`}
                          />
                          {titleIssues.length > 0 && (
                            <div className="flex flex-wrap items-center gap-2 text-[11px] text-amber-300">
                              <span className="inline-flex items-center gap-1">
                                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                                {titleIssues.map((i) => i.message).join(' • ')}
                              </span>
                              {(titleOverAdobe || titleHasSpecial) && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateRow(row.id, { title: sanitizeAdobeTitle(row.title, 70) })
                                  }
                                  className="px-2 py-0.5 rounded-md bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/50 text-amber-200 font-semibold cursor-pointer"
                                >
                                  Clean &amp; Shorten
                                </button>
                              )}
                            </div>
                          )}
                        </div>

                        {/* Description */}
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <label className="font-semibold text-[#E2E8F0]">Description</label>
                            <span
                              className={`text-[11px] font-mono ${
                                descOutOfRange ? 'text-rose-400 font-semibold' : 'text-slate-400'
                              }`}
                            >
                              {row.description.trim().length}/200 chars
                            </span>
                          </div>
                          <textarea
                            value={row.description}
                            onChange={(e) => updateRow(row.id, { description: e.target.value })}
                            placeholder="Write a clear factual sentence describing the subject and setting (5–200 chars for Shutterstock)."
                            className={`w-full min-h-[88px] rounded-xl border bg-[#0F172A] px-3.5 py-2.5 text-sm text-[#E2E8F0] placeholder:text-slate-500 focus:outline-none leading-relaxed resize-y ${
                              descIssues.length > 0
                                ? 'border-rose-500/60 focus:border-rose-400'
                                : 'border-[rgba(148,163,184,0.2)] focus:border-[#38BDF8]'
                            }`}
                          />
                          {descIssues.length > 0 && (
                            <p className="text-[11px] text-rose-300 flex items-center gap-1">
                              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                              {descIssues.map((i) => i.message).join(' • ')}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Right Column: Token-Aware Keywords Editor */}
                      <div className="xl:col-span-7 space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <label className="font-semibold text-[#E2E8F0]">
                            Keywords <span className="text-slate-400 font-normal">(comma-separated, most important first)</span>
                          </label>
                          <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                            <span
                              className={`px-2 py-0.5 rounded-md border font-semibold ${
                                kwCountBad
                                  ? 'bg-rose-500/15 border-rose-500/40 text-rose-300'
                                  : 'bg-[#10B981]/15 border-[#10B981]/30 text-[#10B981]'
                              }`}
                            >
                              {kw.cleaned.length}/{activePreset.maxKeywords}
                            </span>
                            {(kw.duplicatesRemoved > 0 || kw.hasUppercase) && (
                              <button
                                type="button"
                                onClick={() => updateRow(row.id, { keywords: kw.cleanedString })}
                                className="px-2 py-0.5 rounded-md bg-[#38BDF8]/15 hover:bg-[#38BDF8]/25 border border-[#38BDF8]/40 text-[#38BDF8] font-sans font-semibold cursor-pointer"
                              >
                                {kw.duplicatesRemoved > 0
                                  ? `Dedupe (-${kw.duplicatesRemoved})`
                                  : 'Lowercase'}
                              </button>
                            )}
                            {kw.cleaned.length > 50 && (
                              <button
                                type="button"
                                onClick={() =>
                                  updateRow(row.id, { keywords: kw.cleaned.slice(0, 50).join(', ') })
                                }
                                className="px-2 py-0.5 rounded-md bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/50 text-rose-200 font-sans font-semibold cursor-pointer"
                              >
                                Cap at 50
                              </button>
                            )}
                          </div>
                        </div>

                        <textarea
                          value={row.keywords}
                          onChange={(e) => updateRow(row.id, { keywords: e.target.value })}
                          onBlur={(e) => updateRow(row.id, { keywords: analyzeKeywords(e.target.value).cleanedString })}
                          placeholder="minimalist workspace, laptop, wooden desk, morning light, coffee cup..."
                          className={`w-full min-h-[88px] rounded-xl border bg-[#0F172A] px-3.5 py-2.5 text-sm text-[#E2E8F0] placeholder:text-slate-500 focus:outline-none leading-relaxed resize-y ${
                            kwCountBad
                              ? 'border-rose-500/60 focus:border-rose-400'
                              : 'border-[rgba(148,163,184,0.2)] focus:border-[#38BDF8]'
                          }`}
                        />

                        {kwIssues.length > 0 && (
                          <div className="flex flex-wrap items-center gap-2 text-[11px] text-amber-300">
                            <span className="inline-flex items-center gap-1">
                              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                              {kwIssues.map((i) => i.message).join(' • ')}
                            </span>
                          </div>
                        )}

                        {kw.duplicates.length > 0 && (
                          <p className="text-[11px] text-amber-300">
                            Duplicate detected: <span className="font-mono">{kw.duplicates.join(', ')}</span> — click Dedupe or blur the box to normalize.
                          </p>
                        )}

                        {/* Visual Token Strip */}
                        {kw.cleaned.length > 0 && (
                          <div className="rounded-xl border border-[rgba(148,163,184,0.14)] bg-[#0F172A]/75 p-2.5 flex flex-wrap gap-1.5 max-h-[120px] overflow-y-auto">
                            {kw.cleaned.map((tag, idx) => {
                              const isDup = kw.duplicates.includes(tag);
                              const isOver = idx >= activePreset.maxKeywords;
                              return (
                                <span
                                  key={`${tag}-${idx}`}
                                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-mono border ${
                                    isOver
                                      ? 'bg-rose-500/15 border-rose-500/40 text-rose-300'
                                      : isDup
                                      ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                                      : idx < 10
                                      ? 'bg-[#38BDF8]/10 border-[#38BDF8]/30 text-[#E2E8F0]'
                                      : 'bg-[#162238] border-[rgba(148,163,184,0.16)] text-slate-300'
                                  }`}
                                >
                                  <span className="text-[9px] text-slate-500">{idx + 1}</span>
                                  <span>{tag}</span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const next = kw.cleaned.filter((_, i) => i !== idx);
                                      updateRow(row.id, { keywords: next.join(', ') });
                                    }}
                                    aria-label={`Remove keyword ${tag}`}
                                    className="text-slate-500 hover:text-white cursor-pointer"
                                  >
                                    <X className="w-2.5 h-2.5" />
                                  </button>
                                </span>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Secondary Metadata Row: Category, Releases & Agency Toggles */}
                    <div className="rounded-xl bg-[#162238]/70 border border-[rgba(148,163,184,0.14)] p-3.5 grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                      <div className="md:col-span-4 space-y-1">
                        <label className="text-[11px] font-semibold text-slate-300 block">
                          {preset === 'shutterstock' ? 'Categories (1–2 named)' : 'Category'}
                        </label>
                        {preset === 'adobe-stock' ? (
                          <select
                            value={row.category}
                            onChange={(e) => updateRow(row.id, { category: e.target.value })}
                            className="w-full rounded-lg border border-[rgba(148,163,184,0.2)] bg-[#0F172A] px-3 py-2 text-xs text-[#E2E8F0] focus:border-[#38BDF8] focus:outline-none"
                          >
                            {ADOBE_CATEGORIES.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.label}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <input
                            type="text"
                            list="shutterstock-cats"
                            value={row.category}
                            onChange={(e) => updateRow(row.id, { category: e.target.value })}
                            placeholder="e.g., Technology, Business/Finance"
                            className="w-full rounded-lg border border-[rgba(148,163,184,0.2)] bg-[#0F172A] px-3 py-2 text-xs text-[#E2E8F0] placeholder:text-slate-500 focus:border-[#38BDF8] focus:outline-none"
                          />
                        )}
                        {catIssues.length > 0 && (
                          <p className="text-[11px] text-rose-300">{catIssues.map((i) => i.message).join(' • ')}</p>
                        )}
                      </div>

                      <div className="md:col-span-4 space-y-1">
                        <div className="flex items-center justify-between text-[11px]">
                          <label className="font-semibold text-slate-300">Releases (optional)</label>
                          {preset === 'adobe-stock' && row.releases.length > 0 && (
                            <span className={`font-mono ${relOverAdobe ? 'text-amber-300' : 'text-slate-400'}`}>
                              {row.releases.length}/30
                            </span>
                          )}
                        </div>
                        <input
                          type="text"
                          value={row.releases}
                          onChange={(e) => updateRow(row.id, { releases: e.target.value })}
                          placeholder="model_release.pdf"
                          className={`w-full rounded-lg border bg-[#0F172A] px-3 py-2 text-xs font-mono text-[#E2E8F0] placeholder:text-slate-500 focus:outline-none ${
                            relOverAdobe
                              ? 'border-amber-500/60 focus:border-amber-400'
                              : 'border-[rgba(148,163,184,0.2)] focus:border-[#38BDF8]'
                          }`}
                        />
                        {relIssues.length > 0 && (
                          <div className="flex items-center gap-2 text-[11px] text-amber-300">
                            <span>{relIssues.map((i) => i.message).join(' • ')}</span>
                            <button
                              type="button"
                              onClick={() =>
                                updateRow(row.id, {
                                  releases: trimFilenameKeepingExt(row.releases, 30),
                                })
                              }
                              className="underline font-semibold cursor-pointer"
                            >
                              Trim
                            </button>
                          </div>
                        )}
                      </div>

                      <div className="md:col-span-4 space-y-1">
                        <span className="text-[11px] font-semibold text-slate-300 block">Agency Flags</span>
                        <div className="flex flex-wrap gap-2">
                          {(
                            [
                              { key: 'illustration', label: 'Illustration', val: row.illustration },
                              { key: 'editorial', label: 'Editorial', val: row.editorial },
                              { key: 'matureContent', label: 'Mature Content', val: row.matureContent },
                            ] as const
                          ).map((flag) => {
                            const active = flag.val === 'Yes';
                            return (
                              <button
                                key={flag.key}
                                type="button"
                                onClick={() =>
                                  updateRow(row.id, {
                                    [flag.key]: active ? 'No' : 'Yes',
                                  } as Partial<StockRow>)
                                }
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold transition-colors cursor-pointer ${
                                  active
                                    ? 'bg-[#38BDF8]/15 border-[#38BDF8] text-[#38BDF8]'
                                    : 'bg-[#0F172A] border-[rgba(148,163,184,0.2)] text-slate-400 hover:text-[#E2E8F0]'
                                }`}
                              >
                                <span
                                  className={`w-1.5 h-1.5 rounded-full ${
                                    active ? 'bg-[#38BDF8]' : 'bg-slate-600'
                                  }`}
                                />
                                {flag.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* Optional Inline XMP Preview */}
                    {isXmpOpen && (
                      <div className="rounded-xl border border-[rgba(148,163,184,0.16)] bg-[#0F172A] p-3.5 space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-mono text-[#10B981]">
                            {stripExtension(row.fileName)}.xmp
                          </span>
                          <button
                            type="button"
                            onClick={() => handleDownloadSingleXmp(row)}
                            className="inline-flex items-center gap-1 text-[#38BDF8] hover:underline font-semibold cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5" />
                            Download .xmp
                          </button>
                        </div>
                        <pre className="text-[11px] font-mono text-slate-300 overflow-x-auto max-h-48 whitespace-pre leading-relaxed">
                          {buildXmpSidecar(row)}
                        </pre>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
            <datalist id="shutterstock-cats">
              {SHUTTERSTOCK_CATEGORIES.map((cat) => (
                <option key={cat} value={cat} />
              ))}
            </datalist>
          </div>
        )}

        {/* 4. Refined BYO API Key Drawer */}
        <div className="rounded-xl border border-[rgba(148,163,184,0.16)] border-l-4 border-l-[#10B981] bg-[#111C33] overflow-hidden">
          <button
            type="button"
            onClick={() => setByoOpen((v) => !v)}
            className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#162238]/60 transition-colors cursor-pointer"
          >
            <div className="flex items-start sm:items-center gap-3 min-w-0">
              <KeyRound className="w-4 h-4 text-[#38BDF8] shrink-0 mt-0.5 sm:mt-0" />
              <div className="space-y-0.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-[#E2E8F0]">
                    Optional: BYO API Key Slot
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-[#10B981]/15 border border-[#10B981]/40 text-[#10B981] text-[10px] font-mono font-bold uppercase tracking-wider">
                    FREE CORE
                  </span>
                  <span className="text-[11px] text-slate-400">Off by default · Session-only</span>
                </div>
                <p className="text-[11px] text-slate-400">
                  All core editing, cleaning, validation, CSV, and XMP exports are 100% free with no account, login, or paywall.
                </p>
              </div>
            </div>
            {byoOpen ? <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" /> : <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />}
          </button>

          {byoOpen && (
            <div className="px-4 sm:px-5 pb-4 pt-3 border-t border-[rgba(148,163,184,0.16)] bg-[#0F172A]/60 space-y-2.5">
              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="password"
                  value={byoApiKey}
                  onChange={(e) => setByoApiKey(e.target.value)}
                  autoComplete="off"
                  spellCheck={false}
                  placeholder="Optional Gemini API key (held strictly in tab memory — never saved)"
                  className="flex-1 rounded-lg border border-[rgba(148,163,184,0.2)] bg-[#111C33] px-3 py-2 text-xs font-mono text-[#E2E8F0] placeholder:text-slate-500 focus:border-[#38BDF8] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => void handleByoSuggest()}
                  disabled={!rows.length || !byoApiKey.trim() || isSuggesting}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#38BDF8]/15 hover:bg-[#38BDF8]/25 disabled:opacity-40 border border-[#38BDF8]/50 text-[#38BDF8] text-xs font-semibold cursor-pointer"
                >
                  {isSuggesting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                  Draft Selected Row
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setByoApiKey('');
                    setByoError(null);
                  }}
                  className="px-3.5 py-2 rounded-lg border border-[rgba(148,163,184,0.2)] bg-[#111C33] hover:bg-[#162238] text-slate-300 text-xs font-medium cursor-pointer"
                >
                  Clear
                </button>
              </div>
              {byoError && (
                <p className="text-[11px] text-rose-400 flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5 shrink-0" />
                  {byoError}
                </p>
              )}
              <p className="text-[11px] text-slate-400">
                Your key is never written to localStorage, cookies, or our servers. Closing or clearing this tab wipes it immediately, and only text metadata is sent when you trigger a draft.
              </p>
            </div>
          )}
        </div>
      </section>

      <AdSlot variant="in-content" />

      {/* Section 1: CSV Manifests vs Sidecar XMP vs Embedded Headers */}
      <section className="rounded-2xl border border-[rgba(148,163,184,0.16)] bg-[#111C33] p-6 sm:p-8 space-y-5">
        <div className="space-y-1.5">
          <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#38BDF8]">
            Workflow Comparison
          </p>
          <h2 className="text-xl sm:text-2xl font-bold text-[#E2E8F0]">
            CSV Manifests vs. Sidecar XMP vs. Embedded Headers
          </h2>
          <p className="text-sm text-slate-400 max-w-3xl">
            CSV manifests and <code className="font-mono text-[#E2E8F0]">.xmp</code> sidecars apply clean metadata across photos, vectors, and video files without altering your original source binaries.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-xl border border-[#38BDF8]/30 bg-[#0F172A] p-4 space-y-2">
            <h3 className="text-sm font-bold text-[#38BDF8]">CSV Manifests</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              A single UTF-8 spreadsheet maps each exact filename to agency-specific columns. Ideal for batch web uploads to Adobe Stock, Shutterstock, and Vecteezy without touching source JPG, EPS, AI, or MP4 files.
            </p>
          </div>
          <div className="rounded-xl border border-[#10B981]/30 bg-[#0F172A] p-4 space-y-2">
            <h3 className="text-sm font-bold text-[#10B981]">Sidecar XMP (.xmp)</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Lightweight Dublin Core XML files paired beside your media (e.g., <code className="font-mono text-[#E2E8F0]">clip.xmp</code> + <code className="font-mono text-[#E2E8F0]">clip.mp4</code>). Recognized natively by Adobe Lightroom, Bridge, and Photo Mechanic with zero risk of corrupting vectors or video containers.
            </p>
          </div>
          <div className="rounded-xl border border-[rgba(148,163,184,0.16)] bg-[#0F172A] p-4 space-y-2">
            <h3 className="text-sm font-bold text-[#E2E8F0]">Embedded Headers</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              EXIF, IPTC, and XMP data written inside a JPEG or TIFF file itself. Convenient for single photos, but inconsistent across EPS, AI, SVG, and MOV assets—and rewriting binaries in a browser risks stripping color profiles.
            </p>
          </div>
        </div>
      </section>

      {/* Section 2: Marketplace Submission Checklist */}
      <section className="rounded-2xl border border-[rgba(148,163,184,0.16)] bg-[#111C33] p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-2.5">
          <ListChecks className="w-5 h-5 text-[#10B981]" />
          <h2 className="text-xl sm:text-2xl font-bold text-[#E2E8F0]">
            Marketplace Submission Checklist
          </h2>
        </div>

        <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-300">
          <li className="rounded-xl border border-[rgba(148,163,184,0.16)] bg-[#0F172A] p-4 flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
            <span><strong className="text-[#E2E8F0]">Upload media files before the CSV:</strong> Make sure every photo, vector, or video is already present in your contributor portal queue so filenames match automatically.</span>
          </li>
          <li className="rounded-xl border border-[rgba(148,163,184,0.16)] bg-[#0F172A] p-4 flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
            <span><strong className="text-[#E2E8F0]">Limit rows to the current batch:</strong> Keep only the assets you are submitting right now (and stay under Adobe Stock&apos;s 5,000-row / 1 MB CSV cap).</span>
          </li>
          <li className="rounded-xl border border-[rgba(148,163,184,0.16)] bg-[#0F172A] p-4 flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
            <span><strong className="text-[#E2E8F0]">Avoid commas in Adobe Stock titles:</strong> Keep titles plain text under 70 characters, with no commas or special symbols, and put the strongest keywords first.</span>
          </li>
          <li className="rounded-xl border border-[rgba(148,163,184,0.16)] bg-[#0F172A] p-4 flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
            <span><strong className="text-[#E2E8F0]">Verify Shutterstock&apos;s 7-keyword minimum:</strong> Include 7–50 relevant lowercase tags, a 5–200 character description, and double-check releases and trademark compliance.</span>
          </li>
        </ul>
      </section>

      {/* Section 3: FAQs (4 concise items) */}
      <section className="rounded-2xl border border-[rgba(148,163,184,0.16)] bg-[#111C33] p-6 sm:p-8 space-y-5">
        <div className="flex items-center gap-2.5">
          <HelpCircle className="w-5 h-5 text-[#38BDF8]" />
          <h2 className="text-xl sm:text-2xl font-bold text-[#E2E8F0]">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {FAQ_ITEMS.map((faq) => (
            <article key={faq.question} className="rounded-xl border border-[rgba(148,163,184,0.16)] bg-[#0F172A] p-4 space-y-2">
              <h3 className="text-sm font-bold text-[#E2E8F0]">{faq.question}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{faq.answer}</p>
            </article>
          ))}
        </div>

        {onNavigateTab && (
          <div className="pt-4 border-t border-[rgba(148,163,184,0.16)] flex flex-wrap items-center gap-3 text-xs text-slate-400">
            <ShieldCheck className="w-4 h-4 text-[#10B981]" />
            <span>Related local utilities:</span>
            <button type="button" onClick={() => onNavigateTab('exif-stripper')} className="text-[#38BDF8] hover:underline cursor-pointer">
              EXIF Metadata Stripper
            </button>
            <span>•</span>
            <button type="button" onClick={() => onNavigateTab('csv-json-converter')} className="text-[#38BDF8] hover:underline cursor-pointer">
              CSV to JSON Converter
            </button>
            <span>•</span>
            <button type="button" onClick={() => onNavigateTab('alt-text-generator')} className="text-[#38BDF8] hover:underline cursor-pointer">
              Image Alt-Text Generator
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
