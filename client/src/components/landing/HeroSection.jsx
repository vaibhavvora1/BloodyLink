import React, { lazy, Suspense, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import ShinyText from '../ui/ShinyText';
import RotatingText from '../ui/RotatingText';
import StaticBloodDrop from '../StaticBloodDrop';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import '../../styles/heroAnimation.css';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

const BloodDrop3D = lazy(() => import('../BloodDrop3D'));

export default function HeroSection() {
  const containerRef = useRef(null);
  const wrapperRef = useRef(null);
  const shouldReduce = useReducedMotion();

  useEffect(() => {
    if (shouldReduce || !containerRef.current || !wrapperRef.current) return;

    const mm = gsap.matchMedia();

    mm.add('(min-width: 768px)', () => {
      // Desktop: Scale and translate smoothly to the right of the sub-hero section
      gsap.fromTo(
        wrapperRef.current,
        { scale: 1, y: 0, opacity: 1 },
        {
          scale: 1.15,
          y: 460,
          opacity: 1,
          ease: 'power1.out',
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 1.2,
            onLeave: () => {
              // Gracefully fade out before crossing further sections
              gsap.to(wrapperRef.current, { opacity: 0, duration: 0.3 });
            },
            onEnterBack: () => {
              gsap.to(wrapperRef.current, { opacity: 1, duration: 0.3 });
            }
          }
        }
      );
    });

    mm.add('(max-width: 767px)', () => {
      // Mobile: subtle movement, avoid covering text
      gsap.fromTo(
        wrapperRef.current,
        { scale: 1, y: 0, opacity: 1 },
        {
          scale: 0.95,
          y: 30,
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.8
          }
        }
      );
    });

    return () => mm.revert();
  }, [shouldReduce]);

  return (
    <div ref={containerRef} className="hero-scroll-container">
      <section className="py-5 hero-bg-section">
        <div className="container app-container py-lg-4">
          <div className="row align-items-center g-5">
            <div className="col-12 col-lg-7 text-center text-lg-start sub-hero-content">
              <span className="badge bg-danger-subtle text-danger fw-semibold px-3 py-2 rounded-pill mb-3">
                <i className="bi bi-heart-pulse-fill me-1" /> Rapid Emergency Blood Network
              </span>
              <h1 className="display-4 fw-bold mb-2 lh-sm">
                <ShinyText text="Every Drop Can Save a Precious Life" />
              </h1>
              <div className="mb-3 fs-5">
                <RotatingText texts={['Donate Blood', 'Save Lives', 'Be a Hero']} />
              </div>
              <p className="lead text-muted mb-4 pe-lg-4">
                Directly connecting verified voluntary donors with patients across India. Fast, transparent, and completely free of intermediaries.
              </p>
              <div className="d-flex flex-wrap justify-content-center justify-content-lg-start gap-3">
                <Link to="/register" className="btn btn-blood-primary btn-shine-sweep px-4 py-2">
                  <i className="bi bi-droplet-fill me-1" /> Donate Blood
                </Link>
                <Link to="/patient/request" className="btn btn-blood-secondary px-4 py-2">
                  <i className="bi bi-telephone-plus-fill me-1" /> Request Blood
                </Link>
              </div>
            </div>

            <div className="col-12 col-lg-5 d-flex justify-content-center">
              <div ref={wrapperRef} className="hero-3d-wrapper">
                {shouldReduce ? (
                  <StaticBloodDrop size={280} />
                ) : (
                  <Suspense fallback={<StaticBloodDrop size={280} />}>
                    <BloodDrop3D height="380px" />
                  </Suspense>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="sub-hero-section py-5">
        <div className="container app-container py-lg-4">
          <div className="row align-items-center g-5">
            <div className="col-12 col-lg-7 text-center text-lg-start sub-hero-content">
              <span className="text-danger fw-semibold small text-uppercase tracking-wide">
                Direct Emergency Handshake
              </span>
              <h2 className="display-6 fw-bold mb-3 mt-1 text-dark">
                Why Real-Time Blood Linking Matters
              </h2>
              <p className="text-muted mb-4 pe-lg-4">
                During medical crises, delays of just a few minutes impact outcomes. Bloodlink matches donors within local hospital perimeters instantly with verified records and zero delays.
              </p>
              <div className="row g-3 mb-4">
                <div className="col-6 col-sm-4">
                  <div className="p-3 bg-white rounded-3 border shadow-sm">
                    <div className="fw-bold fs-4 text-danger">&lt; 15m</div>
                    <small className="text-muted">Avg. Match Speed</small>
                  </div>
                </div>
                <div className="col-6 col-sm-4">
                  <div className="p-3 bg-white rounded-3 border shadow-sm">
                    <div className="fw-bold fs-4 text-dark">100%</div>
                    <small className="text-muted">Voluntary Network</small>
                  </div>
                </div>
                <div className="col-12 col-sm-4">
                  <div className="p-3 bg-white rounded-3 border shadow-sm">
                    <div className="fw-bold fs-4 text-warning">0 Fees</div>
                    <small className="text-muted">No Middlemen</small>
                  </div>
                </div>
              </div>
              <Link to="/availability" className="btn btn-sm btn-outline-danger">
                Browse Live Reserves <i className="bi bi-arrow-right ms-1" />
              </Link>
            </div>
            <div className="col-12 col-lg-5 d-none d-lg-block" style={{ height: '380px' }} aria-hidden="true" />
          </div>
        </div>
      </section>
    </div>
  );
}
