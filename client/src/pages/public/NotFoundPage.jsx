import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  useEffect(() => {
    document.title = '404 - Page Not Found | Bloodlink';
  }, []);

  return (
    <div className="container app-container py-5 text-center my-auto">
      <div className="premium-card p-5 mx-auto" style={{ maxWidth: '580px' }}>
        <div className="display-1 fw-bold text-danger mb-2">404</div>
        <div className="fs-2 text-danger mb-3" aria-hidden="true">
          <i className="bi bi-droplet-half" />
        </div>
        <h1 className="h3 fw-bold text-dark mb-2">Page Not Found</h1>
        <p className="text-muted mb-4 small">
          The page or emergency resource you are looking for might have been removed, had its URL changed, or is temporarily unavailable.
        </p>
        <div className="d-flex flex-wrap justify-content-center gap-2">
          <Link to="/" className="btn btn-blood-primary btn-sm px-4">
            <i className="bi bi-house-door-fill me-1" /> Return Home
          </Link>
          <Link to="/availability" className="btn btn-outline-danger btn-sm px-4">
            <i className="bi bi-search me-1" /> Check Stock
          </Link>
          <Link to="/contact" className="btn btn-outline-secondary btn-sm px-4">
            <i className="bi bi-telephone-fill me-1" /> Get Help
          </Link>
        </div>
      </div>
    </div>
  );
}
