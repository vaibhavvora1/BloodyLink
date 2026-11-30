import React from 'react';
import { Link } from 'react-router-dom';
import InfoLayout from '../../components/layout/InfoLayout';
import CompatibilityChart from '../../components/landing/CompatibilityChart';

const toc = [
  { id: 'donors', title: '1. For Voluntary Donors' },
  { id: 'patients', title: '2. For Patients & Families' },
  { id: 'eligibility', title: '3. Donor Eligibility Criteria' },
  { id: 'compatibility', title: '4. Blood Group Matching' }
];

export default function HowItWorksPage() {
  return (
    <InfoLayout
      title="How Bloodlink Works"
      subtitle="A seamless 4-step coordination model connecting verified donors with urgent patient requests across India."
      toc={toc}
      canonical="/how-it-works"
      metaDescription="Learn how voluntary blood donors and patients connect directly and safely on Bloodlink."
    >
      <section id="donors" className="mb-5">
        <h2 className="h4 fw-bold text-dark mb-3">1. Four Steps for Voluntary Donors</h2>
        <div className="row g-3">
          {[
            { step: '01', title: 'Sign Up Profile', desc: 'Register with your blood group, city, and secure contact details in under 60 seconds.', icon: 'bi-person-check-fill' },
            { step: '02', title: 'Publish or Receive Alerts', desc: 'Post your donation availability or receive instant alerts when a nearby hospital requests your blood group.', icon: 'bi-bell-fill' },
            { step: '03', title: 'Mutual Verification', desc: 'Hospital coordinators verify patient requirements and confirm appointment details with you.', icon: 'bi-shield-check' },
            { step: '04', title: 'Donate & Save Lives', desc: 'Visit the medical center to donate safely. Your single donation can save up to 3 lives.', icon: 'bi-heart-pulse-fill' }
          ].map((d) => (
            <div key={d.step} className="col-12 col-md-6">
              <div className="p-3 border rounded-3 h-100 bg-light">
                <div className="d-flex align-items-center gap-2 mb-2">
                  <span className="badge bg-danger rounded-pill">STEP {d.step}</span>
                  <strong className="text-dark">{d.title}</strong>
                </div>
                <p className="text-muted small mb-0">{d.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="patients" className="mb-5">
        <h2 className="h4 fw-bold text-dark mb-3">2. Four Steps for Patients & Families</h2>
        <div className="row g-3">
          {[
            { step: '01', title: 'Submit Emergency Request', desc: 'Specify patient details, required blood group, units, hospital name, and urgency level.', icon: 'bi-hospital-fill' },
            { step: '02', title: 'Hyper-Local Search', desc: 'Bloodlink instantly alerts voluntary donors residing within the hospital perimeter.', icon: 'bi-geo-alt-fill' },
            { step: '03', title: 'Donor Handshake', desc: 'Review matching donors and send request invitations with zero intermediary fees.', icon: 'bi-arrow-left-right' },
            { step: '04', title: 'Hospital Coordination', desc: 'Administrative staff validate match and coordinate donation delivery directly.', icon: 'bi-check2-circle' }
          ].map((p) => (
            <div key={p.step} className="col-12 col-md-6">
              <div className="p-3 border rounded-3 h-100 bg-light">
                <div className="d-flex align-items-center gap-2 mb-2">
                  <span className="badge bg-secondary rounded-pill">STEP {p.step}</span>
                  <strong className="text-dark">{p.title}</strong>
                </div>
                <p className="text-muted small mb-0">{p.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="eligibility" className="mb-5">
        <h2 className="h4 fw-bold text-dark mb-3">3. Donor Eligibility Criteria</h2>
        <div className="p-4 bg-light rounded-3 border">
          <ul className="mb-3 small text-muted d-flex flex-column gap-2">
            <li><strong>Age:</strong> Between 18 and 65 years old.</li>
            <li><strong>Weight:</strong> At least 45 kg (whole blood donation).</li>
            <li><strong>Pulse &amp; Blood Pressure:</strong> Normal clinical range at donation time.</li>
            <li><strong>Donation Interval:</strong> At least 90 days for males and 120 days for females between whole blood donations.</li>
            <li><strong>Hemoglobin:</strong> Minimum 12.5 g/dL.</li>
          </ul>
          <div className="alert alert-warning py-2 px-3 small mb-0">
            <i className="bi bi-exclamation-triangle-fill me-1" />
            Temporary deferrals apply if you have recently had surgery, tattoos, dental extraction, or taken specific medications.
          </div>
        </div>
      </section>

      <section id="compatibility">
        <h2 className="h4 fw-bold text-dark mb-3">4. Blood Group Compatibility</h2>
        <CompatibilityChart />
      </section>
    </InfoLayout>
  );
}
