/* DRAFT TEMPLATE: This document must be reviewed by a qualified Indian legal counsel before deployment under the Digital Personal Data Protection Act, 2023 (DPDP Act). */
import React from 'react';
import InfoLayout from '../../components/layout/InfoLayout';
import siteConfig from '../../config/siteConfig';
import { useSiteSettings } from '../../context/SiteSettingsContext';

const toc = [
  { id: 'collection', title: '1. Information We Collect' },
  { id: 'purpose', title: '2. Purpose of Processing' },
  { id: 'storage', title: '3. Storage & Retention' },
  { id: 'sharing', title: '4. Information Sharing' },
  { id: 'rights', title: '5. Principal Rights (DPDP 2023)' },
  { id: 'security', title: '6. Security Safeguards' },
  { id: 'children', title: '7. Minors Policy' },
  { id: 'grievance', title: '8. Grievance Officer & Contact' }
];

export default function PrivacyPolicyPage() {
  const { settings } = useSiteSettings();
  return (
    <InfoLayout
      title="Privacy Policy"
      subtitle="Compliant with India's Digital Personal Data Protection Act, 2023 (DPDP Act)."
      toc={toc}
      metaDescription="Bloodlink Privacy Policy outlining user data collection, purpose, storage, security, and statutory rights under DPDP 2023."
    >
      <div className="alert alert-info py-2 px-3 small mb-4">
        <i className="bi bi-shield-lock-fill me-1" />
        <strong>Notice:</strong> {settings.branding.siteName} is committed to safeguarding personal digital data with strict role-based masking.
      </div>

      <section id="collection" className="mb-4">
        <h2 className="h5 fw-bold text-dark">1. Information We Collect</h2>
        <p className="text-muted small">
          We collect personal data that you voluntarily provide when creating an account:
        </p>
        <ul className="text-muted small">
          <li><strong>Identity Data:</strong> Full name, account role, age or date of birth, and gender where provided.</li>
          <li><strong>Contact Details:</strong> Email address, phone number, city, address, hospital, and emergency contact details where provided.</li>
          <li><strong>Health &amp; Biological Data:</strong> Blood group, last donation date, donor availability, weight, and medical or eligibility notes where provided.</li>
          <li><strong>Credentials:</strong> Passwords are stored as bcrypt hashes; raw passwords are not stored or included in exports.</li>
          <li><strong>Security logs:</strong> Account identifier, role, security event, IP address, user-agent and timestamp for successful/failed login, logout, registration, password changes, profile changes, blood requests, donations and administrator actions. Activity logs expire after 180 days.</li>
          <li><strong>Optional page analytics:</strong> Only after consent, page path, date, device category, referring-site hostname and a daily-rotating HMAC-hashed random visitor identifier. No fingerprinting; page-view records expire after 90 days (configurable by the operator).</li>
        </ul>
      </section>

      <section id="purpose" className="mb-4">
        <h2 className="h5 fw-bold text-dark">2. Purpose of Processing</h2>
        <p className="text-muted small">
          Data is processed solely for lawful purposes:
        </p>
        <ul className="text-muted small">
          <li>Matching urgent patient requests with compatible voluntary donors within radius.</li>
          <li>Administering hospital appointments and donation drive alerts.</li>
          <li>Preventing commercial exploitation, fraud, or misuse of blood donation registries.</li>
        </ul>
      </section>

      <section id="storage" className="mb-4">
        <h2 className="h5 fw-bold text-dark">3. Storage &amp; Retention</h2>
        <p className="text-muted small">
          All personal data is encrypted in transit and at rest within secure cloud databases. Account information is retained while an account is active or as required by applicable law. Security activity events are retained for 180 days. Optional, consent-based aggregate page-view data is retained for 90 days by default and can be configured from 1 to 365 days. You may request a data export, correction, or deletion at any time; security records may be retained for their stated period to prevent abuse.
        </p>
      </section>

      <section id="sharing" className="mb-4">
        <h2 className="h5 fw-bold text-dark">4. Information Sharing</h2>
        <p className="text-muted small">
          We do not sell, rent, or monetize personal data. Contact details are shared exclusively with verified hospital coordinators or approved patient parties upon explicit mutual match acceptance.
        </p>
      </section>

      <section id="rights" className="mb-4">
        <h2 className="h5 fw-bold text-dark">5. Principal Rights (DPDP Act 2023)</h2>
        <p className="text-muted small">
          Under the Digital Personal Data Protection Act, 2023, data principals enjoy statutory rights:
        </p>
        <ul className="text-muted small">
          <li><strong>Right to Access:</strong> Summary of personal data processed.</li>
          <li><strong>Right to Correction &amp; Erasure:</strong> Rectification of inaccurate information or complete account deletion.</li>
          <li><strong>Right to Grievance Redressal:</strong> Rapid redressal of complaints within statutory timeframes.</li>
          <li><strong>Right to Nominate:</strong> Nominate an individual to exercise rights in event of death or incapacity.</li>
        </ul>
      </section>

      <section id="security" className="mb-4">
        <h2 className="h5 fw-bold text-dark">6. Security Safeguards</h2>
        <p className="text-muted small">
          We implement rigorous technical safeguards including bcrypt password hashing, JWT stateless authentication, CSP headers, rate-limiting, and strict access controls.
        </p>
      </section>

      <section id="children" className="mb-4">
        <h2 className="h5 fw-bold text-dark">7. Minors Policy</h2>
        <p className="text-muted small">
          Bloodlink is intended solely for individuals aged 18 and older. We do not knowingly process personal data of minors.
        </p>
      </section>

      <section id="grievance">
        <h2 className="h5 fw-bold text-dark">8. Grievance Officer &amp; Contact</h2>
        <div className="p-3 bg-light rounded border small text-muted">
          <p className="mb-1"><strong>Officer:</strong> {siteConfig.grievanceOfficer.name}</p>
          <p className="mb-1"><strong>Designation:</strong> {siteConfig.grievanceOfficer.designation}</p>
          {settings.contact.email && <p className="mb-1"><strong>Email:</strong> {settings.contact.email}</p>}
          {settings.contact.address && <p className="mb-0"><strong>Office:</strong> {settings.contact.address}</p>}
        </div>
      </section>
    </InfoLayout>
  );
}
