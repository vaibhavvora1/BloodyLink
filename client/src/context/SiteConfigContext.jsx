import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api from '../services/api';
import { SITE_CONFIG_DEFAULTS, withSiteConfigFallback } from '../config/siteDefaults';

let memoryCache = null;
let cacheExpiresAt = 0;
const SiteConfigContext = createContext(null);

export function SiteConfigProvider({ children }) {
  const [config, setConfig] = useState(memoryCache || SITE_CONFIG_DEFAULTS);
  const [loading, setLoading] = useState(true);

  const refreshConfig = useCallback(async (force = false) => {
    if (!force && memoryCache && cacheExpiresAt > Date.now()) {
      setConfig(memoryCache);
      setLoading(false);
      return memoryCache;
    }
    try {
      const response = await api.getPublicSiteConfig();
      const next = withSiteConfigFallback(response.data);
      memoryCache = next;
      cacheExpiresAt = Date.now() + 60_000;
      setConfig(next);
      return next;
    } catch {
      const fallback = withSiteConfigFallback(memoryCache || SITE_CONFIG_DEFAULTS);
      setConfig(fallback);
      return fallback;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { refreshConfig(); }, [refreshConfig]);
  const value = useMemo(() => ({ config, loading, refreshConfig }), [config, loading, refreshConfig]);
  return <SiteConfigContext.Provider value={value}>{children}</SiteConfigContext.Provider>;
}

export function useSiteConfig() {
  const context = useContext(SiteConfigContext);
  if (!context) throw new Error('useSiteConfig must be used within SiteConfigProvider');
  return context;
}
