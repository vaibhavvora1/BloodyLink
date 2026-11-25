import React from 'react';
import SpotlightCard from '../reactbits/SpotlightCard';
import AnimatedContent from '../ui/AnimatedContent';

const features = [
  { icon: 'bi-geo-alt-fill', title: 'Hyper-Local Discovery', desc: 'Instant city and hospital-radius matching ensures donors are physically nearby when hours count.' },
  { icon: 'bi-shield-lock-fill', title: 'Privacy Guaranteed', desc: 'Your phone number and email remain strictly masked until an emergency request is mutually approved.' },
  { icon: 'bi-patch-check-fill', title: '100% Free & Transparent', desc: 'Bloodlink is a community-first platform without middleman fees, referral commissions, or barriers.' },
  { icon: 'bi-bell-ring-fill', title: 'Real-Time Alert Dispatch', desc: 'Direct hospital coordination signals urgent requirements instantly across emergency cohorts.' }
];

export default function WhyBloodlink() {
  return (
    <section className="py-5">
      <div className="container app-container py-lg-4">
        <AnimatedContent>
          <div className="text-center mb-5">
            <span className="text-danger fw-semibold small text-uppercase tracking-wide">Our Mission</span>
            <h2 className="fw-bold mb-2">Why Bloodlink Matters</h2>
            <p className="text-muted mx-auto" style={{ maxWidth: '540px' }}>
              Built to eliminate frantic social media searches during critical medical emergencies.
            </p>
          </div>
        </AnimatedContent>

        <div className="row g-4 mb-5">
          {features.map((f, idx) => (
            <div key={idx} className="col-12 col-md-6">
              <AnimatedContent delay={idx * 80} className="h-100">
                <SpotlightCard className="p-4 h-100">
                  <div className="d-flex align-items-start gap-3">
                    <div
                      className="d-flex align-items-center justify-content-center rounded-3 p-3 text-danger fs-3"
                      style={{ backgroundColor: 'var(--color-primary-light)', minWidth: '56px', minHeight: '56px' }}
                      aria-hidden="true"
                    >
                      <i className={`bi ${f.icon}`} />
                    </div>
                    <div>
                      <h3 className="h5 fw-bold mb-2">{f.title}</h3>
                      <p className="text-muted small mb-0">{f.desc}</p>
                    </div>
                  </div>
                </SpotlightCard>
              </AnimatedContent>
            </div>
          ))}
        </div>

        <AnimatedContent delay={200}>
          <div className="premium-card p-4 overflow-hidden border">
            <div className="row align-items-center g-4">
              <div className="col-12 col-lg-6">
                <span className="badge bg-danger-subtle text-danger fw-semibold px-3 py-1 rounded-pill mb-2">
                  Share Life, Give Blood
                </span>
                <h3 className="h4 fw-bold mb-3">A Unified Network Across India</h3>
                <p className="text-muted mb-0">
                  From major metropolitan medical centers to regional clinics, Bloodlink connects voluntary donors directly to individuals fighting for their lives.
                </p>
              </div>
              <div className="col-12 col-lg-6 text-center">
                <img
                  src="/Bloodlink Triptych_ Share Life, Give Blood.webp"
                  alt="Bloodlink Triptych - Share Life, Give Blood"
                  width="1536"
                  height="1024"
                  loading="lazy"
                  decoding="async"
                  sizes="(max-width: 768px) 100vw, 960px"
                  className="img-fluid rounded-3 w-100 shadow-sm"
                  style={{ maxWidth: '100%', height: 'auto', maxHeight: '240px', objectFit: 'cover' }}
                />
              </div>
            </div>
          </div>
        </AnimatedContent>
      </div>
    </section>
  );
}
