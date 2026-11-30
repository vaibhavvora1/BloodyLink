import React from 'react';
import { Link } from 'react-router-dom';
import InfoLayout from '../../components/layout/InfoLayout';
import { NAVIGATION } from '../../config/navigation';

export default function AboutPage() {
  return (
    <InfoLayout
      title={`About ${NAVIGATION.brand.name}`}
      subtitle="Eliminating barriers and delays between voluntary blood donors and patients across India."
      canonical="/about"
      metaDescription="Learn about Bloodlink's mission, voluntary ethos, and transparent emergency blood linking network."
    >
      <div className="mb-4">
        <h2 className="h4 fw-bold text-dark mb-3">Our Mission</h2>
        <p className="text-muted">
          Every two seconds, someone in India requires blood. During emergencies, families often face desperate delays, scrambling on social media or traveling across hospitals while precious minutes slip away.
        </p>
        <p className="text-muted">
          Connecting voluntary blood donors with patients across India.
        </p>
      </div>

      <div className="row g-4 mb-4">
        {[
          { icon: 'bi-heart-fill', title: '100% Voluntary', desc: 'We strictly uphold voluntary, non-remunerated donation in accordance with Indian health guidelines.' },
          { icon: 'bi-geo-alt-fill', title: 'Hyper-Local Speed', desc: 'Direct matching connects patients with donors in the nearest radius to eliminate transit delays.' },
          { icon: 'bi-shield-check', title: 'Privacy Protected', desc: 'Donor identities and phone numbers are safeguarded with role-based masking until approved.' }
        ].map((item) => (
          <div key={item.title} className="col-12 col-md-4">
            <div className="p-3 border rounded-3 bg-light h-100">
              <div className="fs-3 text-danger mb-2"><i className={`bi ${item.icon}`} /></div>
              <h3 className="h6 fw-bold text-dark">{item.title}</h3>
              <p className="text-muted small mb-0">{item.desc}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="p-4 bg-danger-subtle rounded-3 text-center">
        <h3 className="h5 fw-bold text-danger mb-2">Join Our Mission</h3>
        <p className="small text-muted mb-3">Your single voluntary donation can save up to three lives.</p>
        <div className="d-flex justify-content-center gap-3">
          <Link to="/register" className="btn btn-sm btn-blood-primary">Become a Donor</Link>
          <Link to="/how-it-works" className="btn btn-sm btn-outline-danger">Learn How It Works</Link>
        </div>
      </div>
    </InfoLayout>
  );
}
