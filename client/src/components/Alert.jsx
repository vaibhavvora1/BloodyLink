import React, { useEffect } from 'react';
import '../styles/alert.css';

const ICON_MAP = {
  success: 'bi-check-circle-fill',
  error: 'bi-exclamation-triangle-fill',
  danger: 'bi-exclamation-triangle-fill',
  warning: 'bi-exclamation-circle-fill'
};

const BOOTSTRAP_VARIANT_MAP = {
  success: 'alert-success',
  error: 'alert-danger',
  danger: 'alert-danger',
  warning: 'alert-warning'
};

export default function Alert({
  type = 'error',
  message,
  onClose,
  autoDismiss,
  dismissible = true,
  children,
  className = ''
}) {
  const content = message || children;

  useEffect(() => {
    if (!autoDismiss || autoDismiss <= 0 || !onClose) return;
    const timer = setTimeout(() => {
      onClose();
    }, autoDismiss);

    return () => clearTimeout(timer);
  }, [autoDismiss, onClose, content]);

  if (!content) return null;

  const normalizedType = type === 'danger' ? 'error' : type;
  const bootstrapVariant = BOOTSTRAP_VARIANT_MAP[normalizedType] || 'alert-danger';
  const iconClass = ICON_MAP[normalizedType] || 'bi-info-circle-fill';
  const ariaLive = normalizedType === 'error' ? 'assertive' : 'polite';

  return (
    <div
      role="alert"
      aria-live={ariaLive}
      className={`alert ${bootstrapVariant} bl-alert bl-alert-${normalizedType} d-flex align-items-center justify-content-between ${className}`}
    >
      <div className="d-flex align-items-center gap-2 bl-alert-content">
        <i className={`bi ${iconClass} bl-alert-icon fs-5`} aria-hidden="true" />
        <div className="bl-alert-message">{content}</div>
      </div>
      {dismissible && onClose && (
        <button
          type="button"
          className="btn-close bl-alert-close"
          aria-label="Close alert"
          onClick={onClose}
        />
      )}
    </div>
  );
}
