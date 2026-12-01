import React from 'react';
import { useLocation } from 'react-router-dom';
import { WHATSAPP_CONFIG, WHATSAPP_HIDDEN_PREFIXES } from '../config/whatsapp';
import { useReducedMotion } from '../hooks/useReducedMotion';
import '../styles/floatingWhatsApp.css';

export default function FloatingWhatsApp() {
  const { pathname } = useLocation();
  const shouldReduce = useReducedMotion();

  if (!WHATSAPP_CONFIG.isConfigured) return null;

  const isHiddenRoute = WHATSAPP_HIDDEN_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
  if (isHiddenRoute) return null;

  return (
    <div className={`bl-whatsapp-wrapper ${shouldReduce ? 'reduced-motion' : ''}`}>
      <a
        href={WHATSAPP_CONFIG.url}
        target="_blank"
        rel="noopener noreferrer"
        className="bl-whatsapp-btn"
        aria-label={WHATSAPP_CONFIG.ariaLabel}
      >
        <i className="bi bi-whatsapp" aria-hidden="true" />
        <span className="bl-whatsapp-tooltip" aria-hidden="true">
          {WHATSAPP_CONFIG.tooltip}
        </span>
      </a>
    </div>
  );
}
