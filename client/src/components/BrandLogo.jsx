import React from 'react';
import { useSiteConfig } from '../context/SiteConfigContext';
import { resolveSiteAsset } from '../utils/siteAsset';

export default function BrandLogo({ footer = false, height = 40 }) {
  const { config } = useSiteConfig();
  return <img src={resolveSiteAsset(config.settings.logoUrl || '/logo.svg')} alt={config.settings.siteName} height={height} style={{ height, width: 'auto', display: 'block' }} />;
}
