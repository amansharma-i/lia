import { useEffect } from 'react';

const BASE_URL = 'https://lia.zeap.lol';
const SITE_NAME = 'LIA Cloud Invoicing';

const upsertMeta = (attr, key, content) => {
  if (!content || typeof document === 'undefined') return;
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
};

const useSEO = ({ title, description, path = '/', keywords, noIndex = false }) => {
  useEffect(() => {
    if (typeof document === 'undefined') return;

    const normalizedPath = path.startsWith('/') ? path : `/${path}`;
    const fullUrl = `${BASE_URL}${normalizedPath}`;
    const fullTitle = title
      ? (title.includes('LIA') ? title : `${title} — ${SITE_NAME}`)
      : SITE_NAME;

    document.title = fullTitle;

    upsertMeta(
      'name',
      'robots',
      noIndex
        ? 'noindex, nofollow'
        : 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1'
    );
    upsertMeta('name', 'description', description);
    if (keywords) upsertMeta('name', 'keywords', keywords);
    upsertMeta('property', 'og:title', fullTitle);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:url', fullUrl);
    upsertMeta('name', 'twitter:title', fullTitle);
    upsertMeta('name', 'twitter:description', description);
    upsertMeta('name', 'twitter:url', fullUrl);

    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', fullUrl);

    const existingSchema = document.getElementById('lia-page-schema');
    if (noIndex) {
      if (existingSchema) existingSchema.remove();
      return;
    }

    const segment = normalizedPath === '/' ? '' : normalizedPath.replace(/^\//, '');
    const breadcrumbItems = [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: `${BASE_URL}/`,
      },
      ...(segment
        ? [
            {
              '@type': 'ListItem',
              position: 2,
              name: title || segment,
              item: fullUrl,
            },
          ]
        : []),
    ];

    const pageSchema = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebPage',
          name: fullTitle,
          description: description || undefined,
          url: fullUrl,
          isPartOf: {
            '@type': 'WebSite',
            name: SITE_NAME,
            url: `${BASE_URL}/`,
          },
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: breadcrumbItems,
        },
      ],
    };

    let script = existingSchema;
    if (!script) {
      script = document.createElement('script');
      script.id = 'lia-page-schema';
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(pageSchema);
  }, [title, description, path, keywords, noIndex]);
};

export default useSEO;
