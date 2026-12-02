import { useEffect } from 'react';
import { ActiveTab } from '../types';
import { Article } from '../data/articles';
import { SEO_H1_MAPPING, SEO_DESC_MAPPING } from '../seo-mapping';
import { getLandingPageConfig } from '../utils/seoLandingPages';
import { getCanonicalUrl, injectStrictCanonical } from '../utils/canonicalUrl';

interface SEOHeaderContent {
  title: string;
  description: string;
  keywords: string;
  ogTitle: string;
  ogDescription: string;
  schema: Record<string, any>;
}

const SEO_METADATA: Record<string, SEOHeaderContent> = {
  'whop-video-clipping-tool': {
    title: "Free Whop Video Clipping Tool – Clip Videos Online (No Watermark)",
    description: "Free Whop video clipping tool. Cut videos into vertical 9:16 shorts for TikTok & Reels with auto-crop & captions. Export free with zero watermark now.",
    keywords: "free whop video clipping, whop clipping tool, whop video clipper, whop content rewards clipping, free video clipper for whop, how to clip videos for whop, whop clipping campaigns, make money clipping videos, video clipping for TikTok and YouTube Shorts, free online video cutter, video trimmer online, vertical video converter 9:16, add captions to clips, clip long videos into shorts, whop clipper tools free, content rewards clipping, free clipping software no watermark, whop clipping for beginners",
    ogTitle: "Free Whop Video Clipping Tool – Clip Videos Online (No Watermark)",
    ogDescription: "Free Whop video clipping tool. Cut videos into vertical 9:16 shorts for TikTok & Reels with auto-crop & captions. Export free with zero watermark now.",
    schema: {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      "name": "Free Whop Video Clipping Tool",
      "description": "Cut long streams and podcasts into short vertical clips for TikTok, YouTube Shorts, and Reels with auto-crop, captions, and watermark-free export for Whop Content Rewards.",
      "applicationCategory": "MultimediaApplication",
      "operatingSystem": "All Platforms",
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "USD"
      }
    }
  },
  dashboard: {
    title: "Apex Utility Labs | Free PDF Converter, PDF Size Reducer & Online Editor",
    description: "Free online PDF editor, converter, merger, and compressor. Streamline your daily workflows with 100% private, client-side productivity tools with zero tracking.",
    keywords: "free pdf converter, edit pdf for free, pdf to word converter, convert pdf to powerpoint, jpg to pdf converter, merge pdf files online, client-side pdf editor",
    ogTitle: "Apex Processing Labs - Free PDF Converter & Compressor Tools",
    ogDescription: "Free online PDF editor, converter, merger, and compressor. Streamline your daily workflows with 100% private, client-side productivity tools with zero tracking.",
    schema: {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "name": "Apex Processing Labs",
      "description": "Perform enterprise-grade media conversions and complex document compression entirely within your local browser sandbox.",
      "applicationCategory": "Utility",
      "operatingSystem": "All Platforms",
      "offers": {
        "@type": "Offer",
        "price": "0.00",
        "priceCurrency": "USD"
      }
    }
  },
  'compress-pdf': {
    title: "Compress PDF Online Free | Client-Side PDF Size Reducer | Apex Utility",
    description: "Use our free, professional Online PDF Compressor - Reduce PDF Size tool. Everything runs inside your local browser memory to guarantee absolute security.",
    keywords: "compress pdf, pdf size reducer, reduce pdf file size, compress pdf to 100kb, optimize pdf online, shrink pdf size, local pdf compressor",
    ogTitle: "Compress PDF Online Free | Client-Side PDF Size Reducer | Apex Utility",
    ogDescription: "Use our free, professional Online PDF Compressor - Reduce PDF Size tool. Everything runs inside your local browser memory to guarantee absolute security.",
    schema: {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "name": "Compress PDF & Size Reducer Tool",
      "description": "Compress and shrink PDF document sizes online free to 100kb, 200kb, or custom sizes with high-fidelity formatting preservation.",
      "applicationCategory": "BusinessApplication",
      "operatingSystem": "All Platforms",
      "offers": {
        "@type": "Offer",
        "price": "0.00",
        "priceCurrency": "USD"
      }
    }
  },
  'webp-converter': {
    title: "WebP Converter & PNG Image Converter Online Free | Apex Swiss",
    description: "Free online WebP converter and PNG image converter. Fine-tune color schemes, design layouts, and export vector graphics with real-time responsive previews.",
    keywords: "webp converter, png converter, png converter free, to png converter, png converter online, png converter free online, to png online, to png online converter, text to png online, text to png converter, text to png converter online, text png converter, free online png converter, free image converter to png, free image to png converter, png converter online free, online image converter, free image converter, image converter tool, freeware image converter, free online image converter, webp convert online, webp online, webp converter free, webp conversion tool, online webp converter, online webp image converter, to webp converter, free webp converter, image to png converter free, free image converter to png, image convert to png online, convert to png free online, free png converter online, free image to png converter, image converter to jpg free online, image to png converter free, image converter, convert image to png free online",
    ogTitle: "Convert WebP, PNG & JPG Instantly without Registration | Apex Suite",
    ogDescription: "Free online WebP converter and PNG image converter. Fine-tune color schemes, design layouts, and export vector graphics with real-time responsive previews.",
    schema: {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "name": "WebP Image Converter",
      "description": "Convert WebP to JPG instantly without registration.",
      "applicationCategory": "MultimediaApplication",
      "operatingSystem": "All Platforms",
      "offers": {
        "@type": "Offer",
        "price": "0.00",
        "priceCurrency": "USD"
      }
    }
  },
  'json-beautifier': {
    title: "Format Unreadable JSON Data Tool | Apex Swiss Parser",
    description: "Seamless online workspace to format unreadable JSON data, debug structural arrays, check code validation and format raw nested structures instantly in your browser.",
    keywords: "format unreadable json data tool, nested json beautifier, json structure validator, format json online free, syntax validator",
    ogTitle: "Format Unreadable JSON Data Tool",
    ogDescription: "Seamless online workspace to format unreadable JSON data, debug structural arrays, check code validation and format raw nested structures instantly in your browser.",
    schema: {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "name": "JSON Parser and Beautifier Engine",
      "description": "Format unreadable JSON data and debug structural arrays in real-time.",
      "applicationCategory": "DeveloperApplication",
      "operatingSystem": "All Platforms",
      "offers": {
        "@type": "Offer",
        "price": "0.00",
        "priceCurrency": "USD"
      }
    }
  },
  'sitemap-generator': {
    title: "In-Browser XML Sitemap Generator Online Free | Apex SEO Hub",
    description: "Create fully customizable, search-compliant XML sitemaps. Elevate search visibility, optimize web vitals, and audit schema layouts with professional tools.",
    keywords: "sitemap generator, xml sitemap generator, create sitemap, free sitemap generator, xml sitemap, site map, sitemap generator url, online sitemap generator, sitemap builder, visual sitemap generator, visual sitemap, free sitemap builder, sitemap creator free, automatic sitemap generator, online sitemap generator tool, visual sitemap generator from url, website sitemap template free download, free visual sitemap tool, free visual sitemap generator, sitemap xml template, xml sitemap validator, sitemap generator free unlimited, sitemap creator tool, xml sitemaps com",
    ogTitle: "In-Browser XML Sitemap Generator Online Free",
    ogDescription: "Create fully customizable, search-compliant XML sitemaps. Elevate search visibility, optimize web vitals, and audit schema layouts with professional tools.",
    schema: {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "name": "Custom XML Sitemap Builder & Generator",
      "description": "An interactive, client-side tool to compile, structure, and export valid XML sitemaps for top rankings across Google, Bing, and other search indexes.",
      "applicationCategory": "SEOApplication",
      "operatingSystem": "All Platforms",
      "offers": {
        "@type": "Offer",
        "price": "0.00",
        "priceCurrency": "USD"
      }
    }
  },
  'image-to-pdf': {
    title: "Convert JPG to PDF Online Free - Image to PDF | Apex Utility",
    description: "Use our free, professional Image to PDF Converter Online - JPG/PNG to PDF tool. Everything runs inside your local browser memory to guarantee absolute security.",
    keywords: "convert jpg to pdf, convert image to pdf, convert png to pdf, photo to pdf converter, browser image to pdf, offline jpg to pdf",
    ogTitle: "Convert JPG to PDF Online Free | Image to PDF | Apex Utility",
    ogDescription: "Use our free, professional Image to PDF Converter Online - JPG/PNG to PDF tool. Everything runs inside your local browser memory to guarantee absolute security.",
    schema: {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "name": "JPG/PNG to PDF Converter and Merger",
      "description": "Combine several raster image files into a single, optimized PDF document in real time within your web sandbox.",
      "applicationCategory": "MultimediaApplication",
      "operatingSystem": "All Platforms",
      "offers": {
        "@type": "Offer",
        "price": "0.00",
        "priceCurrency": "USD"
      }
    }
  },
  'join-pdf': {
    title: "Merge PDF Online Free - Combine PDF Files | Apex Utility",
    description: "Use our free, professional PDF Merger Online - Combine PDF Files tool. All files are processed locally inside your browser with 100% privacy and zero trackers.",
    keywords: "merge pdf online free, combine pdf files, pdf merger, join pdf pages, combine pdf locally, client-side pdf combiner",
    ogTitle: "Merge PDF Online Free | Combine PDF Files | Apex Utility",
    ogDescription: "Use our free, professional PDF Merger Online - Combine PDF Files tool. All files are processed locally inside your browser with 100% privacy and zero trackers.",
    schema: {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "name": "PDF Joiner & Page Reorder Forge",
      "description": "Combine several PDF files into a single optimized document with fine page-level reordering widgets completely client-side.",
      "applicationCategory": "MultimediaApplication",
      "operatingSystem": "All Platforms",
      "offers": {
        "@type": "Offer",
        "price": "0.00",
        "priceCurrency": "USD"
      }
    }
  },
  'ai-writer': {
    title: "Apex Professional AI Writer & Copywriter Tool | Gemini Pro Engine",
    description: "Draft high-fidelity articles, professional business emails, or markdown posts. Fast, secure, offline-capable tools with zero document uploads.",
    keywords: "ai copywriter, professional email writer, article summarizer, blog post generator, markdown writing assistant, content writer online free",
    ogTitle: "Apex Professional AI Writer & Copywriter Tool | Gemini",
    ogDescription: "Draft high-fidelity articles, professional business emails, or markdown posts. Fast, secure, offline-capable tools with zero document uploads.",
    schema: {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "name": "Apex AI Copywriting Forge",
      "description": "Author dynamic content documents and modify layouts in real-time utilizing secure Gemini AI algorithms.",
      "applicationCategory": "BusinessApplication",
      "operatingSystem": "All Platforms",
      "offers": {
        "@type": "Offer",
        "price": "0.00",
        "priceCurrency": "USD"
      }
    }
  },
  'password-generator': {
    title: "Secure Random Password & Passphrase Generator Online Free | Apex Shield",
    description: "Use our free, professional Secure Password Generator - Generate Safe Passwords tool. 100% private, browser-native development tool with zero data tracking.",
    keywords: "secure random password generator free, memorable passphrase creator, strength meter, offline password compiler, exclusions characters, custom symbol pools",
    ogTitle: "Secure Random Password & Passphrase Generator Online Free",
    ogDescription: "Use our free, professional Secure Password Generator - Generate Safe Passwords tool. 100% private, browser-native development tool with zero data tracking.",
    schema: {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "name": "Shield Vault Password Generator",
      "description": "Offline secure random password and memorable passphrase generator with entropy diagnostic metrics.",
      "applicationCategory": "SecurityApplication",
      "operatingSystem": "All Platforms",
      "offers": {
        "@type": "Offer",
        "price": "0.00",
        "priceCurrency": "USD"
      }
    }
  },
  'qr-generator': {
    title: "High-Resolution Custom QR Code Generator Online Free | Apex Utility",
    description: "Convert URLs, plain text, email messages, phone numbers, or Wi-Fi security keys into customizable high-resolution QR codes offline. Fast, secure, and offline.",
    keywords: "high-resolution qr code generator free online, custom qr code colors, downloadable qr codes, wifi qr login generator, error correction qr code",
    ogTitle: "Custom QR Code Generator Online Free | Apex Processing Labs",
    ogDescription: "Convert URLs, plain text, email messages, phone numbers, or Wi-Fi security keys into customizable high-resolution QR codes offline. Fast, secure, and offline.",
    schema: {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "name": "Apex QR Code Generator",
      "description": "Offline secure high-resolution custom vector and raster QR code builder with color palettes and error correction margins.",
      "applicationCategory": "DesignApplication",
      "operatingSystem": "All Platforms",
      "offers": {
        "@type": "Offer",
        "price": "0.00",
        "priceCurrency": "USD"
      }
    }
  },
  'image-vectorizer': {
    title: "Local Image Vectorizer & PNG/JPEG to SVG Converter | Apex Utility",
    description: "Convert PNG, JPEG, and WebP raster images into high-quality scalable SVG vectors offline. Generate stunning visual designs completely offline in your browser.",
    keywords: "local image vectorizer, png to svg converter online free, convert jpeg to svg locally, raster to vector outline tracer, delaunay polygon generator, low poly halftone",
    ogTitle: "Local Image Vectorizer & Raster to SVG Converter Online",
    ogDescription: "Convert PNG, JPEG, and WebP raster images into high-quality scalable SVG vectors offline. Generate stunning visual designs completely offline in your browser.",
    schema: {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "name": "Apex Responsive Image Vectorizer",
      "description": "Convert weightless raster images into crystal-clear scalable vector graphics (SVG) with custom outline, triangulation, halftone, and pixelated tracing controls.",
      "applicationCategory": "DesignApplication",
      "operatingSystem": "All Platforms",
      "offers": {
        "@type": "Offer",
        "price": "0.00",
        "priceCurrency": "USD"
      }
    }
  },
  'unit-converter': {
    title: "Online Unit Converter & Engineering Measurement Suite | Apex Utility",
    description: "Use our free, professional Online Unit Converter for length, mass, temperature, data size, and speed conversions. 100% private, browser-native execution.",
    keywords: "unit converter, metric imperial converter, length converter, weight converter, temperature converter, data storage converter, engineering measurement calculator",
    ogTitle: "Online Unit Converter & Engineering Measurement Suite",
    ogDescription: "Use our free, professional Online Unit Converter for length, mass, temperature, data size, and speed conversions. 100% private, browser-native execution.",
    schema: {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "name": "Apex Responsive Unit Converter Suite",
      "description": "Convert measurement units across length, weight, temperature, volume, and digital storage offline inside your browser.",
      "applicationCategory": "Utility",
      "operatingSystem": "All Platforms",
      "offers": {
        "@type": "Offer",
        "price": "0.00",
        "priceCurrency": "USD"
      }
    }
  },
  'svg-rasterizer': {
    title: "High-Resolution SVG Vector to Raster Image Converter | Apex Utility",
    description: "Render or paste raw SVG XML vectors, modify in real-time, scale up to 8x for high-resolution PNG, JPG, or WebP downloads. Drag, preview, and export instantly.",
    keywords: "convert svg to png high resolution, raw svg xml compiler, upscale vectors offline, transparent svg rasterizer, vector image converter, webp svg",
    ogTitle: "High-Resolution SVG Vector to Raster Converter | Apex Utility",
    ogDescription: "Render or paste raw SVG XML vectors, modify in real-time, scale up to 8x for high-resolution PNG, JPG, or WebP downloads. Drag, preview, and export instantly.",
    schema: {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "name": "Apex Custom SVGRasterizer Engine",
      "description": "Convert weightless vectors to crisp upscaled raster assets locally in your browser with absolute security.",
      "applicationCategory": "DesignApplication",
      "operatingSystem": "All Platforms",
      "offers": {
        "@type": "Offer",
        "price": "0.00",
        "priceCurrency": "USD"
      }
    }
  },
  'batch-processor': {
    title: "Multi-File Parallel Batch Image Optimiser | Apex Utility",
    description: "Use our free, professional Batch Image Processor Online - Bulk Crop & Resize tool. Fast, secure, offline-first processing with zero server uploads.",
    keywords: "batch image resize, compress multiple images, convert png to webp batch, high speed offline image compressor, parallel bulk resizing, image optimiser",
    ogTitle: "Multi-File Parallel Batch Image Optimiser | Apex Utility",
    ogDescription: "Use our free, professional Batch Image Processor Online - Bulk Crop & Resize tool. Fast, secure, offline-first processing with zero server uploads.",
    schema: {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "name": "Apex Parallel Batch Processor Engine",
      "description": "Format, scale and compress collections of image assets simultaneously with real-time feedback metrics on isolated thread layers.",
      "applicationCategory": "DesignApplication",
      "operatingSystem": "All Platforms",
      "offers": {
        "@type": "Offer",
        "price": "0.00",
        "priceCurrency": "USD"
      }
    }
  },
  'json-diff': {
    title: "JSON Object Diff Checker & Synced Compare | Apex Utility",
    description: "Use our free, professional JSON Diff Checker Online - Compare Two JSON Files tool. 100% private, browser-native development tool with zero data tracking.",
    keywords: "json compare side-by-side, visual json diff checker, structural diff viewer, highlight json variables, web json comparisons tool",
    ogTitle: "JSON Object Diff Checker & Synced Compare | Apex Utility",
    ogDescription: "Use our free, professional JSON Diff Checker Online - Compare Two JSON Files tool. 100% private, browser-native development tool with zero data tracking.",
    schema: {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "name": "Apex JSON Diff Engine",
      "description": "Track database schemas or values drift. Discover additions, removals, and structural variations in dual parsed outputs.",
      "applicationCategory": "DesignApplication",
      "operatingSystem": "All Platforms",
      "offers": {
        "@type": "Offer",
        "price": "0.00",
        "priceCurrency": "USD"
      }
    }
  },
  'secure-hash': {
    title: "Secure Cryptographic Hash Generator | MD5, SHA-1, SHA-256, SHA-512 | Apex Vault",
    description: "Use our free, professional Secure Hash Generator Online - MD5, SHA-256, SHA-512 tool. 100% private, browser-native development tool with zero data tracking.",
    keywords: "secure cryptographic hash generator, online hash calculator free, md5 generator offline, sha256 checksum validator, calculate sha512 hash, file integrity checker online",
    ogTitle: "Secure Cryptographic Hash Generator (MD5, SHA-1, SHA-256, SHA-512)",
    ogDescription: "Use our free, professional Secure Hash Generator Online - MD5, SHA-256, SHA-512 tool. 100% private, browser-native development tool with zero data tracking.",
    schema: {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "name": "Cryptographic Hash Vault",
      "description": "Generate security hashes and checksum check completely offline in browser sandbox.",
      "applicationCategory": "SecurityApplication",
      "operatingSystem": "All Platforms",
      "offers": {
        "@type": "Offer",
        "price": "0.00",
        "priceCurrency": "USD"
      }
    }
  },
  'color-palette': {
    title: "Advanced Color Palette Generator & Image Extractor | Apex Studio",
    description: "Use our free, professional Color Palette Generator - Hex Code Color Schemes tool. Generate stunning visual designs completely offline in your browser.",
    keywords: "color palette generator, brand color extractor, image palette analyzer, offline color schemes, contrast checker accessibility, css variables style generator",
    ogTitle: "Advanced Color Palette Generator & Brand Extractor",
    ogDescription: "Use our free, professional Color Palette Generator - Hex Code Color Schemes tool. Generate stunning visual designs completely offline in your browser.",
    schema: {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "name": "Aesthetic Color Palette Suite",
      "description": "Generate beautiful color palettes and extract cohesive brand codes 100% offline.",
      "applicationCategory": "DesignApplication",
      "operatingSystem": "All Platforms",
      "offers": {
        "@type": "Offer",
        "price": "0.00",
        "priceCurrency": "USD"
      }
    }
  },
  'seo-optimizer': {
    title: "SEO Content Optimizer & Real-time Readability Analyzer | Apex Suite",
    description: "Analyze and optimize your copywriting in real-time. Structure your web pages perfectly for search crawlers, index spiders, and social media platforms.",
    keywords: "seo optimization, seo tools, best seo tools, seo optimization tools, best free seo tools, free seo, seo review tools, seo checker, seo tools for website, free seo tools for website, free seo checker, seo search tools, website seo checker, seo for website, seo ranking tools, seo analyzer, seo ranking, free seo optimization tools, seo analysis tool free, google seo tools, top seo tools, seo test, website seo analyzer, seo review, seo optimizer, seo tracking tools, website seo checker free, seo software, best seo checker, seo site checkup, best seo, semrush seo tools, seo score checker, seo check online, google seo checker, seo ranking checker, seo rating, free seo ranking tools, seo report, seo tester online, google seo tools free, free seo report, content optimization tool, seo writing tools, seo audit, seo testing tools, seo helper",
    ogTitle: "SEO Content Optimizer & Real-time Readability Analyzer",
    ogDescription: "Analyze and optimize your copywriting in real-time. Structure your web pages perfectly for search crawlers, index spiders, and social media platforms.",
    schema: {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "name": "Apex SEO Content Optimizer & Readability Suite",
      "description": "Analyze and audit copywriting. Track focus keyphrases, evaluate readability indexes, and generate Google and social card preview elements.",
      "applicationCategory": "MarketingApplication",
      "operatingSystem": "All Platforms",
      "offers": {
        "@type": "Offer",
        "price": "0.00",
        "priceCurrency": "USD"
      }
    }
  },
  'base64-converter': {
    title: "Base64 Encoder/Decoder & Asset Embedded Compiler | Apex Suite",
    description: "Use our free, professional Base64 Encoder & Decoder Online - String to Base64 tool. 100% private, browser-native development tool with zero data tracking.",
    keywords: "base64 encoder, base64 decoder, image to base64, file to base64, data uri generator, base64 code converter, dev assets compiler, background image base64",
    ogTitle: "Base64 Encoder/Decoder & Embedded Asset Toolkit",
    ogDescription: "Use our free, professional Base64 Encoder & Decoder Online - String to Base64 tool. 100% private, browser-native development tool with zero data tracking.",
    schema: {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "name": "Apex Base64 Asset Compiler Suite",
      "description": "Convert local text elements or graphic binaries to Base64 data with multiple integrated web snippets outputs.",
      "applicationCategory": "DeveloperApplication",
      "operatingSystem": "All Platforms",
      "offers": {
        "@type": "Offer",
        "price": "0.00",
        "priceCurrency": "USD"
      }
    }
  },
  'regex-tester': {
    title: "Regex Validator, Tester & Match Visualizer | Apex Suite",
    description: "Use our free, professional Online Regex Tester & Regular Expression Debugger tool. 100% private, browser-native development tool with zero data tracking.",
    keywords: "regex tester, regular expression validator, regex match highlighter, capture groups viewer, common regex patterns, regular expression editor, regex debugger, pattern matcher",
    ogTitle: "Real-Time Regex Validator & Pattern Tester",
    ogDescription: "Use our free, professional Online Regex Tester & Regular Expression Debugger tool. 100% private, browser-native development tool with zero data tracking.",
    schema: {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "name": "Apex Regex Validator & Tester",
      "description": "Interactive real-time regular expression pattern validator and group capture diagnostic suite.",
      "applicationCategory": "DeveloperApplication",
      "operatingSystem": "All Platforms",
      "offers": {
        "@type": "Offer",
        "price": "0.00",
        "priceCurrency": "USD"
      }
    }
  },
  'csv-json-converter': {
    title: "CSV to JSON & JSON to CSV Converter | Apex Suite",
    description: "Use our free, professional CSV to JSON Converter Online - CSV & JSON Formatting tool. 100% private, browser-native development tool with zero data tracking.",
    keywords: "csv to json, json to csv, delimited converter, comma separated value to json, convert csv, json to excel, visual data table parser",
    ogTitle: "Interactive CSV ⇄ JSON Converter Lab",
    ogDescription: "Use our free, professional CSV to JSON Converter Online - CSV & JSON Formatting tool. 100% private, browser-native development tool with zero data tracking.",
    schema: {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "name": "Apex CSV to JSON Data Converter Studio",
      "description": "Real-time robust offline structured data transformations representing CSV and JSON with dynamic grid editor controls.",
      "applicationCategory": "DeveloperApplication",
      "operatingSystem": "All Platforms",
      "offers": {
        "@type": "Offer",
        "price": "0.00",
        "priceCurrency": "USD"
      }
    }
  },
  'image-compressor': {
    title: "Image Compressor Studio | Optimize JPEG, PNG & WebP | Apex Suite",
    description: "Compress JPEG, PNG, and WebP images offline instantly. Enjoy responsive visual previews and export high-fidelity web graphics with zero server uploads.",
    keywords: "image compressor, compress png, compress jpeg, webp compressor, resize images, offline image compression, size reduction metrics, aspect ratio lock",
    ogTitle: "Professional Image Compressor Studio | Apex Suite",
    ogDescription: "Compress JPEG, PNG, and WebP images offline instantly. Enjoy responsive visual previews and export high-fidelity web graphics with zero server uploads.",
    schema: {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "name": "Apex Image Compressor Studio",
      "description": "Offline image compression and scaling environment for optimizing JPEG, PNG, and WebP assets.",
      "applicationCategory": "DeveloperApplication",
      "operatingSystem": "All Platforms",
      "offers": {
        "@type": "Offer",
        "price": "0.00",
        "priceCurrency": "USD"
      }
    }
  },
  'rich-text-stats': {
    title: "Rich Text Statistics & Content Analytics | Apex Core Suite",
    description: "Analyze characters, words, sentences, reading and speaking metrics with Flesch-Kincaid scale index testing. 100% private, browser-native offline utility.",
    keywords: "rich text statistics, character counter online, word density analyzer, readability testing, reading speed counter, custom content analytics",
    ogTitle: "Rich Text Statistics & Real-Time Content Analytics",
    ogDescription: "Analyze characters, words, sentences, reading and speaking metrics with Flesch-Kincaid scale index testing. 100% private, browser-native offline utility.",
    schema: {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "name": "Apex Rich Text Statistics",
      "description": "Completely offline and secure rich character, keyword density, and sentence structural analysis workbench.",
      "applicationCategory": "DeveloperApplication",
      "operatingSystem": "All Platforms",
      "offers": {
        "@type": "Offer",
        "price": "0.00",
        "priceCurrency": "USD"
      }
    }
  },
  'audio-trimmer': {
    title: "Audio Trimmer Studio | Lossless Client-Side Audio Splice",
    description: "Visually edit, crop, and convert audio clips locally. Record and convert video files completely offline inside your browser with absolute user privacy.",
    keywords: "audio trimmer, convert video audio, trim mp3 offline, local audio crop, crop music file online, audio range selector",
    ogTitle: "Advanced Local Audio Trimmer Studio",
    ogDescription: "Visually edit, crop, and convert audio clips locally. Record and convert video files completely offline inside your browser with absolute user privacy.",
    schema: {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "name": "Apex Audio Trimmer Studio",
      "description": "Completely secure offline client-side audio visualizer and wav extraction tool.",
      "applicationCategory": "DeveloperApplication",
      "operatingSystem": "All Platforms",
      "offers": {
        "@type": "Offer",
        "price": "0.00",
        "priceCurrency": "USD"
      }
    }
  },
  'ai-transcriber': {
    title: "AI Audio Transcriber | Automatic Gemini Captions Generator",
    description: "Upload audio recordings and leverage modern Gemini AI models to generate highly precise time-coded transcripts. High-bitrate sound exports with zero watermark.",
    keywords: "ai audio transcriber, audio speech to text, gemini transcription tool, convert speech to srt, automated captions generator, time-coded transcript export, speaker identification",
    ogTitle: "AI Audio Transcriber Studio - Time-Coded Speech to Text",
    ogDescription: "Upload audio recordings and leverage modern Gemini AI models to generate highly precise time-coded transcripts. High-bitrate sound exports with zero watermark.",
    schema: {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "name": "Apex AI Audio Transcriber Studio",
      "description": "Premium Gemini-powered audio speech-to-text captioning system.",
      "applicationCategory": "MultimediaApplication",
      "operatingSystem": "All Platforms",
      "offers": {
        "@type": "Offer",
        "price": "0.00",
        "priceCurrency": "USD"
      }
    }
  },
  'pdf-analyst': {
    title: "AI Document & PDF Q&A Analyst | Converse with PDF",
    description: "Use our free, professional PDF Analyst & Document Inspector Online tool. Everything runs inside your local browser memory to guarantee absolute security.",
    keywords: "chat with pdf, ai document query, pdf auditor, pdf summary generator, gemini pdf search, extract tables from pdf",
    ogTitle: "AI Document & PDF Analyst Studio - Apex Suite",
    ogDescription: "Use our free, professional PDF Analyst & Document Inspector Online tool. Everything runs inside your local browser memory to guarantee absolute security.",
    schema: {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "name": "Apex AI Document & PDF Analyst",
      "description": "Secure, full-fidelity AI PDF and document query assistant.",
      "applicationCategory": "BusinessApplication",
      "operatingSystem": "All Platforms",
      "offers": {
        "@type": "Offer",
        "price": "0.00",
        "priceCurrency": "USD"
      }
    }
  },
  'exif-stripper': {
    title: "Privacy EXIF Metadata Inspector & Stripper | Apex Suite",
    description: "Use our free, professional EXIF Metadata Stripper - Remove Image Metadata tool. Fast, secure, offline-first processing with zero server uploads.",
    keywords: "exif stripper, photo metadata inspector, clean image gps coordinates, exif header remover, camera maker signature wiper, photo data privacy",
    ogTitle: "Privacy EXIF Metadata Inspector & Stripper Studio",
    ogDescription: "Use our free, professional EXIF Metadata Stripper - Remove Image Metadata tool. Fast, secure, offline-first processing with zero server uploads.",
    schema: {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "name": "Apex Privacy EXIF Metadata Inspector & Stripper",
      "description": "Offline-secure metadata examiner and permanent EXIF header purge software.",
      "applicationCategory": "PrivacyApplication",
      "operatingSystem": "All Platforms",
      "offers": {
        "@type": "Offer",
        "price": "0.00",
        "priceCurrency": "USD"
      }
    }
  },
  'video-recorder': {
    title: "Screen Recorder & Instant High-Quality GIF Exporter | Apex Suite",
    description: "Record high-definition screen captures and instantly export them into high-quality looping GIFs or WebM video. High-bitrate sound exports with zero watermark.",
    keywords: "screen recorder, gif exporter, convert screen capture to gif, webm to gif converter, record screen to gif, loom to gif alternative, custom color palette gif",
    ogTitle: "Screen Recorder & High-Quality GIF Exporter Studio",
    ogDescription: "Record high-definition screen captures and instantly export them into high-quality looping GIFs or WebM video. High-bitrate sound exports with zero watermark.",
    schema: {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "name": "Apex High-Definition Screen & Webcam Recorder",
      "description": "High-fidelity offline-secure screen & webcam recorder.",
      "applicationCategory": "MultimediaApplication",
      "operatingSystem": "All Platforms",
      "offers": {
        "@type": "Offer",
        "price": "0.00",
        "priceCurrency": "USD"
      }
    }
  },
  'code-snapshot': {
    title: "Code Snapshot Creator & Source Image Studio | Apex Suite",
    description: "Generate beautiful, shareable code snapshots inside customizable layouts 100% offline. 100% private, browser-native development tool with zero data tracking.",
    keywords: "code snapshot generator, code screenshots, source code screenshot beautifier, syntax highlighting exporter, gradient backdrop code image",
    ogTitle: "Code Snapshot Studio | Apex Utility Labs",
    ogDescription: "Generate beautiful, shareable code snapshots inside customizable layouts 100% offline. 100% private, browser-native development tool with zero data tracking.",
    schema: {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "name": "Apex Code Snapshot Studio",
      "description": "Highly customizable, privacy-focused offline source code screenshot and code-card design client.",
      "applicationCategory": "DesignApplication",
      "operatingSystem": "All Platforms",
      "offers": {
        "@type": "Offer",
        "price": "0.00",
        "priceCurrency": "USD"
      }
    }
  },
  'private-sketchpad': {
    title: "Private Local Sketchpad & Excalidraw-like Diagrammer | Apex Suite",
    description: "Create diagrams, mockups, flowcharts, and hand-drawn sketches 100% locally and privately. Generate stunning visual designs completely offline in your browser.",
    keywords: "excalidraw alternative, private local sketchpad, vector wireframe builder, hand-drawn layout editor, offline flowchart designer, privacy-first diagram tool",
    ogTitle: "Private Sketchpad & Wireframe Canvas",
    ogDescription: "Create diagrams, mockups, flowcharts, and hand-drawn sketches 100% locally and privately. Generate stunning visual designs completely offline in your browser.",
    schema: {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "name": "Apex Secure Sketchpad",
      "description": "Completely secure, local-first interactive vector diagramming and hand-drawn wireframing studio.",
      "applicationCategory": "DesignApplication",
      "operatingSystem": "All Platforms",
      "offers": {
        "@type": "Offer",
        "price": "0.00",
        "priceCurrency": "USD"
      }
    }
  },
  'case-converter': {
    title: "Case Converter, Text Editor & Duplicate Remover Online Free | Apex Swiss",
    description: "Use our free, professional Case Converter Online - UPPERCASE, lowercase, Title Case tool. 100% private, browser-native development tool with zero data tracking.",
    keywords: "case converter online, case converter, duplicate checker online, online duplicate remover, duplicate text remover, remove duplicate words, remove duplicate text online, text duplicate checker, remove commas from text, remove commas, clean text, clean text online, clean online, clear text online, text line remover, caps converter, paragraph converter, paragraph converter online, convert paragraph, words to paragraph converter, convert to text, text converter online, online text tools, word to text, convert png to text, text conversion tool, text online converter, free online text converter, online word to text converter, text to word converter, text to word, online to text, text converter free, word to text converter, free text converter, online word converter, text to text converter, text to text online, text converter online free, convert to sentence case online, word to text converter online, convert text to text, sentence case converter online, text to word online, convert words to text, text converter to word, word to text online, plaintext converter, words conversion, convert text word, word to text converter online free, text to word converter online, word to word text converter, remove duplicate words",
    ogTitle: "Apex Free Case Converter, Paragraph Editor & Duplicate Remover",
    ogDescription: "Use our free, professional Case Converter Online - UPPERCASE, lowercase, Title Case tool. 100% private, browser-native development tool with zero data tracking.",
    schema: {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "name": "Apex Case Converter & Text Formatter",
      "description": "Enterprise-grade local string transformations, whitespace cleaning, find/replace patterns, and real-time text analysis.",
      "applicationCategory": "UtilityApplication",
      "operatingSystem": "All Platforms",
      "offers": {
        "@type": "Offer",
        "price": "0.00",
        "priceCurrency": "USD"
      }
    }
  },
  'lorem-generator': {
    title: "Free Lorem Ipsum & Client Placeholder Generator Online | Apex Copy Code",
    description: "Use our free, professional Lorem Ipsum Generator - Placeholder Text Creator tool. 100% private, browser-native development tool with zero data tracking.",
    keywords: "lorem ipsum generator free, click dummy text maker, placeholder image generator offline, mock HTML template paragraphs, randomized word generator",
    ogTitle: "Apex Lorem Ipsum & Placeholder Generator",
    ogDescription: "Use our free, professional Lorem Ipsum Generator - Placeholder Text Creator tool. 100% private, browser-native development tool with zero data tracking.",
    schema: {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "name": "Apex Lorem Ipsum & Client Placeholder Generator",
      "description": "Customizable localized dummy text outputs and vector responsive graphic placeholders with complete data privacy.",
      "applicationCategory": "DesignApplication",
      "operatingSystem": "All Platforms",
      "offers": {
        "@type": "Offer",
        "price": "0.00",
        "priceCurrency": "USD"
      }
    }
  },
  'image-cropper': {
    title: "Free Image Cropper, Resizer & Ratio Balancer Online | Apex Processing Labs",
    description: "Crop pictures, lock aspect ratios (16:9, 4:3, 1:1, etc.), scale output pixel dimensions, and fit balanced expansion padding with blurred backgrounds securely.",
    keywords: "image cropper, resize images, aspect ratio calculator, photo scale, crop screenshot, offline avatar editor, blurred padding cover, instagram story size",
    ogTitle: "Apex Image Cropper, Resizer & Ratio Balancer",
    ogDescription: "Crop pictures, lock aspect ratios (16:9, 4:3, 1:1, etc.), scale output pixel dimensions, and fit balanced expansion padding with blurred backgrounds securely.",
    schema: {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "name": "Apex Image Cropper & Resizer",
      "description": "High-fidelity offline image crop rectangle modifier, custom pixel scaler, and canvas ratio balancer.",
      "applicationCategory": "DesignApplication",
      "operatingSystem": "All Platforms",
      "offers": {
        "@type": "Offer",
        "price": "0.00",
        "priceCurrency": "USD"
      }
    }
  },
  'date-calculator': {
    title: "DOB Checker (Online Birthday Date Finder) | Apex Time & Date Calculator",
    description: "Use our free, professional Date Calculator - Add/Subtract Days & Calculate Duration tool. 100% private, browser-native development tool with zero data tracking.",
    keywords: "dob checker, birthday finder by age, check dob online, find my dob, age check, birthday date finder, calculate person's age, work out someone's age, date of birth cal, date calculator, time difference, business days counter, workdays calendar, days count, timezone offset converter",
    ogTitle: "DOB Checker & Online Birthday Date Finder Engine",
    ogDescription: "Use our free, professional Date Calculator - Add/Subtract Days & Calculate Duration tool. 100% private, browser-native development tool with zero data tracking.",
    schema: {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "name": "Apex Time & Date Calculator",
      "description": "Premium duration differences, interval planners, and business date metrics builder.",
      "applicationCategory": "UtilityApplication",
      "operatingSystem": "All Platforms",
      "offers": {
        "@type": "Offer",
        "price": "0.00",
        "priceCurrency": "USD"
      }
    }
  },
  'privacy-policy': {
    title: "Privacy Policy & GDPR/CCPA Compliance | Apex Utility Labs",
    description: "Read the Apex Utility Labs Privacy Policy detailing local browser execution, Google Consent Mode v2 controls, and personal data handling.",
    keywords: "privacy policy, consent mode v2, client-side security, GDPR user rights, CCPA privacy disclosure",
    ogTitle: "Apex Utility Labs Privacy Policy & Consent Controls",
    ogDescription: "Read the Apex Utility Labs Privacy Policy detailing local browser execution, Google Consent Mode v2 controls, and personal data handling.",
    schema: {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": "Apex Privacy Policy",
      "description": "Comprehensive data security commitments and advertising cookie settings.",
      "publisher": {
        "@type": "Organization",
        "name": "Apex Utility Labs",
        "url": "https://apexutility.live"
      }
    }
  },
  'terms-of-service': {
    title: "Terms of Service & AS-IS Software Licensing | Apex Suit",
    description: "Read our legally binding client-side software terms, user responsibilities, and absolute disclaimers of liability. 100% private, browser-native offline utility.",
    keywords: "terms of service, legal code license, disclaimer of warranty, as is software limit, user rules, scraper forbidden",
    ogTitle: "Apex Terms of Service & Legal Licensing Code",
    ogDescription: "Read our legally binding client-side software terms, user responsibilities, and absolute disclaimers of liability. 100% private, browser-native offline utility.",
    schema: {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": "Apex Terms of Service",
      "description": "Legally binding software licensing terms and liability releases.",
      "publisher": {
        "@type": "Organization",
        "name": "Apex Utility Labs",
        "url": "https://apexutility.live"
      }
    }
  },
  'about-us': {
    title: "About Apex Laboratories & APEX UTILITY | Reach Out",
    description: "Inspect our absolute offline-first developer mission, and safely transmit message queries to the APEX UTILITY support team. Fast, secure, and offline.",
    keywords: "about us, apex laboratories creator, APEX UTILITY, offline developer tools, client wasm suite, compliance contact address",
    ogTitle: "About Apex Laboratories & APEX UTILITY compliance workspace",
    ogDescription: "Inspect our absolute offline-first developer mission, and safely transmit message queries to the APEX UTILITY support team. Fast, secure, and offline.",
    schema: {
      "@context": "https://schema.org",
      "@type": "AboutPage",
      "name": "About Apex Laboratories",
      "description": "Constructed by APEX UTILITY to deliver zero-friction high performance assets.",
      "publisher": {
        "@type": "Organization",
        "name": "Apex Utility Labs",
        "url": "https://apexutility.live"
      }
    }
  },
  'guides': {
    title: "Apex Guides, Tutorials & Developer Articles | Apex Suite",
    description: "Read step-by-step developer documentation on WASM PDF compression, WebP rasterization, cryptographic hashing, and technical SEO sitemap indexing.",
    keywords: "developer guides, wasm pdf compression, webp conversion offline, browser encryption security, sitemap seo configuration, apex utility tutorial",
    ogTitle: "Apex Guides & Practical Tutorials Center",
    ogDescription: "Read step-by-step developer documentation on WASM PDF compression, WebP rasterization, cryptographic hashing, and technical SEO sitemap indexing.",
    schema: {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": "Apex Developer Guides & Blog",
      "description": "Comprehensive step-by-step developer instructions and knowledge base.",
      "publisher": {
        "@type": "Organization",
        "name": "Apex Utility Labs",
        "url": "https://apexutility.live"
      }
    }
  },
  'content-planner': {
    title: "AI Content Outline & Search Intent Planner | Apex SEO Suite",
    description: "Maximize organic traffic and audit user search intent. Elevate search visibility, optimize web vitals, and audit schema layouts with professional tools.",
    keywords: "AI content outline planner, search intent classifier, organic SEO strategy builder, LSI search terms, Gemini content writer, article structure generator",
    ogTitle: "AI Content Outline & Search Intent Planner | APEX SEO",
    ogDescription: "Maximize organic traffic and audit user search intent. Elevate search visibility, optimize web vitals, and audit schema layouts with professional tools.",
    schema: {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "name": "AI Content Outline and Search Intent Planner",
      "description": "Analyze user intent, retrieve high value semantic keyword targets and draft precise, copywriter-ready article outlines via Gemini AI integration.",
      "applicationCategory": "SEOApplication",
      "operatingSystem": "All Platforms",
      "offers": {
        "@type": "Offer",
        "price": "0.00",
        "priceCurrency": "USD"
      }
    }
  },
  'content-gap': {
    title: "SEO Competitor Content-Gap Analyzer | Apex SEO Suite",
    description: "Identify search intents, uncover high-priority missing semantic keywords, analyze head-to-head topical gaps and formulate complete revision playbooks.",
    keywords: "SEO content gap analysis, competitor keyword intelligence, on-page optimization auditor, LSI semantic compiler, topical map gap finder",
    ogTitle: "SEO Competitor Content-Gap Analyzer | APEX Suite",
    ogDescription: "Identify search intents, uncover high-priority missing semantic keywords, analyze head-to-head topical gaps and formulate complete revision playbooks.",
    schema: {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "name": "SEO Competitor Content-Gap Analyzer",
      "description": "Exposes missing keyword opportunities and structural heading gaps between our drafts and high-ranking competitor links.",
      "applicationCategory": "SEOApplication",
      "operatingSystem": "All Platforms",
      "offers": {
        "@type": "Offer",
        "price": "0.00",
        "priceCurrency": "USD"
      }
    }
  },
  'keyword-cluster': {
    title: "AI Keyword Clustering & Semantic Search Mapping | Apex SEO Suite",
    description: "Cluster raw search phrases into precise semantic authority hubs, classify funnel lifecycle intents, and draft ready-to-write article heading frameworks.",
    keywords: "AI keyword clustering, semantic keyword tool, search intent clustering, topical authority map siloing, SEO sitemap outline architect, Gemini keywords grouping",
    ogTitle: "AI Keyword Clustering & Semantic Search Mapping | APEX Suite",
    ogDescription: "Cluster raw search phrases into precise semantic authority hubs, classify funnel lifecycle intents, and draft ready-to-write article heading frameworks.",
    schema: {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "name": "AI Keyword Clustering & Semantic Mapping Tool",
      "description": "Groups lists of raw keywords into distinct semantic topic clusters, analyzes funnel distributions, and blueprints matching H2 layout trees.",
      "applicationCategory": "SEOApplication",
      "operatingSystem": "All Platforms",
      "offers": {
        "@type": "Offer",
        "price": "0.00",
        "priceCurrency": "USD"
      }
    }
  },
  'robots-txt': {
    title: "Robots.txt Generator & Validator | Apex SEO Suite",
    description: "Generate SEO-compliant robots.txt files and validate crawler instructions for search engine spiders (Googlebot, Bingbot, Yandex). Boost search presence.",
    keywords: "robots.txt generator, search engine rules, crawler directives, googlebot settings, bingbot allow disallow, sitemap robots, validator",
    ogTitle: "Robots.txt Generator & Validator | APEX Suite",
    ogDescription: "Generate SEO-compliant robots.txt files and validate crawler instructions for search engine spiders (Googlebot, Bingbot, Yandex). Boost search presence.",
    schema: {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "name": "Robots.txt Generator & Validator",
      "description": "Construct dynamic instructions and crawl delay parameters for major search spiders.",
      "applicationCategory": "SEOApplication",
      "operatingSystem": "All Platforms",
      "offers": {
        "@type": "Offer",
        "price": "0.00",
        "priceCurrency": "USD"
      }
    }
  },
  'user-agent': {
    title: "User-Agent String Parser & Client Detector | Apex Suite",
    description: "Deconstruct and decode raw browser User-Agent strings to identify active devices, platforms, operating systems, and host engines. 100% private and runs locally.",
    keywords: "User-Agent parser, browser string detector, OS identifier, screen resolution layout, cookie support status, timezone query, clients diagnostic",
    ogTitle: "User-Agent String Parser Tool | APEX Suite",
    ogDescription: "Deconstruct and decode raw browser User-Agent strings to identify active devices, platforms, operating systems, and host engines. 100% private and runs locally.",
    schema: {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "name": "User-Agent String Parser & Client Detector",
      "description": "Provides clean diagnostic metrics and parsed browser-agent configurations.",
      "applicationCategory": "UtilityApplication",
      "operatingSystem": "All Platforms",
      "offers": {
        "@type": "Offer",
        "price": "0.00",
        "priceCurrency": "USD"
      }
    }
  },
  'webcam-check': {
    title: "Free Webcam Check & Online Camera Test | Browser Camera Tester",
    description: "Check your webcam, resolution, aspect ratio, and camera lighting online with zero watermark. Process audio and video feeds locally in your browser.",
    keywords: "webcam test, online camera test, browser webcam checker, microphone and camera test, video resolution test, laptop camera check, usb webcam test",
    ogTitle: "Free Webcam Check & Online Camera Test | Apex Utility",
    ogDescription: "Check your webcam, resolution, aspect ratio, and camera lighting online with zero watermark. Process audio and video feeds locally in your browser.",
    schema: {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "name": "Free Webcam Checker and Camera Test Online",
      "description": "100% offline, privacy-first webcam checking, prober, and troubleshooting suite.",
      "applicationCategory": "Utility",
      "operatingSystem": "All Platforms",
      "offers": {
        "@type": "Offer",
        "price": "0.00",
        "priceCurrency": "USD"
      }
    }
  },
  'microphone-tester': {
    title: "Free Online Microphone Tester | Mic Gain & Audio Check",
    description: "Test your microphone input levels, live frequency waveform, and audio playback locally inside your browser with complete device privacy.",
    keywords: "microphone tester, online mic test, mic volume check, headset mic test, browser audio test",
    ogTitle: "Free Online Microphone Tester | Mic Gain & Audio Check",
    ogDescription: "Test your microphone input levels, live frequency waveform, and audio playback locally inside your browser with complete device privacy.",
    schema: {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "name": "Free Online Microphone Tester and Voice Check",
      "description": "Privacy-focused browser microphone testing workspace with sound metrics and feedback diagnostic charts.",
      "applicationCategory": "Utility",
      "operatingSystem": "All Platforms",
      "offers": {
        "@type": "Offer",
        "price": "0.00",
        "priceCurrency": "USD"
      }
    }
  },
  'speaker-tester': {
    title: "Free Online Speaker Tester | Stereo Balance & Frequency Sweep",
    description: "Verify left and right stereo speaker channels, headphone balance, and low-frequency subwoofer sweeps locally in your browser.",
    keywords: "speaker tester, left right stereo test, audio channel check, frequency sweep test, headphone test",
    ogTitle: "Free Online Speaker Tester | Stereo Balance & Frequency Sweep",
    ogDescription: "Verify left and right stereo speaker channels, headphone balance, and low-frequency subwoofer sweeps locally in your browser.",
    schema: {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "name": "Free Speaker Test & Audio Balance Diagnostic Utility",
      "description": "Interactive browser speaker checking environment with custom sweep tools and panning tests.",
      "applicationCategory": "Utility",
      "operatingSystem": "All Platforms",
      "offers": {
        "@type": "Offer",
        "price": "0.00",
        "priceCurrency": "USD"
      }
    }
  },
  'social-hooks': {
    title: "Free AI Social Media Hook Generator | YouTube, Twitter & LinkedIn",
    description: "Generate engaging social media hooks for threads, LinkedIn posts, or YouTube scripts based on custom topics and audience angles.",
    keywords: "social media hook generator, viral linkedin hooks, twitter thread opener generator, youtube script hooks, post hooks, ai copywriter",
    ogTitle: "Free AI Social Media Hook Generator - Optimize Your Content Hooks",
    ogDescription: "Generate engaging social media hooks for threads, LinkedIn posts, or YouTube scripts based on custom topics and audience angles.",
    schema: {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "name": "AI Social Media Hook Generator",
      "description": "Generate high-engagement hooks for Twitter/X threads, LinkedIn posts, or YouTube scripts based on custom topic, audience, and tone.",
      "applicationCategory": "BusinessApplication",
      "operatingSystem": "All Platforms",
      "offers": {
        "@type": "Offer",
        "price": "0.00",
        "priceCurrency": "USD"
      }
    }
  },
  'code-explainer': {
    title: "AI Code Explainer, Translator & Big O Complexity Analyzer",
    description: "Explain legacy scripts line-by-line, run Big O time/space analyses, or translate code blocks across programming languages locally.",
    keywords: "ai code explainer, legacy code translator, line by line code explainer, programming language translator, big o complexity analyzer",
    ogTitle: "AI Code Explainer & Multi-Language Logic Translator",
    ogDescription: "Explain legacy scripts line-by-line, run Big O time/space analyses, or translate code blocks across programming languages locally.",
    schema: {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "name": "AI Code Explainer & Translator",
      "description": "Explain confusing legacy scripts line-by-line or translate code blocks between programming languages with structural annotations and Big O complexity indicators.",
      "applicationCategory": "DeveloperApplication",
      "operatingSystem": "All Platforms",
      "offers": {
        "@type": "Offer",
        "price": "0.00",
        "priceCurrency": "USD"
      }
    }
  },
  'favicon-generator': {
    title: "Free Real-time Favicon & Web App Manifest Generator",
    description: "Generate standard cross-platform favicons (16x16, 32x32, 192x192, 512x512) and configure complete web application manifests locally.",
    keywords: "favicon generator, manifest json generator, free favicon builder, apple touch icon, browser tab icon preview, pwa launcher icons",
    ogTitle: "Free Real-time Favicon & Web App Manifest Generator",
    ogDescription: "Generate standard cross-platform favicons (16x16, 32x32, 192x192, 512x512) and configure complete web application manifests locally.",
    schema: {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "name": "Favicon & Web App Manifest Generator",
      "description": "Generate standard cross-platform favicons and complete web application manifests with real-time browser, mobile homescreen, and Google search snippet previews.",
      "applicationCategory": "DesignApplication",
      "operatingSystem": "All Platforms",
      "offers": {
        "@type": "Offer",
        "price": "0.00",
        "priceCurrency": "USD"
      }
    }
  },
  'alt-text-generator': {
    title: "Free AI Image Alt-Text Generator - SEO & Accessibility Optimizer",
    description: "Audit and describe visual media to generate descriptive, WCAG 2.2 compliant, search-friendly alternative text (alt text) locally.",
    keywords: "ai alt text generator, image description generator, wcag accessibility compliance, image filename seo, alt tag generator",
    ogTitle: "Free AI Image Alt-Text Generator - SEO & Accessibility Optimizer",
    ogDescription: "Audit and describe visual media to generate descriptive, WCAG 2.2 compliant, search-friendly alternative text (alt text) locally.",
    schema: {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "name": "AI Image Alt-Text Generator",
      "description": "Analyze visual media to instantly generate WCAG 2.2 compliant alternative text, optimized filenames, and latent semantic keyword recommendations.",
      "applicationCategory": "DesignApplication",
      "operatingSystem": "All Platforms",
      "offers": {
        "@type": "Offer",
        "price": "0.00",
        "priceCurrency": "USD"
      }
    }
  },
  'url-slugifier': {
    title: "Free SEO URL Slugifier & Link Permalinks Architect",
    description: "Convert raw post and page titles into clean, keyword-focused, search-optimized URL slugs. Strip stop words and format permalinks cleanly.",
    keywords: "url slugifier, url builder, permalink creator, seo slug generator, custom url slug, slug editor, free seo tools",
    ogTitle: "Free SEO URL Slugifier & Link Permalinks Architect",
    ogDescription: "Convert raw post and page titles into clean, keyword-focused, search-optimized URL slugs. Strip stop words and format permalinks cleanly.",
    schema: {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "name": "SEO URL Slugifier & Link Permalinks Architect",
      "description": "Convert raw post and page titles into clean, keyword-focused, search-optimized URL slugs. Optimize click-through-rate, strip stop words, and format permalinks cleanly.",
      "applicationCategory": "BusinessApplication",
      "operatingSystem": "All Platforms",
      "offers": {
        "@type": "Offer",
        "price": "0.00",
        "priceCurrency": "USD"
      }
    }
  },
  'meta-tag-auditor': {
    title: "Free SEO Meta Tag Auditor & Rich Social Card Previewer",
    description: "Paste raw HTML code blocks or test URL structures to audit missing OpenGraph meta tags, mobile viewport settings, and canonical link rules.",
    keywords: "meta tag auditor, opengraph checker, viewport validator, canonical link checker, seo metadata audit, social share preview, twitter card checker",
    ogTitle: "Free SEO Meta Tag Auditor & Rich Social Card Previewer",
    ogDescription: "Paste raw HTML code blocks or test URL structures to audit missing OpenGraph meta tags, mobile viewport settings, and canonical link rules.",
    schema: {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "name": "SEO Meta Tag Auditor & Rich Social Card Previewer",
      "description": "Scan live website URLs or paste raw HTML code blocks to audit missing OpenGraph meta tags, analyze mobile viewport layouts, check canonical link integrity, and simulate real-time visual social sharing previews.",
      "applicationCategory": "BusinessApplication",
      "operatingSystem": "All Platforms",
      "offers": {
        "@type": "Offer",
        "price": "0.00",
        "priceCurrency": "USD"
      }
    }
  }
};

/**
 * Dynamically generates and injects a canonical link tag into the document head.
 * Ensures search engines identify the single authoritative source of content and
 * prevents duplicate content penalties.
 * @param url The absolute canonical URL string.
 */
export function injectCanonicalLink(url: string) {
  if (typeof window === 'undefined') return;
  let link: HTMLLinkElement | null = document.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
}

export default function useSEOTags(activeTab: ActiveTab, readingArticle?: Article | null) {
  useEffect(() => {
    let meta = SEO_METADATA[activeTab as string];
    if (!meta) {
      const h1Title = SEO_H1_MAPPING[activeTab] || activeTab;
      const cleanTitle = h1Title.includes('|') ? h1Title : `${h1Title} | Apex Swiss`;
      const desc = SEO_DESC_MAPPING[activeTab] || `Free online developer, design, and SEO productivity utility. 100% private, client-side execution with zero trackers.`;
      const fallbackKeywords = `${activeTab.replace(/-/g, ' ')}, free online tool, apex utility, client side wasm, offline tools`;
      
      meta = {
        title: cleanTitle,
        description: desc,
        keywords: fallbackKeywords,
        ogTitle: h1Title,
        ogDescription: desc,
        schema: {
          "@context": "https://schema.org",
          "@type": "WebApplication",
          "name": h1Title,
          "description": desc,
          "applicationCategory": "Utility",
          "operatingSystem": "All Platforms",
          "offers": {
            "@type": "Offer",
            "price": "0.00",
            "priceCurrency": "USD"
          }
        }
      };
    }

    let title = meta.title;
    let description = meta.description;
    let keywords = meta.keywords;
    let ogTitle = meta.ogTitle;
    let ogDescription = meta.ogDescription;
    let schemaMarkup = meta.schema;

    // Custom overrides if reading a specific deep article
    // We specifically prioritize the 'summary' field of articles when available to provide unique content for search snippets across all subdomains.
    if (readingArticle) {
      title = `${readingArticle.title} | Technical SEO Guides`;
      
      let rawDesc = '';
      if (readingArticle.summary && readingArticle.summary.trim() !== '') {
        rawDesc = readingArticle.summary.trim();
      } else {
        rawDesc = `${(readingArticle.content && readingArticle.content[0]) || ''} Learn deep workspace insights and dynamic file conversions on Apex Processing Labs.`.trim();
      }

      if (rawDesc.length > 160) {
        let trimmed = rawDesc.substring(0, 157);
        const lastSpace = trimmed.lastIndexOf(' ');
        if (lastSpace >= 130) {
          trimmed = trimmed.substring(0, lastSpace);
        }
        description = trimmed + '...';
      } else if (rawDesc.length < 120) {
        const paddingPhrase = ' Explore technical implementation details and client-side workflows at Apex Utility Labs.';
        const combined = `${rawDesc}${paddingPhrase}`;
        description = combined.length > 160 ? combined.substring(0, 157).trimEnd() + '...' : combined;
      } else {
        description = rawDesc;
      }
      
      // Generate some custom article keywords
      const categoryKws = readingArticle.category 
        ? `${readingArticle.category.toLowerCase()}, index optimization, crawler guidelines` 
        : 'seo guides, deep-tech research';
      keywords = `${readingArticle.id.replace(/-/g, ' ')}, ${categoryKws}, ${meta.keywords}`;
      
      ogTitle = title;
      ogDescription = description;

      // Custom schema for Scholarly/TechArticle & NewsArticle with structured tags to boost search visibility
      const art = readingArticle as any;
      const articleTitle = art.title;
      const articleSummary = art.summary || art.excerpt || description;
      const authorName = art.author || 'Apex Processing Labs Staff';
      const authorRole = art.role || 'SEO & Technical Specialist';
      const articleDate = art.publishDate || art.date || '2026-07-08';
      const articleCategory = art.category || art.topic || 'Web Technology';
      
      const parseToISODate = (dateStr?: string) => {
        if (!dateStr) return "2026-07-08T00:00:00Z";
        try {
          const parsed = Date.parse(dateStr);
          if (!isNaN(parsed)) {
            return new Date(parsed).toISOString();
          }
        } catch (e) {}
        return "2026-07-08T00:00:00Z";
      };
      const publishDateIso = parseToISODate(articleDate);

      schemaMarkup = {
        "@context": "https://schema.org",
        "@type": "NewsArticle",
        "headline": articleTitle,
        "description": articleSummary,
        "datePublished": publishDateIso,
        "dateModified": publishDateIso,
        "inLanguage": "en-US",
        "author": {
          "@type": "Person",
          "name": authorName,
          "jobTitle": authorRole
        },
        "publisher": {
          "@type": "Organization",
          "name": "Apex Processing Labs",
          "logo": {
            "@type": "ImageObject",
            "url": "https://apexutility.live/assets/logo.png"
          }
        },
        "mainEntityOfPage": {
          "@type": "WebPage",
          "@id": `https://apexutility.live/${art.id}`
        },
        "image": art.image || "https://apexutility.live/assets/logo.png",
        "keywords": keywords,
        "articleSection": articleCategory
      };
    } else if (
      activeTab !== 'dashboard' &&
      activeTab !== 'about-us' &&
      activeTab !== 'contact' &&
      activeTab !== 'privacy-policy' &&
      activeTab !== 'terms-of-service' &&
      activeTab !== 'cookie-policy' &&
      activeTab !== 'affiliate-disclosure' &&
      activeTab !== 'guides' &&
      activeTab !== 'not-found'
    ) {
      const landingConfig = getLandingPageConfig(activeTab);
      const faqList = landingConfig.faqs || [];
      
      const faqSchema = faqList.length > 0 ? {
        "@type": "FAQPage",
        "mainEntity": faqList.map(faq => ({
          "@type": "Question",
          "name": faq.question,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": faq.answer
          }
        }))
      } : null;

      const breadcrumbSchema = {
        "@type": "BreadcrumbList",
        "itemListElement": [
          {
            "@type": "ListItem",
            "position": 1,
            "name": "Home",
            "item": "https://apexutility.live"
          },
          {
            "@type": "ListItem",
            "position": 2,
            "name": landingConfig.title,
            "item": `https://apexutility.live/${activeTab}`
          }
        ]
      };

      const appSchema = {
        "@type": "SoftwareApplication",
        "name": landingConfig.title,
        "description": description,
        "applicationCategory": "UtilityApplication",
        "operatingSystem": "All Platforms",
        "browserRequirements": "Requires HTML5, WebAssembly, JavaScript",
        "offers": {
          "@type": "Offer",
          "price": "0.00",
          "priceCurrency": "USD"
        },
        "publisher": {
          "@type": "Organization",
          "name": "Apex Utility Labs",
          "url": "https://apexutility.live"
        }
      };

      schemaMarkup = {
        "@context": "https://schema.org",
        "@graph": [
          appSchema,
          breadcrumbSchema,
          ...(faqSchema ? [faqSchema] : [])
        ]
      };
    }

    // 1. Title Update
    document.title = activeTab === 'not-found' ? 'Page Not Found | Apex Utility Labs' : title;

    const setMetaTag = (attributeName: string, attributeValue: string, content: string) => {
      let element = document.querySelector(`meta[${attributeName}="${attributeValue}"]`);
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attributeName, attributeValue);
        document.head.appendChild(element);
      }
      element.setAttribute('content', content);
    };

    // 2. Head Meta Descriptions, Keywords, and Robots directive
    setMetaTag('name', 'robots', activeTab === 'not-found' ? 'noindex, nofollow' : 'index, follow');
    setMetaTag('name', 'description', description);
    setMetaTag('name', 'keywords', keywords);

    // 3. OpenGraph Schema Tags
    setMetaTag('property', 'og:title', ogTitle);
    setMetaTag('property', 'og:description', ogDescription);
    setMetaTag('property', 'og:type', activeTab === 'guides' && readingArticle ? 'article' : 'website');
    setMetaTag('property', 'og:site_name', 'Apex Processing Labs');

    // 4. Twitter Card Parameters
    setMetaTag('name', 'twitter:card', 'summary_large_image');
    setMetaTag('name', 'twitter:title', ogTitle);
    setMetaTag('name', 'twitter:description', ogDescription);

    // 5. Dynamic JSON-LD structured schema script block tracking
    const existingScript = document.getElementById('apex-jsonld-schema');
    if (existingScript) {
      existingScript.remove();
    }

    const script = document.createElement('script');
    script.id = 'apex-jsonld-schema';
    script.type = 'application/ld+json';
    script.innerHTML = JSON.stringify(schemaMarkup, null, 2);
    document.head.appendChild(script);

    // 6. Dynamic Strict Canonical Link Tag Injection
    // Resolves Google Search Console "Duplicate, Google chose different canonical than user"
    // Always maps subdomains, query parameters, and aliases to the primary canonical URL
    const canonicalUrl = getCanonicalUrl(window.location.pathname, activeTab, readingArticle?.id);
    injectStrictCanonical(canonicalUrl);

    return () => {
      // Clean up or let next render transition override
    };
  }, [activeTab, readingArticle]);
}
