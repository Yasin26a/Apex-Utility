import { ActiveTab } from '../types';

export interface DeepDiveConfig {
  subtitle: string;
  paragraphs: string[];
}

export const TOOL_DEEP_DIVES: Record<string, DeepDiveConfig> = {
  'dashboard': {
    subtitle: 'High-Performance Developer Portal & Client Orchestrator',
    paragraphs: [
      'Welcome to the core of Apex Utility Labs, a premium client-side terminal chamber. This application operates entirely on high-performance web sandboxes, utilizing WebAssembly compiles, GPU-accelerated graphic canvases, and client-side processing structures to execute demanding formatting workflows. Typically, developer tools rely on server-side nodes to process files, posing security risks and creating network bottlenecks. By contrast, Apex leverages decentralized modules that run directly inside your browser container.',
      'Our beveled modern design is backed by advanced state preservation engines. When you navigate between separate worksheets, your file layouts, selected typography, and active data queues remain securely isolated. Our responsive command panel serves as a centralized gateway, allowing you to trigger operations instantly via quick keyboard shortcuts. Every detail, from the fluid transition effects to the hardware-accelerated gradients, has been engineered to provide professional-grade UI performance.',
      'To provide absolute security, compliance structures are verified continuously on the frontend. This workspace does not manage database bridges, upload forms, or active tracking coordinates, meaning your critical intellectual property, source code, and images never touch a third-party server. Access compliance indicators, systemic sitemaps, and custom tools with perfect clarity.'
    ]
  },
  'compress-pdf': {
    subtitle: 'WASM-Powered Structural PDF Downscaler & Optimizer',
    paragraphs: [
      'Scaling down document payloads is highly critical for applicants applying to enterprise job portals, and automated Applicant Tracking Systems (ATS). This utility solves the common problem of bloated PDFs by executing high-fidelity downsampling on your local system. When files have high-resolution images or redundant font files embedded, the master size jumps dramatically. This optimizer leverages client-side AST decoders to inspect and shrink these resources without damaging core text vectors.',
      'Unlike low-quality flattening tools that rasterize documents into blurry image files, our localized WebAssembly PDF pipeline targets structural metadata layers. It carefully trims nested color profiles, unmapped binary nodes, and redundant metadata tables. Additionally, any high-definition graphics are rescaled using advanced bicubic interpolation routines, shrinking them to fit the maximum 2.0MB standard limit. Because text outlines are preserved as vector paths, crawler bots can scan, index, and grade your resume.',
      'Privacy is fully maintained because this operation runs in-memory. Your sensitive transcripts, salary logs, and certification details are processed without server round-trips. Simply drag your file, select an optimization scale, and download an ATS-ready file in seconds.'
    ]
  },
  'webp-converter': {
    subtitle: 'Fast Offscreen WebP Rasterization & Format Converter',
    paragraphs: [
      'While the WebP image format provides incredible page-load efficiency across web clients, it is frequently rejected by Legacy content systems, email composers, and photo editors. Translating these images into standard JPG formats or transparent PNG layers is a highly common requirement for content writers. This offline-first converter leverages high-speed browser graphics interfaces to rasterize, decode, and download files instantly.',
      'Historically, web utilities uploaded files to backend clouds to convert formats, eating up bandwidth and exposing media assets to security leaks. Our WebP processor eliminates this entirely by building an offscreen canvas worker inside your hardware environment. The source image is read as a binary data stream, mounted onto an isolated 2D drawing pipeline, and exported directly using quality sliders. This guarantees 100% exact resolution match with zero file size creep.',
      'For heavy workflows, we support parallel processing. You can drop batches of separate files, queue them, and see them convert asynchronously on your browser tab. Optimize your design systems, adjust image parameters, and keep files safe.'
    ]
  },
  'json-beautifier': {
    subtitle: 'Dynamic AST Parser & Syntax Colorization Console',
    paragraphs: [
      'In modern software architecture, raw API payloads are minimized to reduce transmission costs. This results in single-line, highly dense JSON files that are difficult for developers to debug or comprehend during engineering reviews. Our client-side beautifier restores complete readability to nested parameters through deep AST (Abstract Syntax Tree) parsing. It cleans layout structures, applies custom spaces, and renders beautiful high-contrast text lines.',
      'The engine does more than just inject white space parameters. It uses a custom grammar tokenizer to validate data structures in real-time, pointing out missing quotation marks, trailing commas, or unbalanced brackets on the exact line they appear. You can quickly switch between 2-space and 4-space tabulations, condense complex JSON objects into minimized lines, or format plain JavaScript structures into certified JSON strings.',
      'All parsing takes place on local variables, rendering it secure for highly confidential database responses, keys, and credentials. Keep this tab open as a powerful debugger in your programming workflow.'
    ]
  },
  'sitemap-generator': {
    subtitle: 'Client Sitemap XML Builder & Structured Metadata Exporter',
    paragraphs: [
      'An XML sitemap acts as a critical index blueprint, guiding crawler bots through your domain to ensure efficient search indexing and optimal PageRank. Unlike traditional scraper systems that throttle your connection or hit page count caps, our fully in-browser Sitemap Generator builds structured sitemap archives securely client-side.',
      'You can customize changes by defining change frequencies (hourly, daily, weekly, or ever-fresh) and scaling priority ratings from 0.0 up to 1.0. The generator compiles links, formats nested tags, handles character escapes, and bundles them into high-compliance XML text outputs. Plus, it includes preloaded directory presets (SaaS platforms, e-commerce, portfolios) to instantly bootstrap structures.',
      'To verify indexing health before deployment, you can copy the XML output directly or download the generated sitemap.xml to place onto your domain root. Your links are processed entirely within secure local RAM, ensuring 100% private site development.'
    ]
  },
  'image-to-pdf': {
    subtitle: 'High-Definition Graphic layout compiler & PDF Assembler',
    paragraphs: [
      'Transforming paper documentation, receipts, passport scans, and design wireframes into unified PDF documents is a daily requirement in corporate environments. This utility compiles various image formats into clean, professional PDF containers using high-DPI scaling. It eliminates the need for expensive, heavy desktop software by running the entire layout assembly inside your browser.',
      'Our image-to-pdf compiler is built with advanced layout capabilities. You can toggle page formats (like A4 or US Letter sizes), fine-tune container margins, adjust column gaps, and choose portrait or landscape alignments. When you drop files, the app analyzes raw widths and heights dynamically, preventing pixel stretch and maintaining high definition. You can also reorder elements seamlessly before writing the bytes.',
      'The entire assembly pipeline utilizes client-side memory buffers, making it perfect for sensitive identity cards, tax forms, and proprietary design layouts. Your documents stay safe and are compiled in seconds.'
    ]
  },
  'join-pdf': {
    subtitle: 'Local Byte-Stream concatenator & PDF Merging Workbench',
    paragraphs: [
      'Splitting and joining files is usually a painful process that requires online converters or heavy offline software. APEX Join-PDF provides a high-fidelity workspace where you can concatenate multiple documents into a single file with zero page limits. The engine reads incoming bytes, parses core cross-reference tables, and appends them in their exact order of presentation.',
      'By utilizing a local byte-stream concatenator, this tool avoids common conversion bugs like broken form fields, ruined hyperlinks, or unreadable vector layers. It extracts pages cleanly, retains color space profiles, and creates a consolidated master document. You can easily drag and drop document lists, reorder pages, and delete unwanted sections before compiling.',
      'This process runs 100% in-browser, guaranteeing complete local privacy for confidential legal contracts, corporate portfolios, and financial spreadsheets.'
    ]
  },
  'ai-writer': {
    subtitle: 'Contextual Text Synthesizer & SEO Draft Copywriter',
    paragraphs: [
      'Creating high-ranking copy, blog outlines, or customer emails demands speed, structure, and rich vocabularies. Our AI Copywriting Console utilizes advanced generative language models to draft pristine text based on your primary focus keywords. It analyzes constraints, generates layouts, and produces SEO-friendly copy tailored to your exact topics.',
      'The synthesizer helper provides instant custom parameter adjustment. You can change stylistic parameters (like technical, playful, professional, or academic), set output length scales, and target key auditories. It automatically incorporates natural search queries within headlines, creating excellent heading hierarchies and bullet sections to maximize organic click rates.',
      'Your prompts, keywords, and draft outlines are processed with modern security structures, making it highly secure. Use this suite to brainstorm and draft content effortlessly.'
    ]
  },
  'password-generator': {
    subtitle: 'Cryptographically Secure Entropy Generator & Cipher Builder',
    paragraphs: [
      'Average password generators use basic pseudorandom algorithms that can be predictable and vulnerable to modern cracking tools. Our system safeguards your identity by using the browser\'s cryptographically secure Web Crypto interface (e.g., crypto.getRandomValues). This generates passwords with maximum entropy, shielding your system logins from brute-force attacks.',
      'You can easily toggle critical parameters: length limits, uppercase and lowercase letters, numerical parameters, and high-entropy symbols. Additionally, to improve usability, we provide an "Avoid Similar Characters" filter that strips confusing letters like Capital I and lowercase l. The app calculates password weight in real-time, displaying entropy bits, crack durations, and security scores.',
      'No passwords, seeds, or variables are ever logged or sent over a network. Your security keys are compiled strictly in volatile RAM, ensuring complete digital protection.'
    ]
  },
  'qr-generator': {
    subtitle: 'Matrix Barcode Compiler & QR Branding Console',
    paragraphs: [
      'Universal QR codes are key for linking print media, business cards, and marketing banners directly to digital resources. This professional generator constructs compliant Reed-Solomon error-correction matrix barcodes instantly, allowing you to encode plain text, URLs, and WiFi systems into crisp, download-ready layouts.',
      'We provide advanced design customization: adjust foreground and background colors, toggle error correction density to ensure readability even when the code is partially damaged, and export high-DPI PNG or SVG vectors. The vector output is perfect for printing on large physical banners without losing quality.',
      'The entire matrix compiling process takes place locally, ensuring your credentials, private WiFi settings, and secure paths are compiled with zero external leaks.'
    ]
  },
  'svg-rasterizer': {
    subtitle: 'Offscreen Canvas SVG Rasterizer & PNG Renderer',
    paragraphs: [
      'XML-based SVG graphics are extremely scalable but often incompatible with standard email clients, presentation software, or social networks. This offline utility rasterizes SVG files into high-density formats (PNG/JPG) using an offscreen canvas pipeline. It renders vector details with crystal-clear precision.',
      'Unlike cloud converters that struggle to parse custom CSS, embedded graphics, or web fonts within SVG nodes, our system leverages your local browser engine. It retains your exact styling rules, font faces, and transparent layers, while providing custom resolution scaling options to boost output quality.',
      'Because the rasterization runs completely in-memory, your proprietary vector graphics, UI wireframes, and brand vectors are kept strictly private.'
    ]
  },
  'json-diff': {
    subtitle: 'LCS Algorithm JSON Comparer & Difference Debugger',
    paragraphs: [
      'Finding structural differences between different JSON outputs from API services can be incredibly difficult. This utility compares JSON objects side-by-side using the LCS (Longest Common Subsequence) algorithm, rendering key deletions, additions, and mutations clearly with clean color codes.',
      'The comparer first formats and normalizes both sources to prevent false flags from white space variations. It highlights missing arrays, altered variables, and type inconsistencies, allowing you to quickly spot issues in extensive API configurations.',
      'All comparison processes happen entirely on your device, keeping your confidential configuration files and server settings secure and confidential.'
    ]
  },
  'secure-hash': {
    subtitle: 'Cryptographic Digest Compiler & Security Checksum Tool',
    paragraphs: [
      'Verifying file integrity and hashing sensitive keys is essential for modern data security. This tool computes standard cryptographic digests—including MD5, SHA-1, SHA-256, and SHA-512—directly within your local browser, eliminating the risk of exposure.',
      'You can paste raw strings or drop files to compute checksums in real-time. The tool is perfect for verifying downloaded software packages, checking file authenticity, and generating password hashes during database design.',
      'Because all computation is powered by local cryptographic libraries, your security keys, strings, and files are protected from network snooping.'
    ]
  },
  'color-palette': {
    subtitle: 'WCAG Design Palette Generator & Contrast Ratio Auditor',
    paragraphs: [
      'Creating engaging layouts requires accessible, balanced color schemes. This interactive tool generates matching color schemes, previews combinations on mock interfaces, and audits system contrast ratios against WCAG 2.1 accessibility criteria.',
      'You can lock colors, select harmony types (analogous, monochromatic, complementary), and adjust luminance in real-time. It displays color values in HEX, RGB, and HSL formats, making it easy to copy color codes directly into your Tailwind configurations.',
      'This generator operates entirely on client-side state, saving your custom designer palettes directly to local browser storage for seamless access.'
    ]
  },
  'seo-optimizer': {
    subtitle: 'Flesch-Kincaid Text Auditor & Syllable Frequency Analyzer',
    paragraphs: [
      'Optimizing blog posts and articles for search visibility requires a balance of keyword density, layout readability, and perfect meta tags. This optimizer scans text to score Flesch-Kincaid readability, audit syllable distribution, and calculate search snippet layouts in real-time.',
      'The editor updates structural statistics on every keystroke, showing you keyword frequencies, read-time metrics, and snippet previews for Google, LinkedIn, and Twitter. This helps you refine copy to match search crawler criteria perfectly.',
      'By processing editing queues locally, your novel ideas, draft manuscripts, and SEO strategies are kept safe and 100% confidential.'
    ]
  },
  'base64-converter': {
    subtitle: 'Binary Base64 Encoder & Inline Asset Decoder',
    paragraphs: [
      'Encoding file bytes into Base64 strings is a highly useful way to inline media assets directly into code stylesheets, HTML schemas, or database parameters. This utility converts binary files to standard Base64 characters and decodes them back to original files instantly.',
      'The engine generates matching CSS inline links and HTML tags so you can copy and paste codes directly into code files. It handles massive files without running into memory allocation crashes.',
      'The conversion runs completely offline within your browser limits. Your sensitive assets, certificates, and codebases are secured from network exposures.'
    ]
  },
  'regex-tester': {
    subtitle: 'Real-Time Regular Expression Evaluator & Parser Console',
    paragraphs: [
      'Debugging regular expressions is a notoriously difficult developer task. This tester simplifies this process by providing a real-time regex sandbox with instant match tracking, group extractions, and syntax color highlighting.',
      'As you write regex strings and test text, the engine displays matched segments, captured index groups, and parsing performance metrics. It includes a library of common regex patterns (emails, URLs, coordinates) to save you time.',
      'All RegExp operations are evaluated with-in your local browser engine. This guarantees absolute safety when testing system credentials, logs, and private database files.'
    ]
  },
  'csv-json-converter': {
    subtitle: 'High-Density Comma-Separated Schema Parser & Converter',
    paragraphs: [
      'Translating structured spreadsheet tables (CSV) into API-friendly JSON arrays is a common requirement for data scientists. This tool translates schemas in both directions with extreme speed, handling custom delimiters, quotation marks, and line endings.',
      'The CSV parser leverages local streaming queues to handle large files smoothly. It automatically detects table headers, parses nested structures, and exports results in readable, beautifully structured layouts.',
      'The conversion runs completely offline within your local web container. Your confidential financial spreadsheets, lists, and customer tables stay secure.'
    ]
  },
  'image-compressor': {
    subtitle: 'Bicubic Canvas Image Scaler & File Weight Shrinker',
    paragraphs: [
      'Bloated images delay page loads, reduce SEO scores, and can be blocked by email portals. This offline workspace compresses, resizes, and optimizes images using canvas 2D scaling algorithms.',
      'You can drag multiple photos, select JPG/PNG outputs, set quality values, and resize pixel dimensions. The app compares original and optimized file sizes in real-time, showing you exactly how much disk capacity you save.',
      'Your files are processed locally via canvas memory buffers. High-resolution images, receipts, and personal photos are kept safe from server exposures.'
    ]
  },
  'rich-text-stats': {
    subtitle: 'Multi-Lingual Text Metric Terminal & Style Checker',
    paragraphs: [
      'This advanced editor provides complete control over copy metrics, calculating character counts, word distribution, sentence parameters, reading speed, and writing style indicators.',
      'The analyzer highlights spelling anomalies, lists word frequencies, and estimates reading times, making it perfect for preparing files, reviews, or scripts.',
      'Your text drafts remain securely isolated within the browser workspace, ensuring complete privacy-first content development.'
    ]
  },
  'audio-trimmer': {
    subtitle: 'Web Audio API Waveform Carver & MP3/WAV Trimmer',
    paragraphs: [
      'Trimming voice logs, ringtones, or samples can be done easily without downloading bulky audio clients. This tool loads audio files onto visual waveforms using the Web Audio API, allowing you to crop, fade, and trim files in seconds.',
      'You can inspect sound profiles, slide selection borders, and export chopped arrays as high-fidelity WAV outputs that are perfect for video editors and creators.',
      'The editing and rendering process takes place entirely in RAM. Your voice recordings, proprietary tracks, and voice notes are secure.'
    ]
  },
  'ai-transcriber': {
    subtitle: 'Intelligent Audio Transcription Module & SRT Generator',
    paragraphs: [
      'Our AI Audio Transcriber utilizes advanced voice classification models to convert voice notes, call records, and presentations into structured, time-coded text.',
      'The transcriber automatically identifies speaker changes, integrates custom vocabulary, and exports SRT subtitles or plain text documents to optimize video workflows.',
      'Your materials are processed with modern security protocols to ensure maximum privacy.'
    ]
  },
  'pdf-analyst': {
    subtitle: 'Object Inspector & Metadata Security Auditor',
    paragraphs: [
      'PDF files can harbor hidden metadata tracker flags, author details, system signatures, and software trails. This security examiner parses and audits the inner object trees of PDF files.',
      'It lists metadata parameters, embedded XML structures, font files, and incremental revisions, allowing you to confirm if files contain insecure components before publishing.',
      'The parsing runs completely in-browser, ensuring absolute security for your sensitive business reports, research, and papers.'
    ]
  },
  'exif-stripper': {
    subtitle: 'Exif Header Purger & Camera GPS Wiper',
    paragraphs: [
      'Photos taken on modern smartphones contain detailed camera EXIF headers, GPS coordinates, and camera model signatures. This security utility audits and purges metadata trails to protect your online privacy.',
      'It extracts geo-track locations onto a map and scrubs binary data arrays, rebuilding a sanitized image file through local canvas re-rendering.',
      'Everything is processed within local memory, so your photos and location history are kept safe from external databases.'
    ]
  },
  'video-recorder': {
    subtitle: 'WebRTC Media Stream Capture & Screen Recorder',
    paragraphs: [
      'Record high-quality web presentations, screencasts, or browser captures directly. This offline recorder uses WebRTC MediaRecorder to capture video streams with zero configuration requirements.',
      'You can capture camera inputs, browser screens, or combine feeds with local microphone overlays, and export the results as web-friendly MP4/WebM files.',
      'Your streams are written directly to your local file system, protecting your sensitive business presentations and tutorials from cloud compromises.'
    ]
  },
  'image-vectorizer': {
    subtitle: 'High-Speed Potrace Threshold Vectorizer & SVG Builder',
    paragraphs: [
      'Converting low-resolution pixel grids into scalable vector outlines is essential for modern logo design and apparel printing. This vectorizer translates PNG/JPG files into highly scalable SVGs.',
      'The compiler uses Potrace threshold models, processing color arrays to extract crisp outlines. It provides controls over edge tolerances, contrast ratios, and color palettes.',
      'Everything runs entirely in-browser, ensuring your brand logos, illustration layouts, and sketch shapes are kept safe and 100% confidential.'
    ]
  },
  'code-snapshot': {
    subtitle: 'Glistening Carbon Code Screen Graphics Compiler',
    paragraphs: [
      'Sharing naked snippets on social media can be hard to read. This designer compiles source code layers into high-contrast presentation graphics, styled with background gradients and macOS window layouts.',
      'The editor includes rich syntax styling, configurable padding, and adjustable shadows to optimize images for LinkedIn, Twitter, and documentation boards.',
      'The syntax formatter and image generator process everything locally, securing your commercial source code, scripts, and algorithms.'
    ]
  },
  'private-sketchpad': {
    subtitle: 'Offline Collaborative Vector Sketchpad & Wireframer',
    paragraphs: [
      'Sketching ideas, system wireframes, or flowcharts is simple with this responsive drawing canvas. It includes drawing brushes, standard geometric shapes, and custom layouts to speed up prototyping.',
      'The slate-style vector layout responds instantly to touch or click, making it a great alternative to heavy wireframing software.',
      'All sketch arrays, coordinates, and labels are stored in local storage, keeping your trade secrets and systems secure.'
    ]
  },
  'case-converter': {
    subtitle: 'Universal Case Normalizer & Pattern Replacement Tool',
    paragraphs: [
      'Transform text, normalise string casings, clean whitespace, and calculate text weight parameters. This text formatting workspace lets you convert UPPERCASE, lowercase, Title Case, camelCase, snake_case, and slug formats.',
      'The tool includes string manipulators to replace character patterns, trim trailing line breaks, and clear double-space parameters in a compact view.',
      'All text conversions occur in browser memory, making it secure to copy, paste, and edit sensitive keys, code, and copy blocks.'
    ]
  },
  'lorem-generator': {
    subtitle: 'Classical Cicero Dummy Copy & SVG Image Placeholder tool',
    paragraphs: [
      'Generating mock-up copy and image placeholders shouldn\'t require internet access. This tool builds clean Latin text layouts based on classical literature, alongside resizable visual placeholders.',
      'You can customize paragraph structures, set word counts, and automatically wrap lines in clean HTML tags (<p>, <li>, etc.) to test layout structures.',
      'All placeholder images are rendered as local vector SVGs, making the tool fully capable of working offline with complete privacy.'
    ]
  },
  'image-cropper': {
    subtitle: 'High-Precision Photo Cropper & Aspect Ratio Masker',
    paragraphs: [
      'Cropping pictures for avatar limits, web headers, or specific aspect ratios is a common task. This responsive photo cropper cuts images precisely using coordinate mask boxes in-browser.',
      'You can lock standard ratios (1:1, 16:9, 4:3) or crop freely. The tool shows output pixel sizes, saves transparency channels, and compiles processed images instantly.',
      'Because all calculations run locally, your personal photos, receipts, or screenshots are secure and never touch the cloud.'
    ]
  },
  'date-calculator': {
    subtitle: 'Gregorian Calendar Calculator & Day Offset Tracker',
    paragraphs: [
      'Calculating specific date differences, target deadlines, or day offsets can be tricky with leap years and varying month lengths. This utility computes accurate days between key dates instantly.',
      'You can add or subtract days, discover day-of-week indexes, and evaluate business days. It uses high-precision astronomical calendar frameworks to keep calculations consistent.',
      'The tool processes calculations in-memory, providing a fast, offline-ready utility for project managers, creators, and developers.'
    ]
  },
  'privacy-policy': {
    subtitle: 'Global Legal Privacy Compliance & Cookie Audit Shield',
    paragraphs: [
      'Our Privacy Policy detailed framework clarifies our deep compliance commitments regarding client data handling, Google AdSense integrations, and localized privacy rules such as GDPR and CCPA.',
      'We utilize localized in-memory browser storage structures strictly to store your individual UI settings. Processing files locally via WebAssembly keeps your documents secure.',
      'Review doubleclick tracking parameters, manage cookies, and understand global tracking opt-out procedures with complete clarity.'
    ]
  },
  'terms-of-service': {
    subtitle: 'Universal Legal Terms & "AS-IS" Software License Agreements',
    paragraphs: [
      'By compiling and running our web utilities, users accept these professional guidelines and release developers from transit or compiling liabilities.',
      'The tools are offered on a strict software "AS IS" configuration standard. Users are responsible for maintaining separate backup files before processing them locally.',
      'Scraping local coordinates, hijacking viewport frames, or using automated farming bots is strictly prohibited.'
    ]
  },
  'about-us': {
    subtitle: 'Publisher Mission & Support Channel',
    paragraphs: [
      'Learn about the engineering approach behind Apex Utility Labs. Our browser-based toolkit makes everyday PDF, image, SEO, network diagnostic, and developer utilities available free without account registration walls.',
      'By running file conversions, image resizing, and formatting directly inside browser memory, the suite keeps working documents private while reserving external connections strictly for user-initiated AI or network diagnostics.',
      'For bug reports, privacy inquiries, or utility suggestions, use the Contact page or publisher email listed in our footer.'
    ]
  },
  'guides': {
    subtitle: 'Technical Documentation & Workflow Guides',
    paragraphs: [
      'Explore practical tutorials and reference guides covering XML sitemaps, canonical URL hygiene, PDF compression, WebP image optimization, and network latency diagnostics.',
      'Each guide pairs real configuration snippets and terminal verification checks with step-by-step troubleshooting so you can verify results immediately.',
      'Use the article library and workflow playbooks below to move smoothly between documentation and interactive browser tools.'
    ]
  },
  'content-planner': {
    subtitle: 'AI-Powered Search Intent & Semantic Layout Compiler',
    paragraphs: [
      'Successful content distribution relies on understanding search intent, mapping related topic questions, and establishing clear heading structures before drafting copy. The AI Content Planner processes your primary topic to map search intent stages and outline structured article headings.',
      'It classifies likely search intent (informational, commercial comparison, or transactional), highlights related subtopics, organizes H1/H2/H3 hierarchies, and drafts starter FAQ items for editors to review and expand with original expertise.',
      'Review and tailor every generated outline with verified facts and real examples before publishing.'
    ]
  },
  'content-gap': {
    subtitle: 'SEO Competitor Intelligence & On-Page Deficit Analyzer',
    paragraphs: [
      'Strong search pages answer reader questions more thoroughly than competing results. Rather than guessing why competing pages outrank your draft, the Content-Gap Analyzer compares your topic coverage against up to three competing summaries.',
      'By contrasting your draft against competing headings and summaries, the tool surfaces missing subtopics, unclear intent alignment, and structural gaps that limit helpfulness.',
      'Use the revision checklist to expand weak sections with original examples, clearer steps, and concise FAQs.'
    ]
  },
  'keyword-cluster': {
    subtitle: 'Semantic Topic Grouping & Editorial Structure Planner',
    paragraphs: [
      'Modern search engines group related queries by intent rather than ranking separate thin pages for every minor phrasing variation. The Keyword Cluster tool organizes raw keyword lists into logical pillar topics so you avoid publishing redundant near-duplicate pages.',
      'Grouping synonyms and close variants into a single comprehensive guide helps consolidate canonical signals and internal links rather than splitting authority across competing URLs.',
      'Each cluster outlines informational, comparison, and action-focused angles to guide editorial planning.'
    ]
  },
  'internet-speed-test': {
    subtitle: 'Edge Multi-Chunk Bandwidth, Jitter & Latency Benchmark',
    paragraphs: [
      'Measuring real-world internet throughput requires testing multi-stream download and upload transfers against nearby edge CDN endpoints. The Internet Speed Test uses browser Web Workers and chunked HTTP transfers against Cloudflare edge nodes to measure download Mbps, upload Mbps, idle ping, loaded ping, and jitter.',
      'Because the test runs natively in your browser without Flash or desktop installers, you can quickly spot ISP peak-hour slowdowns, Wi-Fi interference, or router bufferbloat that causes video-call freezes and voice jitter.',
      'For the most accurate baseline, close active cloud backups or 4K video streams and test over wired Ethernet before comparing with Wi-Fi.'
    ]
  },
  'network-tools': {
    subtitle: 'Browser Network, Ping, DNS & IP Diagnostics Hub',
    paragraphs: [
      'Webmasters and remote workers regularly need quick diagnostics to tell apart local Wi-Fi drops, DNS propagation delays, and upstream routing issues. The Network Tools hub unites Internet Speed Test, Ping Test, What Is My IP, DNS-over-HTTPS Lookup, and IP Location Lookup in one consistent interface.',
      'Each utility runs on-demand checks from your browser tab without requiring terminal commands or software installations, helping you verify MX/TXT DNS records, check IPv4/IPv6 visibility, or measure edge latency.',
      'Use individual tool pages when you need dedicated troubleshooting steps and FAQ references for a specific diagnostic check.'
    ]
  },
  'whatsapp-link-generator': {
    subtitle: 'Official wa.me Link Format & Encoding Examples',
    paragraphs: [
      'Correct format: https://wa.me/8801712345678 (or with a pre-filled message: https://wa.me/8801712345678?text=Hello%20I%20have%20a%20question).',
      'Avoid: do not use https://wa.me/+880-017-1234-5678 — remove any +, dashes, spaces, or leading trunk 0 after the country code so WhatsApp can open the chat reliably.'
    ]
  },
  'tools/crypto-payment-qr': {
    subtitle: 'BIP-21 & EIP-681 Payment URI Format Examples',
    paragraphs: [
      'Bitcoin (BIP-21) example: bitcoin:bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh?amount=0.005&label=Invoice%20104 — uses decimal BTC for amount and URL-encodes optional label text.',
      'Ethereum / EVM (EIP-681) example: ethereum:0x71C7656EC7ab88b098defB751B7401B5f6d8976F?value=10000000000000000 — converts ETH into exact integer wei (1 ETH = 10^18 wei) for value.'
    ]
  },
  'tools/stock-metadata-studio': {
    subtitle: 'Marketplace CSV Column Reference',
    paragraphs: [
      'Adobe Stock uses Filename,Title,Keywords,Category,Releases (max 50 keywords, Category 1–21); Shutterstock uses Filename,Description,Keywords,Categories,Illustration,Mature Content,Editorial (7–50 keywords).',
      'Vecteezy / Generic CSV uses Filename,Title,Description,Keywords with an optional extension toggle for FTP vs. web uploads. XMP sidecars store Dublin Core title, description, and subject keywords cleanly.'
    ]
  }
};

const NETWORK_DEEP_DIVE_IDS = new Set<ActiveTab>([
  'ping-test',
  'what-is-my-ip',
  'dns-test',
  'ip-location',
  'redirect-auditor',
  'rest-playpen'
]);

/**
 * Retrieves curated documentation or builds concise, accurate fallback copy
 * tailored to the utility's actual execution model.
 */
export function getToolDeepDive(
  toolId: ActiveTab,
  config: { title: string; headline: string; subheadline: string; introParagraph: string; benefits: string[] }
): DeepDiveConfig {
  if (TOOL_DEEP_DIVES[toolId]) {
    return TOOL_DEEP_DIVES[toolId];
  }

  const readableToolName = toolId
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

  if (NETWORK_DEEP_DIVE_IDS.has(toolId)) {
    return {
      subtitle: `${readableToolName} Network Diagnostic Reference`,
      paragraphs: [
        `${config.introParagraph}`,
        `Diagnostic queries run directly from your browser session to the target endpoint or public resolver so you can inspect response latency, HTTP headers, or DNS records without installing desktop utilities.`
      ]
    };
  }

  return {
    subtitle: `${readableToolName} Browser Execution Overview`,
    paragraphs: [
      `${config.introParagraph}`,
      `Designed by Apex Utility Labs for direct browser use with zero account registration, the ${readableToolName} keeps intermediate processing inside your active browser tab so you can inspect and export results immediately.`
    ]
  };
}
