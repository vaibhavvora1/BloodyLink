import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api from '../services/api';

const EMPTY_CONFIG = Object.freeze({
  contactEmail: '',
  contactPhone: '',
  socialLinks: []
});

const CACHE_TTL_MS = 60_000;
let memoryCache = null;
let cacheExpiresAt = 0;

const SiteConfigContext = createContext(null);

function normalizeConfig(payload) {
  if (!payload || typeof payload !== 'object') return EMPTY_CONFIG;
  return {
    contactEmail: typeof payload.contactEmail === 'string' ? payload.contactEmail : '',
    contactPhone: typeof payload.contactPhone === 'string' ? payload.contactPhone : '',
    socialLinks: Array.isArray(payload.socialLinks) ? payload.socialLinks : []
  };
}

export function SiteConfigProvider({ children }) {
  const [config, setConfig] = useState(() => memoryCache || EMPTY_CONFIG);
  const [loading, setLoading] = useState(() => !memoryCache);

  const refreshConfig = useCallback(async (force = false) => {
    if (!force && memoryCache && cacheExpiresAt > Date.now()) {
      setConfig(memoryCache);
      setLoading(false);
      return memoryCache;
    }
    try {
      const response = await api.getPublicSiteConfig();
      const next = normalizeConfig(response?.data);
      memoryCache = next;
      cacheExpiresAt = Date.now() + CACHE_TTL_MS;
      setConfig(next);
      return next;
    } catch {
      const fallback = memoryCache || EMPTY_CONFIG;
      setConfig(fallback);
      return fallback;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshConfig();
  }, [refreshConfig]);

  const value = useMemo(
    () => ({ config, loading, refreshConfig }),
    [config, loading, refreshConfig]
  );

  return <SiteConfigContext.Provider value={value}>{children}</SiteConfigContext.Provider>;
}

export function useSiteConfig() {
  const context = useContext(SiteConfigContext);
  if (!context) throw new Error('useSiteConfig must be used within SiteConfigProvider');
  return context;
}
