import * as fs from 'fs';
import * as path from 'path';
import { ActiveTab } from '../src/types';
import { SEO_H1_MAPPING, SEO_DESC_MAPPING } from '../src/seo-mapping';
import { AT_LEAST_20_ARTICLES } from '../src/data/articles';
import { getLandingPageConfig } from '../src/utils/seoLandingPages';
import { getToolDeepDive } from '../src/utils/toolDescriptions';
import { BUSINESS_DETAILS } from '../src/config/businessDetails';
import { PRIMARY_CANONICAL_ORIGIN } from '../src/utils/canonicalUrl';

const EXCLUDED_ROUTES = new Set(['dashboard', 'not-found', 'synthid-remover', 'data-breach']);
const TRUST_AND_HUB_ROUTES = new Set([
  'about-us',
  'contact',
  'privacy-policy',
  'terms-of-service',
  'cookie-policy',
  'affiliate-disclosure',
  'guides',
]);

type ToolCategory =
  | 'PDF & Document Utilities'
  | 'Image, Vector, Audio & Video Utilities'
  | 'Developer, JSON, Security & Formatting Utilities'
  | 'SEO, Content & Schema Utilities'
  | 'Network & Speed Diagnostics'
  | 'CSS, Design & Financial Utilities';

const CATEGORY_ORDER: ToolCategory[] = [
  'PDF & Document Utilities',
  'Image, Vector, Audio & Video Utilities',
  'Developer, JSON, Security & Formatting Utilities',
  'SEO, Content & Schema Utilities',
  'Network & Speed Diagnostics',
  'CSS, Design & Financial Utilities',
];

function classifyToolCategory(slug: string): ToolCategory {
  if (
    slug.includes('pdf') ||
    slug === 'passport-photo' ||
    slug === 'date-calculator'
  ) {
    return 'PDF & Document Utilities';
  }
  if (
    slug.includes('internet-speed') ||
    slug.includes('network') ||
    slug === 'ping-test' ||
    slug === 'what-is-my-ip' ||
    slug.startsWith('dns-') ||
    slug === 'ip-location' ||
    slug === 'subnet-cidr'
  ) {
    return 'Network & Speed Diagnostics';
  }
  if (
    slug.includes('seo') ||
    slug.includes('sitemap') ||
    slug.includes('meta-tag') ||
    slug.includes('schema-') ||
    slug.includes('content-') ||
    slug.includes('keyword-') ||
    slug.includes('url-slugifier') ||
    slug.includes('redirect-auditor') ||
    slug.includes('social-hooks') ||
    slug.includes('alt-text') ||
    slug === 'ai-writer'
  ) {
    return 'SEO, Content & Schema Utilities';
  }
  if (
    slug.includes('webp') ||
    slug.includes('image') ||
    slug.includes('svg') ||
    slug.includes('exif') ||
    slug.includes('audio') ||
    slug.includes('video') ||
    slug.includes('whop-video') ||
    slug.includes('ai-transcriber') ||
    slug.includes('webcam') ||
    slug.includes('microphone') ||
    slug.includes('speaker') ||
    slug.includes('favicon')
  ) {
    return 'Image, Vector, Audio & Video Utilities';
  }
  if (
    slug.includes('css') ||
    slug.includes('color') ||
    slug.includes('bento') ||
    slug.includes('tailwind') ||
    slug.includes('clip-path') ||
    slug.includes('bezier') ||
    slug.includes('sketchpad') ||
    slug.includes('freelance') ||
    slug.includes('mortgage')
  ) {
    return 'CSS, Design & Financial Utilities';
  }
  return 'Developer, JSON, Security & Formatting Utilities';
}

function cleanSingleLine(raw: string): string {
  return raw.replace(/\s+/g, ' ').trim();
}

function generateLlmsFiles() {
  const origin = PRIMARY_CANONICAL_ORIGIN;
  const activeSlugs = Object.keys(SEO_H1_MAPPING)
    .filter((slug) => !EXCLUDED_ROUTES.has(slug))
    .sort();

  const toolSlugs = activeSlugs.filter((slug) => !TRUST_AND_HUB_ROUTES.has(slug));
  const groupedTools = new Map<ToolCategory, string[]>();
  CATEGORY_ORDER.forEach((cat) => groupedTools.set(cat, []));

  for (const slug of toolSlugs) {
    const category = classifyToolCategory(slug);
    groupedTools.get(category)!.push(slug);
  }

  // ---------------------------------------------------------------------------
  // 1. Build concise /public/llms.txt per llmstxt.org standard
  // ---------------------------------------------------------------------------
  const llmsLines: string[] = [
    `# ${BUSINESS_DETAILS.brandName}`,
    '',
    `> ${BUSINESS_DETAILS.brandName} (${origin}) is a free, zero-login suite of ${toolSlugs.length} browser-based productivity, PDF, image, developer, SEO, and network diagnostic tools maintained by ${BUSINESS_DETAILS.maintainerName} (${BUSINESS_DETAILS.legalEntity}). Core file conversion, PDF compression, EXIF stripping, and code formatting tools execute locally in browser memory without remote file uploads; network tests query public edge/DoH endpoints on demand, and optional AI utilities invoke generation only when explicitly triggered by the user.`,
    '',
    `- **Website:** ${origin}`,
    `- **Maintainer:** ${BUSINESS_DETAILS.maintainerName} (${BUSINESS_DETAILS.maintainerRole})`,
    `- **Legal Entity:** ${BUSINESS_DETAILS.legalEntity} (${BUSINESS_DETAILS.country})`,
    `- **Support & Inquiries:** ${BUSINESS_DETAILS.contactEmail}`,
    `- **Full Documentation Corpus:** [llms-full.txt](${origin}/llms-full.txt)`,
    '',
    '## Technical Guides & Documentation',
    '',
    `- [Technical Guides & Tutorials Hub](${origin}/guides): Index of in-depth tutorials and practical workflow playbooks.`,
  ];

  for (const article of AT_LEAST_20_ARTICLES) {
    llmsLines.push(
      `- [${cleanSingleLine(article.title)}](${origin}/${article.id}): ${cleanSingleLine(article.summary)} (${article.readTime})`
    );
  }

  for (const category of CATEGORY_ORDER) {
    const slugs = groupedTools.get(category) || [];
    if (slugs.length === 0) continue;
    llmsLines.push('', `## ${category}`, '');
    for (const slug of slugs) {
      const title = cleanSingleLine((SEO_H1_MAPPING as Record<string, string>)[slug] || slug);
      const rawDesc =
        (SEO_DESC_MAPPING as Record<string, string>)[slug] ||
        getLandingPageConfig(slug as ActiveTab).subheadline;
      llmsLines.push(`- [${title}](${origin}/${slug}): ${cleanSingleLine(rawDesc)}`);
    }
  }

  llmsLines.push(
    '',
    '## Trust, Policies & Machine-Readable Discovery',
    '',
    `- [About ${BUSINESS_DETAILS.brandName}](${origin}/about-us): Publisher background, local browser privacy architecture, and maintainer profile.`,
    `- [Contact Support](${origin}/contact): Direct maintainer contact details and issue reporting guidelines.`,
    `- [Privacy Policy](${origin}/privacy-policy): Client-side execution model, Consent Mode v2, GDPR/CCPA disclosures, and analytics boundaries.`,
    `- [Terms of Service](${origin}/terms-of-service): Acceptable use rules and AS-IS software terms.`,
    `- [Cookie Policy](${origin}/cookie-policy): Consent Mode v2 storage categories and ad preferences.`,
    `- [Affiliate Disclosure](${origin}/affiliate-disclosure): FTC disclosure and editorial independence.`,
    `- [XML Sitemap](${origin}/sitemap.xml): Canonical URL inventory for search engines and crawlers.`,
    `- [Robots Rules](${origin}/robots.txt): Crawler directives and Content-Signal permissions.`,
    `- [Full LLMs Reference](${origin}/llms-full.txt): Detailed capabilities, steps, FAQs, and complete guide text for AI assistants.`,
    ''
  );

  // ---------------------------------------------------------------------------
  // 2. Build comprehensive /public/llms-full.txt for deep AI retrieval & grounding
  // ---------------------------------------------------------------------------
  const fullLines: string[] = [
    `# ${BUSINESS_DETAILS.brandName} — Complete AI & Documentation Reference`,
    '',
    `> Authoritative full-text index of every live browser utility, FAQ, capability list, trust policy, and technical guide published on ${origin}.`,
    '',
    '## Publisher & Architecture Overview',
    '',
    `- **Site Name:** ${BUSINESS_DETAILS.brandName} (${BUSINESS_DETAILS.legalEntity})`,
    `- **Canonical Origin:** ${origin}`,
    `- **Maintainer:** ${BUSINESS_DETAILS.maintainerName} — ${BUSINESS_DETAILS.maintainerRole}`,
    `- **Bio:** ${BUSINESS_DETAILS.authorBio}`,
    `- **Contact Email:** ${BUSINESS_DETAILS.contactEmail}`,
    `- **Hosting & Edge Delivery:** ${BUSINESS_DETAILS.hostingProvider}`,
    `- **Privacy Model:** File, PDF, WebP/image, EXIF stripping, hashing, password generation, and code formatting tools execute client-side inside browser RAM via HTML5 Canvas, WebAssembly/JavaScript libraries, and Web Crypto APIs without uploading working files. Network tools query public edge/DoH endpoints on demand, and optional AI utilities submit only explicit user-triggered prompts.`,
    '',
    '---',
    '',
    `## Complete Utility Directory (${toolSlugs.length} Live Browser Tools)`,
    '',
  ];

  for (const category of CATEGORY_ORDER) {
    const slugs = groupedTools.get(category) || [];
    if (slugs.length === 0) continue;

    fullLines.push(`### ${category}`, '');
    for (const slug of slugs) {
      const h1 = cleanSingleLine((SEO_H1_MAPPING as Record<string, string>)[slug] || slug);
      const landing = getLandingPageConfig(slug as ActiveTab);
      const deepDive = getToolDeepDive(slug as ActiveTab, landing);

      fullLines.push(`#### ${h1}`);
      fullLines.push(`- **URL:** ${origin}/${slug}`);
      fullLines.push(`- **Summary:** ${cleanSingleLine(landing.subheadline)}`);
      fullLines.push(`- **Overview:** ${cleanSingleLine(landing.introParagraph)}`);

      if (deepDive.paragraphs.length > 0) {
        fullLines.push(
          `- **Technical Details:** ${deepDive.paragraphs.map(cleanSingleLine).join(' ')}`
        );
      }

      if (landing.benefits.length > 0) {
        fullLines.push('- **Key Capabilities:**');
        landing.benefits.forEach((b) => fullLines.push(`  - ${cleanSingleLine(b)}`));
      }

      if (landing.howToSteps.length > 0) {
        fullLines.push('- **How to Use:**');
        landing.howToSteps.forEach((step, idx) =>
          fullLines.push(`  ${idx + 1}. ${cleanSingleLine(step)}`)
        );
      }

      if (landing.faqs.length > 0) {
        fullLines.push('- **FAQs:**');
        landing.faqs.slice(0, 4).forEach((faq) => {
          fullLines.push(
            `  - **Q: ${cleanSingleLine(faq.question)}** A: ${cleanSingleLine(faq.answer)}`
          );
        });
      }

      fullLines.push('');
    }
  }

  fullLines.push('---', '', `## Full Technical Guides (${AT_LEAST_20_ARTICLES.length} Articles)`, '');

  for (const article of AT_LEAST_20_ARTICLES) {
    fullLines.push(`### ${cleanSingleLine(article.title)}`);
    fullLines.push(`- **URL:** ${origin}/${article.id}`);
    fullLines.push(`- **Category:** ${article.category}`);
    fullLines.push(
      `- **Author:** ${article.authorName || BUSINESS_DETAILS.maintainerName} (${article.authorRole || BUSINESS_DETAILS.maintainerRole})`
    );
    fullLines.push(`- **Published:** ${article.publishDate} | **Read Time:** ${article.readTime}`);
    fullLines.push(`- **Summary:** ${cleanSingleLine(article.summary)}`);
    if (article.relatedTools && article.relatedTools.length > 0) {
      const relatedList = article.relatedTools
        .map((t) => `[${t.label}](${origin}/${t.slug})`)
        .join(', ');
      fullLines.push(`- **Related Tools:** ${relatedList}`);
    }
    fullLines.push('');
    for (const block of article.content) {
      fullLines.push(block);
      fullLines.push('');
    }
    fullLines.push('---', '');
  }

  const publicDir = path.join(process.cwd(), 'public');
  if (!fs.existsSync(publicDir)) {
    fs.mkdirSync(publicDir, { recursive: true });
  }

  const llmsPath = path.join(publicDir, 'llms.txt');
  const llmsFullPath = path.join(publicDir, 'llms-full.txt');

  fs.writeFileSync(llmsPath, llmsLines.join('\n'), 'utf8');
  fs.writeFileSync(llmsFullPath, fullLines.join('\n'), 'utf8');

  console.log(
    `Generated public/llms.txt (${toolSlugs.length} tools, ${AT_LEAST_20_ARTICLES.length} guides) and public/llms-full.txt.`
  );
}

generateLlmsFiles();
