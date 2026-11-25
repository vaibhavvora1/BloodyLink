import React from 'react';
import GlareCard from '../ui/GlareCard';
import AnimatedContent from '../ui/AnimatedContent';

const steps = [
  { num: '01', title: 'Register', desc: 'Sign up in 60 seconds with your blood group and verified city location.', icon: 'bi-person-plus-fill' },
  { num: '02', title: 'Match & Request', desc: 'Patients submit urgent requirements; our algorithm alerts nearby matching donors.', icon: 'bi-bell-fill' },
  { num: '03', title: 'Direct Handshake', desc: 'Contact details are shared upon mutual approval to coordinate hospital donation.', icon: 'bi-shield-check' },
  { num: '04', title: 'Save Lives', desc: 'Blood reaches the critical recipient rapidly, making a direct life-saving impact.', icon: 'bi-heart-pulse-fill' }
];

export default function HowItWorks() {
  return (
    <section className="py-5">
      <div className="container app-container py-lg-4">
        <AnimatedContent>
          <div className="text-center mb-5">
            <span className="text-danger fw-semibold small text-uppercase tracking-wide">Simple Process</span>
            <h2 className="fw-bold mb-2">How Bloodlink Works</h2>
            <p className="text-muted mx-auto" style={{ maxWidth: '540px' }}>
              Four streamlined steps connecting donors directly with those in urgent need.
            </p>
          </div>
        </AnimatedContent>

        <div className="row g-4 align-items-stretch mb-4">
          <div className="col-12 col-lg-5">
            <div className="premium-card h-100 p-4 d-flex flex-column justify-content-between overflow-hidden">
              <div>
                <span className="badge bg-danger text-white rounded-pill px-3 py-1 mb-3">Community Mission</span>
                <h3 className="h4 fw-bold mb-3">Give the Gift of Life</h3>
                <p className="text-muted small mb-4">
                  Every donation can save up to three lives. Our platform makes safe, voluntary donation hassle-free and direct.
                </p>
              </div>
              <img
                src="/BLOOD DONATION.webp"
                alt="Blood donation drive in progress"
                width="505"
                height="612"
                loading="lazy"
                decoding="async"
                className="img-fluid rounded-3 w-100 shadow-sm"
                style={{ maxWidth: '100%', height: 'auto', maxHeight: '240px', objectFit: 'cover' }}
              />
            </div>
          </div>

          <div className="col-12 col-lg-7">
            <div className="row g-3 h-100">
              {steps.map((st, i) => (
                <div key={st.num} className="col-12 col-sm-6">
                  <AnimatedContent delay={i * 100} className="h-100">
                    <GlareCard className="p-4 h-100 text-center">
                      <span className="badge rounded-pill bg-light text-danger fw-bold mb-3 border">
                        STEP {st.num}
                      </span>
                      <div className="fs-1 text-danger mb-3" aria-hidden="true">
                        <i className={`bi ${st.icon}`} />
                      </div>
                      <h4 className="h5 fw-bold mb-2">{st.title}</h4>
                      <p className="text-muted small mb-0">{st.desc}</p>
                    </GlareCard>
                  </AnimatedContent>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
