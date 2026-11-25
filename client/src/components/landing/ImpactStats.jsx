import React from 'react';
import CountUp from '../ui/CountUp';
import AnimatedContent from '../ui/AnimatedContent';

export default function ImpactStats() {
  const stats = [
    { label: 'Voluntary Donors Registered', value: 12450, suffix: '+', icon: 'bi-people-fill' },
    { label: 'Emergency Requests Fulfilled', value: 8920, suffix: '+', icon: 'bi-check2-circle' },
    { label: 'Lives Saved Across India', value: 26700, suffix: '+', icon: 'bi-heart-pulse-fill' }
  ];

  return (
    <section className="py-5 border-top border-bottom bg-white">
      <div className="container app-container">
        <AnimatedContent>
          <div className="row g-4 text-center">
            {stats.map((s, i) => (
              <div key={s.label} className="col-12 col-md-4">
                <div className="p-3">
                  <div className="fs-1 text-danger mb-2" aria-hidden="true">
                    <i className={`bi ${s.icon}`} />
                  </div>
                  <div className="display-6 fw-bold text-dark mb-1">
                    <CountUp to={s.value} suffix={s.suffix} duration={2000 + i * 200} />
                  </div>
                  <h3 className="h6 text-muted mb-0">{s.label}</h3>
                </div>
              </div>
            ))}
          </div>
        </AnimatedContent>
      </div>
    </section>
  );
}
