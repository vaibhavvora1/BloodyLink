/* DRAFT TEMPLATE: This document must be reviewed by a qualified Indian legal counsel before deployment. */
import React from 'react';
import InfoLayout from '../../components/layout/InfoLayout';
import siteConfig from '../../config/siteConfig';
import { useSiteSettings } from '../../context/SiteSettingsContext';

const toc = [
  { id: 'eligibility', title: '1. User Eligibility' },
  { id: 'nobloodsale', title: '2. Prohibition of Commercial Blood Transactions' },
  { id: 'accuracy', title: '3. Accurate Information & Accounts' },
  { id: 'notmedical', title: '4. Non-Medical Intermediary Disclaimer' },
  { id: 'prohibited', title: '5. Prohibited Conduct' },
  { id: 'liability', title: '6. Limitation of Liability' },
  { id: 'jurisdiction', title: '7. Governing Law & Jurisdiction' }
];

export default function TermsPage() {
  const { settings } = useSiteSettings();
  return (
    <InfoLayout
      title="Terms of Service"
      subtitle="Rules and governance governing the voluntary blood donation matching service."
      toc={toc}
      metaDescription="Bloodlink Terms of Service regarding voluntary blood donations, account guidelines, and liability boundaries."
    >
      <section id="eligibility" className="mb-4">
        <h2 className="h5 fw-bold text-dark">1. User Eligibility</h2>
        <p className="text-muted small">
          You must be at least 18 years of age and legally competent to enter into binding contracts under Indian law. By registering, you warrant that all information supplied is truthful and accurate.
        </p>
      </section>

      <section id="nobloodsale" className="mb-4">
        <h2 className="h5 fw-bold text-dark text-danger">
          2. Absolute Prohibition of Commercial Blood Transactions
        </h2>
        <div className="alert alert-danger py-2 px-3 small">
          <i className="bi bi-shield-slash-fill me-1" />
          <strong>Legal Mandate:</strong> Commercial sale, purchase, financial compensation, or barter for human blood or blood components is strictly forbidden under the National Blood Policy and the Drugs and Cosmetics Act. Bloodlink enforces zero tolerance; any commercial transaction attempts will result in immediate termination and referral to law enforcement.
        </div>
      </section>

      <section id="accuracy" className="mb-4">
        <h2 className="h5 fw-bold text-dark">3. Accurate Information &amp; Accounts</h2>
        <p className="text-muted small">
          Users are solely responsible for maintaining the confidentiality of login credentials and for all activities under their accounts. You agree to notify us immediately of any unauthorized account access.
        </p>
      </section>

      <section id="notmedical" className="mb-4">
        <h2 className="h5 fw-bold text-dark">4. Non-Medical Intermediary Disclaimer</h2>
        <p className="text-muted small">
          {settings.branding.siteName} is a technology facilitation service connecting voluntary donors and patients. {settings.branding.siteName} is not a blood bank, hospital, clinical laboratory, or medical practitioner. All clinical testing, cross-matching, screening, and transfusion decisions reside solely with licensed medical facilities.
        </p>
      </section>

      <section id="prohibited" className="mb-4">
        <h2 className="h5 fw-bold text-dark">5. Prohibited Conduct</h2>
        <p className="text-muted small">
          You agree not to impersonate any individual, submit fraudulent patient requisitions, spam registered members, or harvest private user details.
        </p>
      </section>

      <section id="liability" className="mb-4">
        <h2 className="h5 fw-bold text-dark">6. Limitation of Liability</h2>
        <p className="text-muted small">
          To the maximum extent permitted by law, {settings.branding.siteName} and its operators shall not be liable for any indirect, incidental, punitive, or consequential damages resulting from donor non-attendance, medical transfusion reactions, or hospital coordination delays.
        </p>
      </section>

      <section id="jurisdiction">
        <h2 className="h5 fw-bold text-dark">7. Governing Law &amp; Jurisdiction</h2>
        <p className="text-muted small mb-0">
          These terms are governed by the laws of India. Any disputes arising in connection with these terms shall be subject to the exclusive jurisdiction of the competent courts in {siteConfig.jurisdiction}.
        </p>
      </section>
    </InfoLayout>
  );
}
