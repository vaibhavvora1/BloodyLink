import React from 'react';
import { Link } from 'react-router-dom';
import InfoLayout from '../../components/layout/InfoLayout';

const criteria = [
  { icon: 'bi-person-check-fill', title: 'Age & Weight', text: 'Between 18 and 65 years old, weighing at least 45 kg (50 kg recommended).' },
  { icon: 'bi-heart-pulse-fill', title: 'General Health', text: 'Feeling well on the day of donation with normal temperature, pulse, and blood pressure.' },
  { icon: 'bi-droplet-fill', title: 'Hemoglobin Level', text: 'Minimum hemoglobin level of 12.5 g/dL, screened prior to donation.' },
  { icon: 'bi-calendar-check-fill', title: 'Donation Interval', text: 'At least 90 days since the last whole blood donation for men and 120 days for women.' }
];

const deferrals = [
  'Active fever, cold, flu, or acute infection at the time of donation.',
  'Tattoo, body piercing, or acupuncture within the past 6 to 12 months.',
  'Major surgery or blood transfusion within the past 6 months.',
  'Pregnancy, recent childbirth (within 6 months), or active breastfeeding.',
  'Uncontrolled diabetes requiring insulin or severe cardiovascular conditions.'
];

export default function EligibilityPage() {
  return (
    <InfoLayout
      title="Donor Eligibility Guidelines"
      subtitle="Basic medical criteria to ensure safe voluntary blood donation for both donor and recipient."
      canonical="/eligibility"
      metaDescription="Check blood donation eligibility requirements, intervals, and temporary deferrals on Bloodlink."
    >
      <div className="row g-3 mb-4">
        {criteria.map((item) => (
          <div className="col-12 col-md-6" key={item.title}>
            <div className="p-3 border rounded-3 bg-light h-100">
              <div className="fs-4 text-danger mb-2">
                <i className={`bi ${item.icon}`} aria-hidden="true" />
              </div>
              <h2 className="h6 fw-bold text-dark">{item.title}</h2>
              <p className="text-muted small mb-0">{item.text}</p>
            </div>
          </div>
        ))}
      </div>

      <section className="mb-4">
        <h2 className="h5 fw-bold text-dark mb-2">Common Temporary Deferrals</h2>
        <ul className="text-muted small mb-0 d-flex flex-column gap-2">
          {deferrals.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      <div className="p-4 bg-danger-subtle rounded-3 text-center">
        <p className="small text-dark mb-3">
          Final eligibility is always confirmed by a licensed medical officer at the blood bank or hospital.
        </p>
        <Link to="/register?role=donor" className="btn btn-blood-primary">
          Become a Donor
        </Link>
      </div>
    </InfoLayout>
  );
}
