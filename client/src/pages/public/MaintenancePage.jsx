import React from 'react';
import { motion } from 'framer-motion';
import SEO from '../../components/common/SEO';
import BrandLogo from '../../components/BrandLogo';
import { MAINTENANCE_CONFIG } from '../../config/maintenance';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export default function MaintenancePage() {
  const shouldReduce = useReducedMotion();

  return (
    <>
      <SEO
        title="Scheduled Maintenance | BloodLink"
        description="BloodLink is temporarily unavailable for scheduled maintenance."
        noindex
        nofollow
      />
      <section className="container app-container py-5 my-auto" aria-labelledby="maintenance-heading">
        <motion.div
          initial={shouldReduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={shouldReduce ? { duration: 0 } : { duration: 0.25 }}
          className="premium-card p-4 p-md-5 mx-auto text-center"
          style={{ maxWidth: 620 }}
        >
          <div className="d-flex justify-content-center mb-3">
            <BrandLogo height={48} />
          </div>

          <div
            className="mx-auto mb-3 d-grid place-items-center rounded-circle bg-danger-subtle text-danger"
            style={{ width: 72, height: 72 }}
            aria-hidden="true"
          >
            <i className="bi bi-wrench-adjustable-circle fs-1" />
          </div>

          <h1 id="maintenance-heading" className="h2 fw-bold text-dark mb-2">
            {MAINTENANCE_CONFIG.heading}
          </h1>
          <p className="text-muted mb-4">
            {MAINTENANCE_CONFIG.description}
          </p>

          {MAINTENANCE_CONFIG.estimatedRestoration && (
            <div className="alert alert-light border small d-inline-flex align-items-center gap-2 mb-4">
              <i className="bi bi-clock text-danger" aria-hidden="true" />
              <span>
                Estimated restoration: <strong>{MAINTENANCE_CONFIG.estimatedRestoration}</strong>
              </span>
            </div>
          )}

          <div className="p-3 bg-light rounded-3 border small text-muted">
            <p className="mb-1 fw-semibold text-dark">
              <i className="bi bi-heart-pulse text-danger me-1" aria-hidden="true" />
              Need urgent medical help?
            </p>
            <p className="mb-0">
              In a life-threatening emergency, please contact <strong>112</strong> or your nearest hospital emergency department immediately.
            </p>
          </div>
        </motion.div>
      </section>
    </>
  );
}
