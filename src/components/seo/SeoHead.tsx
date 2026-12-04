import { useEffect } from 'react';
import { SITE_URL } from '../../lib/seo';

interface SeoHeadProps {
  title: string;
  description: string;
  canonicalPath?: string;
  ogImage?: string;
  noindex?: boolean;
  jsonLd?: Record<string, unknown> | Array<Record<string, unknown>>;
}

function upsertMeta(attrName: 'name' | 'property', key: string, content: string) {
  let tag = document.querySelector(`meta[${attrName}="${key}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attrName, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

export function SeoHead({
  title,
  description,
  canonicalPath,
  ogImage = `${SITE_URL}/assets/olimpiada_2026_4k.webp`,
  noindex = false,
  jsonLd,
}: SeoHeadProps) {
  useEffect(() => {
    document.title = title;
    upsertMeta('name', 'description', description);

    const normalizedPath = canonicalPath
      ? `${SITE_URL}${canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`}`
      : SITE_URL;

    upsertMeta('property', 'og:type', 'website');
    upsertMeta('property', 'og:locale', 'es_PE');
    upsertMeta('property', 'og:site_name', 'Academia de Alto Rendimiento Vigotsky');
    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:url', normalizedPath);
    upsertMeta('property', 'og:image', ogImage);
    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description);
    upsertMeta('name', 'twitter:image', ogImage);

    let metaRobots = document.querySelector('meta[name="robots"]');
    if (noindex) {
      if (!metaRobots) {
        metaRobots = document.createElement('meta');
        metaRobots.setAttribute('name', 'robots');
        document.head.appendChild(metaRobots);
      }
      metaRobots.setAttribute('content', 'noindex, nofollow');
    } else if (metaRobots) {
      metaRobots.remove();
    }

    if (canonicalPath) {
      let linkCanonical = document.querySelector('link[rel="canonical"]');
      if (!linkCanonical) {
        linkCanonical = document.createElement('link');
        linkCanonical.setAttribute('rel', 'canonical');
        document.head.appendChild(linkCanonical);
      }
      linkCanonical.setAttribute('href', normalizedPath);
    }

    const oldScripts = document.querySelectorAll('script[data-vigotsky-seo="true"]');
    oldScripts.forEach((el) => el.remove());

    if (jsonLd) {
      const entries = Array.isArray(jsonLd) ? jsonLd : [jsonLd];
      for (const payload of entries) {
        const script = document.createElement('script');
        script.type = 'application/ld+json';
        script.setAttribute('data-vigotsky-seo', 'true');
        script.textContent = JSON.stringify(payload);
        document.head.appendChild(script);
      }
    }
  }, [title, description, canonicalPath, ogImage, noindex, jsonLd]);

  return null;
}
