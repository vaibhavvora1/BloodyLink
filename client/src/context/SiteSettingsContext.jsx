import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api from '../services/api';

const defaults = {
  branding: { siteName: 'Bloodlink', tagline: 'Share life, give blood', logoLight: '/logo.svg', favicon: '/favicon.ico', footerLogo: '/logo.svg' },
  contact: { email: '', phone: '', whatsappNumber: '', address: '', mapsUrl: '', workingHours: '', emergencyHelpline: '' },
  socials: { telegram: { label: 'Telegram', url: '', icon: 'telegram', enabled: false, visible: true, order: 6 } },
  customLinks: [],
  navbar: { items: [], ctaText: 'Request Blood', ctaLink: '/patient/request' },
  footer: { columns: [], about: 'Connecting voluntary blood donors with patients across India.', copyright: 'All rights reserved.', urgentHelp: '', newsletterEnabled: false },
  seo: { title: 'Bloodlink', description: 'Connect with voluntary blood donors and patients across India.', shareImage: '' },
  maintenance: { enabled: false, message: 'We are performing scheduled maintenance. Please check back soon.' }
};

let memoryCache = null;
let cacheExpiresAt = 0;
const SiteSettingsContext = createContext(null);

export function updateSiteSettingsCache(value) {
  memoryCache = value;
  cacheExpiresAt = Date.now() + 60_000;
}

export function SiteSettingsProvider({ children }) {
  const [settings, setSettings] = useState(memoryCache || defaults);
  const [loading, setLoading] = useState(!memoryCache);

  const refreshSettings = useCallback(async (force = false) => {
    if (!force && memoryCache && cacheExpiresAt > Date.now()) {
      setSettings(memoryCache);
      setLoading(false);
      return memoryCache;
    }
    try {
      const response = await api.getPublicSettings();
      const next = { ...defaults, ...response.data };
      memoryCache = next;
      cacheExpiresAt = Date.now() + 60_000;
      setSettings(next);
      return next;
    } catch {
      setSettings((current) => current || defaults);
      return settings || defaults;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { refreshSettings(); }, [refreshSettings]);

  const value = useMemo(() => ({ settings, loading, refreshSettings }), [settings, loading, refreshSettings]);
  return <SiteSettingsContext.Provider value={value}>{children}</SiteSettingsContext.Provider>;
}

export function useSiteSettings() {
  const context = useContext(SiteSettingsContext);
  if (!context) throw new Error('useSiteSettings must be used within SiteSettingsProvider');
  return context;
}
