import { useEffect } from 'react';

const BASE_URL = 'https://lia.zeap.lol';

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

const useSEO = ({ title, description, path = '/', keywords }) => {
  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (title) document.title = title;

    const fullUrl = `${BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;

    upsertMeta('name', 'description', description);
    if (keywords) upsertMeta('name', 'keywords', keywords);
    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:url', fullUrl);
    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description);

    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', fullUrl);
  }, [title, description, path, keywords]);
};

export default useSEO;
