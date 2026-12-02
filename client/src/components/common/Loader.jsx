import React from 'react';
import '../../styles/loader.css';

export default function Loader({ variant = 'section', label = 'Loading...' }) {
  if (variant === 'button') {
    return (
      <span className="bl-loader-btn-wrap" role="status">
        <span className="bl-loader-btn-ring" aria-hidden="true" />
        <span className="visually-hidden">{label}</span>
      </span>
    );
  }

  const wrapperClass = variant === 'page' ? 'bl-loader-page' : 'bl-loader-section';

  return (
    <div className={wrapperClass} role="status" aria-live="polite">
      <div className="bl-loader-emblem" aria-hidden="true">
        <img src="/logo.svg" alt="" className="bl-loader-logo" />
      </div>
      <span className="bl-loader-label">{label}</span>
      <span className="visually-hidden">Loading</span>
    </div>
  );
}
