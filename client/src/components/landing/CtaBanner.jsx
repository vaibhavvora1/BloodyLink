import React from 'react';
import { useNavigate } from 'react-router-dom';
import MagnetButton from '../reactbits/MagnetButton';
import AnimatedContent from '../ui/AnimatedContent';

export default function CtaBanner() {
  const navigate = useNavigate();

  return (
    <section className="py-5">
      <div className="container app-container">
        <AnimatedContent>
          <div
            className="rounded-4 p-4 p-lg-5 text-white position-relative overflow-hidden shadow-lg"
            style={{ background: 'var(--gradient-primary)' }}
          >
            <div className="row align-items-center g-4 position-relative" style={{ zIndex: 1 }}>
              <div className="col-12 col-lg-7 text-center text-lg-start">
                <span className="badge bg-white text-danger fw-bold px-3 py-2 rounded-pill mb-3">
                  Be a Hero Today
                </span>
                <h2 className="display-6 fw-bold mb-3 text-white">
                  Ready to Save Someone's Life?
                </h2>
                <p className="text-white-50 mb-4 pe-lg-3">
                  It takes less than 15 minutes to donate blood, but the impact lasts a lifetime for a patient in critical care.
                </p>
                <div className="d-flex flex-wrap justify-content-center justify-content-lg-start gap-3">
                  <MagnetButton
                    onClick={() => navigate('/register')}
                    className="btn btn-light text-danger fw-bold px-4 py-2 rounded-pill btn-shine-sweep shadow-sm"
                  >
                    Join as a Donor
                  </MagnetButton>
                  <button
                    type="button"
                    onClick={() => navigate('/patient/request')}
                    className="btn btn-outline-light px-4 py-2 rounded-pill fw-semibold"
                  >
                    Create Emergency Request
                  </button>
                </div>
              </div>

              <div className="col-12 col-lg-5 text-center">
                <img
                  src="/Bloodlink_ Give Blood, Give Life.webp"
                  alt="Give Blood, Give Life"
                  width="1122"
                  height="1402"
                  loading="lazy"
                  decoding="async"
                  sizes="(max-width: 768px) 100vw, 480px"
                  className="img-fluid rounded-4 shadow border border-white-50"
                  style={{ maxWidth: '100%', height: 'auto', maxHeight: '240px', objectFit: 'cover', width: '100%' }}
                />
              </div>
            </div>
          </div>
        </AnimatedContent>
      </div>
    </section>
  );
}
