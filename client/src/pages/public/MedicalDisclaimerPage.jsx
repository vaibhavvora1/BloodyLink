/* DRAFT TEMPLATE: This document must be reviewed by a qualified medical/legal advisor before deployment. */
import React from 'react';
import InfoLayout from '../../components/layout/InfoLayout';
import { useSiteSettings } from '../../context/SiteSettingsContext';

export default function MedicalDisclaimerPage() {
  const { settings } = useSiteSettings();
  return (
    <InfoLayout
      title="Medical Disclaimer"
      subtitle="Crucial safety boundaries and clinical limitations of Bloodlink."
      metaDescription="Important medical disclaimer regarding Bloodlink as a non-clinical digital coordination directory."
    >
      <div className="alert alert-danger p-4 mb-4">
        <h2 className="h5 fw-bold mb-2">
          <i className="bi bi-exclamation-octagon-fill me-2" />
          Emergency Medical Notice
        </h2>
        <p className="mb-0 small">
          If you or someone in your care is experiencing a life-threatening medical emergency or severe acute hemorrhage, immediately contact <strong>112</strong> or your nearest hospital emergency department. Do not rely solely on internet messaging or voluntary registries during critical time-sensitive events.
        </p>
      </div>

      <div className="text-muted small d-flex flex-column gap-3">
        <p>
          <strong>1. Not a Healthcare Provider:</strong> {settings.branding.siteName} is a technological intermediary and matching platform. It does not provide medical diagnosis, treatment, clinical advice, blood collection, testing, or storage services.
        </p>
        <p>
          <strong>2. Professional Verification:</strong> All clinical compatibility determinations, pathogen screenings (HIV, Hepatitis B &amp; C, Syphilis, Malaria), hemoglobin verifications, and transfusion cross-matching must be conducted by licensed blood bank technicians and attending physicians at certified medical establishments.
        </p>
        <p>
          <strong>3. No Guarantee of Supply:</strong> Bloodlink facilitates voluntary peer-to-peer connection but cannot guarantee that voluntary donors will be available, medically eligible, or able to arrive at medical centers in time.
        </p>
      </div>
    </InfoLayout>
  );
}
