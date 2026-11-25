import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../services/api';

const CONSENT_KEY = 'bloodlink-cookie-consent';
const CONSENT_EVENT = 'bloodlink-consent-updated';

function analyticsAllowed() {
  try { return JSON.parse(localStorage.getItem(CONSENT_KEY) || '{}').analytics === true; }
  catch { return false; }
}

export default function PageViewTracker() {
  const location = useLocation();
  const [consent, setConsent] = useState(false);

  useEffect(() => {
    const update = () => setConsent(analyticsAllowed());
    update();
    window.addEventListener(CONSENT_EVENT, update);
    window.addEventListener('storage', update);
    return () => {
      window.removeEventListener(CONSENT_EVENT, update);
      window.removeEventListener('storage', update);
    };
  }, []);

  useEffect(() => {
    if (!consent) return;
    try {
      let visitorId = sessionStorage.getItem('bloodlink-analytics-visitor');
      if (!visitorId) {
        visitorId = crypto.randomUUID();
        sessionStorage.setItem('bloodlink-analytics-visitor', visitorId);
      }
      api.recordPageView(location.pathname, visitorId).catch(() => {});
    } catch {
      return;
    }
  }, [consent, location.pathname]);

  return null;
}
