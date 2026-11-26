import React from 'react';
import { Link } from 'react-router-dom';
import { useSiteConfig } from '../context/SiteConfigContext';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { NAVIGATION } from '../config/navigation';
import BrandLogo from './BrandLogo';
import ShinyText from './reactbits/ShinyText';
import Magnet from './reactbits/Magnet';

const SOCIAL_ICON_MAP = {
  instagram: 'bi-instagram',
  facebook: 'bi-facebook',
  x: 'bi-twitter-x',
  linkedin: 'bi-linkedin',
  youtube: 'bi-youtube',
  whatsapp: 'bi-whatsapp',
  telegram: 'bi-telegram'
};

function isValidHttpsUrl(value) {
  if (typeof value !== 'string' || !value.startsWith('https://')) return false;
  try {
    return new URL(value).protocol === 'https:';
  } catch {
    return false;
  }
}

function FooterSection({ section }) {
  return (
    <div className="mb-3">
      <h2 className="footer-heading">{section.title}</h2>
      <ul className="footer-links">
        {section.links.map((item) => (
          <li key={item.path}>
            <Link to={item.path} className="footer-link">
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Footer() {
  const { config, loading } = useSiteConfig();
  const shouldReduce = useReducedMotion();
  const { ctaBand, sections } = NAVIGATION.footer;
  const [quickLinks, forDonors, forPatients, legal] = sections;

  const visibleSocials = (config.socialLinks || []).filter(
    (item) => item.isVisible && isValidHttpsUrl(item.url)
  );
  const hasContact = Boolean(config.contactEmail || config.contactPhone);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: shouldReduce ? 'auto' : 'smooth' });
  };

  return (
    <footer className="site-footer mt-auto">
      <section className="footer-cta-band" aria-label="Call to action">
        <div className="container app-container d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
          <div>
            <h2 className="h5 fw-bold text-white mb-1">{ctaBand.heading}</h2>
            <p className="small text-white-50 mb-0">{ctaBand.subtext}</p>
          </div>
          <div className="d-flex flex-wrap gap-2">
            <Link to={ctaBand.primary.path} className="btn btn-light fw-semibold footer-cta-btn">
              {ctaBand.primary.label}
            </Link>
            <Link to={ctaBand.secondary.path} className="btn btn-outline-light fw-semibold footer-cta-btn">
              {ctaBand.secondary.label}
            </Link>
          </div>
        </div>
      </section>

      <div className="container app-container py-5">
        <div className="row g-4">
          <div className="col-12 col-md-6 col-lg-3">
            <BrandLogo height={48} />
            <p className="mt-3 mb-3 fw-semibold">
              <ShinyText text={NAVIGATION.brand.tagline} speed={7} disabled={shouldReduce} />
            </p>
            <div className="footer-social-slot">
              {loading ? (
                <div className="footer-contact-skeleton d-flex gap-2" aria-label="Loading social links">
                  <span className="skeleton-circle" />
                  <span className="skeleton-circle" />
                  <span className="skeleton-circle" />
                </div>
              ) : (
                visibleSocials.length > 0 && (
                  <div className="d-flex flex-wrap gap-2">
                    {visibleSocials.map((social) => (
                      <Magnet key={`${social.platform}-${social.url}`} padding={20} magnetStrength={5}>
                        <a
                          href={social.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="footer-social-icon"
                          aria-label={`Visit Bloodlink on ${social.platform}`}
                        >
                          <i className={`bi ${SOCIAL_ICON_MAP[social.platform] || 'bi-link-45deg'}`} aria-hidden="true" />
                        </a>
                      </Magnet>
                    ))}
                  </div>
                )
              )}
            </div>
          </div>

          <div className="col-12 col-md-6 col-lg-3">
            <nav aria-label={quickLinks.title}>
              <FooterSection section={quickLinks} />
            </nav>
          </div>

          <div className="col-12 col-md-6 col-lg-3">
            <nav aria-label="For Donors and Patients">
              <FooterSection section={forDonors} />
              <FooterSection section={forPatients} />
            </nav>
          </div>

          <div className="col-12 col-md-6 col-lg-3">
            <nav aria-label={legal.title}>
              <FooterSection section={legal} />
            </nav>
            <div className="footer-contact-slot mt-3">
              {loading ? (
                <div className="footer-contact-skeleton d-flex flex-column gap-2" aria-label="Loading contact details">
                  <span className="skeleton-line" />
                  <span className="skeleton-line short" />
                </div>
              ) : (
                hasContact && (
                  <div>
                    <h2 className="footer-heading">Contact</h2>
                    <ul className="footer-links">
                      {config.contactEmail && (
                        <li>
                          <a href={`mailto:${config.contactEmail}`} className="footer-link">
                            <i className="bi bi-envelope me-2" aria-hidden="true" />
                            {config.contactEmail}
                          </a>
                        </li>
                      )}
                      {config.contactPhone && (
                        <li>
                          <a href={`tel:${config.contactPhone}`} className="footer-link">
                            <i className="bi bi-telephone me-2" aria-hidden="true" />
                            {config.contactPhone}
                          </a>
                        </li>
                      )}
                    </ul>
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="footer-bottom-bar">
        <div className="container app-container d-flex flex-wrap align-items-center justify-content-between gap-2">
          <small className="text-muted">
            &copy; {new Date().getFullYear()} {NAVIGATION.brand.name}. All rights reserved.
          </small>
          <button
            type="button"
            onClick={scrollToTop}
            className="btn btn-sm btn-outline-secondary footer-top-btn"
            aria-label="Back to top"
          >
            <i className="bi bi-arrow-up me-1" aria-hidden="true" />
            Back to top
          </button>
        </div>
      </div>
    </footer>
  );
}
