import { useEffect } from 'react';
import { ActiveTab } from '../types';
import { Article } from '../data/articles';
import { getCanonicalUrl, injectStrictCanonical } from '../utils/canonicalUrl';
import { resolveRouteSeo } from '../utils/routeSeo';

export function injectCanonicalLink(url: string) {
  injectStrictCanonical(url);
}

export default function useSEOTags(activeTab: ActiveTab, readingArticle?: Article | null) {
  useEffect(() => {
    const seo = resolveRouteSeo(activeTab, readingArticle);

    // 1. Document Title
    document.title = seo.title;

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
    setMetaTag('name', 'robots', seo.robots);
    setMetaTag('name', 'description', seo.description);
    setMetaTag('name', 'keywords', seo.keywords);

    // 3. Canonical URL
    const canonicalUrl =
      activeTab === 'not-found'
        ? seo.canonicalUrl
        : getCanonicalUrl(window.location.pathname, activeTab, readingArticle?.id);
    injectStrictCanonical(canonicalUrl);

    // 4. OpenGraph Tags
    setMetaTag('property', 'og:title', seo.ogTitle);
    setMetaTag('property', 'og:description', seo.ogDescription);
    setMetaTag('property', 'og:type', seo.ogType);
    setMetaTag('property', 'og:url', canonicalUrl);
    setMetaTag('property', 'og:site_name', seo.ogSiteName);

    // 5. Twitter Card Tags
    setMetaTag('name', 'twitter:card', 'summary_large_image');
    setMetaTag('name', 'twitter:title', seo.ogTitle);
    setMetaTag('name', 'twitter:description', seo.ogDescription);
    setMetaTag('name', 'twitter:url', canonicalUrl);

    // 6. Dynamic JSON-LD Structured Data (SoftwareApplication for tools, Article for guides)
    const existingScript = document.getElementById('apex-jsonld-schema');
    if (existingScript) {
      existingScript.remove();
    }

    const script = document.createElement('script');
    script.id = 'apex-jsonld-schema';
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(seo.schema, null, 2);
    document.head.appendChild(script);
  }, [activeTab, readingArticle]);
}
