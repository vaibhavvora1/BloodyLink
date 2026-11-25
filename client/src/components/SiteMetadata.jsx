import React from 'react';
import { Helmet } from 'react-helmet-async';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { useSiteConfig } from '../context/SiteConfigContext';
import { resolveSiteAsset } from '../utils/siteAsset';

export default function SiteMetadata() {
  const { settings } = useSiteSettings();
  const { config } = useSiteConfig();
  const { branding, seo } = settings;
  const title = seo.title && seo.title !== 'Bloodlink' ? seo.title : config.settings.siteName;
  return <Helmet>
    <title>{title}</title>
    <meta name="description" content={seo.description} />
    <meta property="og:title" content={seo.title || branding.siteName} />
    <meta property="og:description" content={seo.description} />
    {seo.shareImage && <meta property="og:image" content={resolveSiteAsset(seo.shareImage)} />}
    <link rel="icon" href={resolveSiteAsset(branding.favicon || '/favicon.ico')} />
  </Helmet>;
}
