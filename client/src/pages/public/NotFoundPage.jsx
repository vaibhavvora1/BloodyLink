import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import SEO from '../../components/common/SEO';
import BrandLogo from '../../components/BrandLogo';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export default function NotFoundPage() {
  const shouldReduce = useReducedMotion();

  return (
    <>
      <SEO
        title="404 - Page Not Found | BloodLink"
        description="The requested page could not be found on BloodLink."
        noindex
        nofollow
      />
      <section className="container app-container py-5 text-center my-auto" aria-labelledby="not-found-heading">
        <motion.div
          initial={shouldReduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={shouldReduce ? { duration: 0 } : { duration: 0.25 }}
          className="premium-card p-4 p-md-5 mx-auto"
          style={{ maxWidth: 600 }}
        >
          <div className="d-flex justify-content-center mb-3">
            <BrandLogo height={42} />
          </div>

          <div className="d-inline-flex align-items-center justify-content-center gap-2 mb-2" aria-hidden="true">
            <span className="display-1 fw-bold text-danger lh-1">4</span>
            <span
              className="d-inline-flex align-items-center justify-content-center rounded-circle bg-danger-subtle text-danger"
              style={{ width: 64, height: 64 }}
            >
              <i className="bi bi-droplet-half fs-1" />
            </span>
            <span className="display-1 fw-bold text-danger lh-1">4</span>
          </div>

          <h1 id="not-found-heading" className="h3 fw-bold text-dark mb-2">
            Looks like this page couldn&apos;t be found.
          </h1>
          <p className="text-muted mb-4 small">
            The page you requested may have been moved, renamed, or is no longer available. Let&apos;s get you back to a helpful place.
          </p>

          <div className="d-flex flex-wrap justify-content-center gap-2">
            <Link to="/" className="btn btn-blood-primary px-4">
              <i className="bi bi-house-door-fill me-1" aria-hidden="true" /> Return Home
            </Link>
            <Link to="/donors" className="btn btn-outline-danger px-4">
              <i className="bi bi-people-fill me-1" aria-hidden="true" /> Find Donors
            </Link>
            <Link to="/availability" className="btn btn-outline-secondary px-4">
              <i className="bi bi-droplet-fill me-1" aria-hidden="true" /> Check Stock
            </Link>
          </div>
        </motion.div>
      </section>
    </>
  );
}
