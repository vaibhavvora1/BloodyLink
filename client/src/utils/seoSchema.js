const BASE_URL = 'https://bloodlink.org';

export function buildOrganizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'BloodLink',
    url: BASE_URL,
    logo: `${BASE_URL}/logo.svg`,
    description: 'Voluntary blood donation coordination platform connecting donors and patients.'
  };
}

export function buildWebSiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'BloodLink',
    url: BASE_URL
  };
}

export function buildWebPageSchema({ title, description, path = '/' }) {
  const url = `${BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: title,
    description,
    url
  };
}

export function buildBreadcrumbSchema(items = []) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: `${BASE_URL}${item.path.startsWith('/') ? item.path : `/${item.path}`}`
    }))
  };
}
