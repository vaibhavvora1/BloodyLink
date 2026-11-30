/* DRAFT TEMPLATE: Review with qualified legal counsel before production publication. */
import React from 'react';
import { Link } from 'react-router-dom';
import InfoLayout from '../../components/layout/InfoLayout';
import { NAVIGATION } from '../../config/navigation';
import { useSiteConfig } from '../../context/SiteConfigContext';

const toc = [
  { id: 'collection', title: '1. Information We Collect' },
  { id: 'usage', title: '2. How Information Is Used' },
  { id: 'storage', title: '3. Storage & Protection' },
  { id: 'accounts', title: '4. Account Information' },
  { id: 'notifications', title: '5. Communications & Notifications' },
  { id: 'sharing', title: '6. Information Sharing' },
  { id: 'retention', title: '7. Data Retention' },
  { id: 'rights', title: '8. User Rights & Deletion' },
  { id: 'cookies', title: '9. Cookies & Local Storage' },
  { id: 'security', title: '10. Security Practices' },
  { id: 'contact', title: '11. Privacy Contact' }
];

export default function PrivacyPolicyPage() {
  const { config } = useSiteConfig();

  return (
    <InfoLayout
      title="Privacy Policy"
      subtitle="How BloodLink collects, uses, protects, and retains information."
      toc={toc}
      canonical="/privacy-policy"
      metaDescription="BloodLink Privacy Policy detailing data collection, security safeguards, cookies, retention, and user deletion rights."
    >
      <div className="alert alert-warning py-2 px-3 small mb-4" role="note">
        <i className="bi bi-info-circle-fill me-2" aria-hidden="true" />
        <strong>Draft Notice:</strong> This Privacy Policy is a draft document and should be reviewed by qualified legal counsel before formal publication.
      </div>

      <section id="collection" className="mb-4">
        <h2 className="h5 fw-bold text-dark">1. Information We Collect</h2>
        <ul className="text-muted small mb-0 d-flex flex-column gap-1">
          <li><strong>Account &amp; Identity Data:</strong> Full name, account role (donor, patient, or administrator), city, age or gender (for donors), and hospital name (for patients).</li>
          <li><strong>Contact Details:</strong> Email address and phone number provided during registration or profile updates.</li>
          <li><strong>Donation &amp; Request Details:</strong> Blood group, donor availability status, blood request urgency, units needed, and match scheduling details.</li>
          <li><strong>Security &amp; Activity Logs:</strong> Account ID, role, security action, IP address, user agent, and timestamp for authentication and administrative events.</li>
          <li><strong>Optional Page Analytics:</strong> Only after explicit consent, aggregate page path, date, device category, referrer hostname, and a daily-rotating hashed visitor identifier.</li>
        </ul>
      </section>

      <section id="usage" className="mb-4">
        <h2 className="h5 fw-bold text-dark">2. How Information Is Used</h2>
        <p className="text-muted small mb-0">
          Information is used solely to operate {NAVIGATION.brand.name}: authenticating accounts, matching blood requests with compatible voluntary donors, managing blood stock records, sending service notifications, and protecting the platform against abuse.
        </p>
      </section>

      <section id="storage" className="mb-4">
        <h2 className="h5 fw-bold text-dark">3. Data Storage &amp; Protection</h2>
        <p className="text-muted small mb-0">
          Application data is stored in MongoDB databases configured by the platform operator. Passwords are hashed using bcrypt before storage and are never stored or returned in plain text.
        </p>
      </section>

      <section id="accounts" className="mb-4">
        <h2 className="h5 fw-bold text-dark">4. Account-Related Information</h2>
        <p className="text-muted small mb-0">
          You can view and update your profile details, blood group, city, and donor availability from your account dashboard. Account access is enforced server-side through role-based authorization.
        </p>
      </section>

      <section id="notifications" className="mb-4">
        <h2 className="h5 fw-bold text-dark">5. Communications &amp; Notifications</h2>
        <p className="text-muted small mb-0">
          {NAVIGATION.brand.name} delivers in-app status notifications for blood requests, donor offers, and scheduled matches. Transactional emails (such as password reset links) are sent only when an SMTP mail provider is configured by the operator.
        </p>
      </section>

      <section id="sharing" className="mb-4">
        <h2 className="h5 fw-bold text-dark">6. Information Sharing &amp; Third-Party Services</h2>
        <p className="text-muted small mb-0">
          We do not sell or rent personal data. Donor contact details are hidden from public pages and shared only when a request/match workflow is authorized. Infrastructure providers (database hosting, application hosting, and optional SMTP mail delivery) process data only as required to run the service.
        </p>
      </section>

      <section id="retention" className="mb-4">
        <h2 className="h5 fw-bold text-dark">7. Data Retention</h2>
        <p className="text-muted small mb-0">
          Account and donation records are retained while an account remains active or as required for operational integrity. Security activity logs expire automatically after 180 days, and optional consent-based page-view analytics expire after 90 days by default (configurable between 1 and 365 days).
        </p>
      </section>

      <section id="rights" className="mb-4">
        <h2 className="h5 fw-bold text-dark">8. User Rights &amp; Data Deletion Requests</h2>
        <p className="text-muted small mb-0">
          You may request access to, correction of, export of, or deletion of your account data. Administrators can also process user data exports and account deletion requests through the administrative console.
        </p>
      </section>

      <section id="cookies" className="mb-4">
        <h2 className="h5 fw-bold text-dark">9. Cookies &amp; Tracking Technologies</h2>
        <p className="text-muted small mb-0">
          We use an essential <code>httpOnly</code> refresh cookie (<code>bloodlinkRefreshToken</code>) for session continuity and browser local storage for theme preference (<code>bloolink-theme</code>) and cookie consent (<code>bloodlink-cookie-consent</code>). See our <Link to="/cookie-policy" className="text-danger">Cookie Policy</Link> for details.
        </p>
      </section>

      <section id="security" className="mb-4">
        <h2 className="h5 fw-bold text-dark">10. Security &amp; Privacy Practices</h2>
        <p className="text-muted small mb-0">
          Technical safeguards include short-lived JWT access tokens kept in memory, <code>httpOnly</code> refresh cookies with rotation, bcrypt password hashing, Helmet security headers, request rate limiting, NoSQL injection sanitization, and schema validation.
        </p>
      </section>

      <section id="contact">
        <h2 className="h5 fw-bold text-dark">11. Contact for Privacy Queries</h2>
        <div className="p-3 bg-light rounded border small text-muted">
          {config.contactEmail && (
            <p className="mb-1">
              <strong>Email:</strong>{' '}
              <a href={`mailto:${config.contactEmail}`} className="text-danger text-decoration-none">
                {config.contactEmail}
              </a>
            </p>
          )}
          <p className="mb-0">
            For privacy questions or data deletion requests, please reach out via our{' '}
            <Link to="/contact" className="text-danger fw-semibold text-decoration-none">Contact page</Link>.
          </p>
        </div>
      </section>
    </InfoLayout>
  );
}
