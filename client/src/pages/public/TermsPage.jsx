/* DRAFT TEMPLATE: Review with qualified legal counsel before production publication. */
import React from 'react';
import { Link } from 'react-router-dom';
import InfoLayout from '../../components/layout/InfoLayout';
import { NAVIGATION } from '../../config/navigation';
import { useSiteConfig } from '../../context/SiteConfigContext';

const sections = [
  {
    id: 'introduction',
    title: '1. Introduction',
    body: `${NAVIGATION.brand.name} is a digital coordination platform designed to help connect voluntary blood donors, patients, and hospital coordinators.`
  },
  {
    id: 'acceptance',
    title: '2. Acceptance of Terms',
    body: `By accessing or using ${NAVIGATION.brand.name}, you agree to follow these Terms and Conditions. If you do not agree, please discontinue use of the platform.`
  },
  {
    id: 'eligibility',
    title: '3. Eligibility Requirements',
    body: 'Users must be at least 18 years of age and legally capable of entering into binding agreements. Blood donors must also satisfy medical screening performed by qualified healthcare staff at the time of donation.'
  },
  {
    id: 'registration',
    title: '4. Account Registration & Responsibilities',
    body: 'You agree to provide accurate registration details, keep your password confidential, and notify administrators promptly if you suspect unauthorized account access.'
  },
  {
    id: 'donor-recipient',
    title: '5. Blood Donor & Recipient Responsibilities',
    body: 'Donors are responsible for keeping availability and contact details accurate and participating strictly on a voluntary basis. Recipients and families are responsible for verifying clinical compatibility and hospital procedures directly with licensed medical staff.'
  },
  {
    id: 'usage-guidelines',
    title: '6. Platform Usage Guidelines',
    body: 'Use the platform only for lawful, good-faith blood donation coordination, availability lookup, and authorized administrative management.'
  },
  {
    id: 'prohibited',
    title: '7. Acceptable & Prohibited Activities',
    body: 'Commercial buying, selling, bartering, or financial compensation for blood or blood components is strictly prohibited. Submitting false requests, scraping user data, harassing users, or attempting to bypass security controls is forbidden.'
  },
  {
    id: 'ugc',
    title: '8. User-Generated Content',
    body: 'Information you submit (such as profile fields, blood requests, and notes) must be truthful, non-defamatory, and free of unlawful or harmful material.'
  },
  {
    id: 'medical-disclaimer',
    title: '9. Medical Disclaimer',
    body: `${NAVIGATION.brand.name} is not a healthcare provider, blood bank, hospital, clinical laboratory, or legally certified medical organization. Always seek qualified medical care and call local emergency services (such as 112) during life-threatening emergencies.`
  },
  {
    id: 'limitations',
    title: '10. BloodLink Platform Limitations',
    body: `${NAVIGATION.brand.name} facilitates digital discovery and coordination only. It does not collect, test, store, or transport blood and cannot guarantee donor availability, response times, or blood supply.`
  },
  {
    id: 'privacy',
    title: '11. Privacy & Personal Data',
    body: 'Personal data handling is governed by our Privacy Policy. Donor contact details remain masked until an authorized match workflow occurs.'
  },
  {
    id: 'availability',
    title: '12. Platform Availability',
    body: 'We aim to keep the platform reliable, but uninterrupted availability is not guaranteed. Features may be paused temporarily for maintenance or security updates.'
  },
  {
    id: 'liability',
    title: '13. Limitation of Liability',
    body: `To the fullest extent permitted by applicable law, ${NAVIGATION.brand.name} and its operators are not liable for indirect, incidental, or consequential damages arising from platform downtime, donor non-attendance, or clinical outcomes.`
  },
  {
    id: 'third-party',
    title: '14. Third-Party Services',
    body: 'External links or infrastructure services (such as hosting or email delivery) are subject to their own terms and privacy practices.'
  },
  {
    id: 'termination',
    title: '15. Suspension & Termination',
    body: 'Accounts that violate these terms, submit fraudulent requests, or engage in prohibited conduct may be suspended or terminated by administrators.'
  },
  {
    id: 'changes',
    title: '16. Changes to Terms',
    body: 'These draft terms may be updated as the platform evolves. Continued use after updates indicates acceptance of the revised terms.'
  }
];

const toc = [
  ...sections.map(({ id, title }) => ({ id, title })),
  { id: 'contact', title: '17. Contact Information' }
];

export default function TermsPage() {
  const { config } = useSiteConfig();

  return (
    <InfoLayout
      title="Terms and Conditions"
      subtitle="Guidelines and responsibilities governing voluntary use of the BloodLink platform."
      toc={toc}
      canonical="/terms-and-conditions"
      metaDescription="Draft Terms and Conditions for BloodLink covering eligibility, voluntary blood donation rules, medical disclaimer, and platform limitations."
    >
      <div className="alert alert-warning py-2 px-3 small mb-4" role="note">
        <i className="bi bi-info-circle-fill me-2" aria-hidden="true" />
        <strong>Draft Notice:</strong> These Terms and Conditions are a draft template and require review by qualified legal counsel prior to formal publication.
      </div>

      {sections.map((section) => (
        <section id={section.id} className="mb-4" key={section.id}>
          <h2 className="h5 fw-bold text-dark">{section.title}</h2>
          <p className="text-muted small mb-0">{section.body}</p>
        </section>
      ))}

      <section id="contact">
        <h2 className="h5 fw-bold text-dark">17. Contact Information</h2>
        <p className="text-muted small mb-2">
          Questions about these Terms and Conditions can be submitted through our{' '}
          <Link to="/contact" className="text-danger fw-semibold text-decoration-none">Contact page</Link>
          {config.contactEmail ? (
            <>
              {' '}or by emailing{' '}
              <a href={`mailto:${config.contactEmail}`} className="text-danger text-decoration-none">
                {config.contactEmail}
              </a>
            </>
          ) : null}
          .
        </p>
        <p className="text-muted small mb-0">
          Please also review our <Link to="/privacy-policy" className="text-danger">Privacy Policy</Link> and{' '}
          <Link to="/medical-disclaimer" className="text-danger">Medical Disclaimer</Link>.
        </p>
      </section>
    </InfoLayout>
  );
}
