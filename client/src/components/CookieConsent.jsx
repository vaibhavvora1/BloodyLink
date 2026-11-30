import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const COOKIE_STORAGE_KEY = 'bloodlink-cookie-consent';
const CONSENT_EVENT = 'bloodlink-consent-updated';

export default function CookieConsent() {
  const [visible, setVisible] = useState(false);
  const [showManage, setShowManage] = useState(false);
  const [preferences, setPreferences] = useState({
    essential: true,
    analytics: false
  });

  useEffect(() => {
    try {
      const consent = localStorage.getItem(COOKIE_STORAGE_KEY);
      if (!consent) {
        setVisible(true);
      } else {
        const parsed = JSON.parse(consent);
        if (parsed.analytics) {
          // Analytics consent granted - load analytics here if configured
        }
      }
    } catch (_e) {
      setVisible(true);
    }
  }, []);

  const saveConsent = (analyticsConsent) => {
    try {
      localStorage.setItem(
        COOKIE_STORAGE_KEY,
        JSON.stringify({
          essential: true,
          analytics: analyticsConsent,
          timestamp: new Date().toISOString()
        })
      );
    } catch (_e) {
      // safe fallback
    }
    window.dispatchEvent(new Event(CONSENT_EVENT));
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      className="position-fixed bottom-0 start-0 end-0 p-3"
      style={{ zIndex: 1080 }}
      role="region"
      aria-label="Cookie preferences"
    >
      <div className="container app-container">
        <div className="premium-card p-4 shadow-lg border border-danger-subtle bg-white">
          <div className="row align-items-center g-3">
            <div className="col-12 col-lg-8">
              <div className="d-flex align-items-center gap-2 mb-1">
                <i className="bi bi-shield-check text-danger fs-5" aria-hidden="true" />
                <h2 className="h6 fw-bold mb-0 text-dark">Cookie &amp; Privacy Choices</h2>
              </div>
              <p className="small text-muted mb-0">
                We use essential session tokens to verify donor requests and preserve your theme choice.                 Optional, privacy-friendly page analytics run only with your consent. We store a daily-rotating hashed visitor ID, page path, date, device category, and referring site for up to 90 days. Review our{' '}
                <Link to="/cookie-policy" className="text-danger">Cookie Policy</Link> and{' '}
                <Link to="/privacy-policy" className="text-danger">Privacy Policy</Link>.
              </p>

              {showManage && (
                <div className="mt-3 p-3 bg-light rounded-3 small">
                  <div className="form-check mb-2">
                    <input className="form-check-input" type="checkbox" checked disabled id="cookieEssential" />
                    <label className="form-check-label fw-bold" htmlFor="cookieEssential">
                      Strictly Essential Cookies (Always Active)
                    </label>
                    <div className="text-muted small">Required for authentication, security tokens, and emergency matching.</div>
                  </div>
                  <div className="form-check">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id="cookieAnalytics"
                      checked={preferences.analytics}
                      onChange={(e) => setPreferences({ ...preferences, analytics: e.target.checked })}
                    />
                    <label className="form-check-label fw-bold" htmlFor="cookieAnalytics">
                      Performance &amp; Matching Analytics
                    </label>
                    <div className="text-muted small">Aggregate page-view counts; no fingerprinting or tracking before consent. Data expires after 90 days.</div>
                  </div>
                </div>
              )}
            </div>

            <div className="col-12 col-lg-4 d-flex flex-wrap justify-content-lg-end gap-2">
              {showManage ? (
                <button
                  type="button"
                  className="btn btn-sm btn-blood-primary"
                  onClick={() => saveConsent(preferences.analytics)}
                >
                  Save Choices
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-secondary"
                    onClick={() => setShowManage(true)}
                  >
                    Manage
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-danger"
                    onClick={() => saveConsent(false)}
                  >
                    Reject Non-Essential
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-blood-primary"
                    onClick={() => saveConsent(true)}
                  >
                    Accept All
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
