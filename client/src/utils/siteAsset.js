const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export function resolveSiteAsset(value) {
  if (!value || !value.startsWith('/api/')) return value;
  return new URL(value, apiBase).toString();
}
