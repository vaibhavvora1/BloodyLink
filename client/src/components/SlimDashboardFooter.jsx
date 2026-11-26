import React from 'react';
import { Link } from 'react-router-dom';
import { useSiteConfig } from '../context/SiteConfigContext';
import { NAVIGATION } from '../config/navigation';

export default function SlimDashboardFooter() {
  const { config } = useSiteConfig();
  return (
    <footer className="slim-dashboard-footer mt-auto">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
        <div>
          <span>&copy; {new Date().getFullYear()} {NAVIGATION.brand.name}. All rights reserved.</span>
        </div>
        <div className="d-flex align-items-center gap-3">
          <Link to="/contact" className="text-muted text-decoration-none">
            <i className="bi bi-question-circle me-1" /> Help Desk
          </Link>
          {config.contactPhone && (
            <a href={`tel:${config.contactPhone}`} className="text-danger text-decoration-none fw-semibold">
              <i className="bi bi-telephone-fill me-1" /> {config.contactPhone}
            </a>
          )}
        </div>
      </div>
    </footer>
  );
}
