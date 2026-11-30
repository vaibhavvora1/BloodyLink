import React from 'react';
import { Helmet } from 'react-helmet-async';

const SITE_NAME = 'BloodLink';
const DEFAULT_ORIGIN = 'https://bloodlink.org';
const DEFAULT_IMAGE = '/logo.svg';

function resolveOrigin() {
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin;
  }
  return DEFAULT_ORIGIN;
}

function toAbsoluteUrl(pathOrUrl, origin) {
  if (!pathOrUrl) return '';
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const normalized = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return `${origin}${normalized}`;
}

export default function SEO({
  title = 'BloodLink | Donate Blood, Save Lives',
  description = 'Connect voluntary blood donors with patients in need across India.',
  canonical,
  image = DEFAULT_IMAGE,
  type = 'website',
  keywords,
  noindex = false,
  nofollow = false,
  jsonLd
}) {
  const origin = resolveOrigin();
  const robots = noindex
    ? `noindex, ${nofollow ? 'nofollow' : 'follow'}`
    : `index, ${nofollow ? 'nofollow' : 'follow'}`;
  const canonicalUrl = !noindex && canonical ? toAbsoluteUrl(canonical, origin) : '';
  const imageUrl = toAbsoluteUrl(image, origin);
  const ogUrl = canonicalUrl || (typeof window !== 'undefined' ? window.location.href : origin);
  const schemas = Array.isArray(jsonLd) ? jsonLd.filter(Boolean) : jsonLd ? [jsonLd] : [];

  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta name="robots" content={robots} />
      {keywords && <meta name="keywords" content={keywords} />}
      {canonicalUrl && <link rel="canonical" href={canonicalUrl} />}

      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:type" content={type} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      {ogUrl && <meta property="og:url" content={ogUrl} />}
      {imageUrl && <meta property="og:image" content={imageUrl} />}

      <meta name="twitter:card" content={image === DEFAULT_IMAGE ? 'summary' : 'summary_large_image'} />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      {imageUrl && <meta name="twitter:image" content={imageUrl} />}

      {schemas.map((schema, index) => (
        <script key={`ld-${index}`} type="application/ld+json">
          {JSON.stringify(schema)}
        </script>
      ))}
    </Helmet>
  );
}
