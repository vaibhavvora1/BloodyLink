/* DRAFT TEMPLATE: This document must be reviewed by a qualified Indian legal counsel before deployment. */
import React from 'react';
import InfoLayout from '../../components/layout/InfoLayout';

const toc = [
  { id: 'whatarecookies', title: '1. What Are Cookies' },
  { id: 'types', title: '2. Types of Storage We Use' },
  { id: 'management', title: '3. Managing Your Choices' }
];

export default function CookiePolicyPage() {
  return (
    <InfoLayout
      title="Cookie & Storage Policy"
      subtitle="How Bloodlink uses local storage and cookies to maintain security and deliver services."
      toc={toc}
      canonical="/cookie-policy"
      metaDescription="Details on essential session cookies, local storage preferences, and privacy controls on Bloodlink."
    >
      <section id="whatarecookies" className="mb-4">
        <h2 className="h5 fw-bold text-dark">1. What Are Cookies &amp; Local Storage</h2>
        <p className="text-muted small">
          Cookies and HTML5 LocalStorage are small text records stored on your device by your browser to remember preferences and authentication state across visits.
        </p>
      </section>

      <section id="types" className="mb-4">
        <h2 className="h5 fw-bold text-dark">2. Types of Storage We Use</h2>
        <div className="table-responsive">
          <table className="table table-bordered align-middle small">
            <thead className="table-light">
              <tr>
                <th>Category</th>
                <th>Storage Key</th>
                <th>Purpose</th>
                <th>Required?</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Essential Authentication</strong></td>
                <td><code>token</code> / <code>user</code></td>
                <td>Preserves secure session authentication and role access (donor/patient/admin).</td>
                <td><span className="badge bg-danger">Strictly Mandatory</span></td>
              </tr>
              <tr>
                <td><strong>Preferences</strong></td>
                <td><code>bloolink-theme</code></td>
                <td>Remembers your visual theme preference (light vs dark mode).</td>
                <td><span className="badge bg-secondary">Functional</span></td>
              </tr>
              <tr>
                <td><strong>Consent State</strong></td>
                <td><code>bloodlink-cookie-consent</code></td>
                <td>Stores your choice regarding optional telemetry cookies.</td>
                <td><span className="badge bg-secondary">Functional</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section id="management">
        <h2 className="h5 fw-bold text-dark">3. Managing Your Choices</h2>
        <p className="text-muted small">
          You can adjust your choices at any time via the Cookie Preferences link in the footer or clear your browser's local cache directly.
        </p>
      </section>
    </InfoLayout>
  );
}
