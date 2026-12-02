import React, { useMemo, useState } from 'react';
import SEO from '../../components/common/SEO';
import EmailPreviewCard from '../../components/auth/EmailPreviewCard';
import {
  DonorWelcomeEmail,
  EmailVerificationEmail,
  PatientWelcomeEmail
} from '../../emails';

const TEMPLATES = [
  { id: 'donor', label: 'Donor Welcome', render: DonorWelcomeEmail },
  { id: 'patient', label: 'Patient Welcome', render: PatientWelcomeEmail },
  { id: 'verify', label: 'Email Verification', render: EmailVerificationEmail }
];

export default function EmailPreviewPage() {
  const [selected, setSelected] = useState('donor');
  const [propsState, setPropsState] = useState({
    name: 'Aarav Sharma',
    role: 'donor',
    bloodGroup: 'O+',
    verifyUrl: 'https://bloodlink.org/verify-email?token=dev-preview'
  });

  const activeTemplate = TEMPLATES.find((t) => t.id === selected) || TEMPLATES[0];
  const html = useMemo(() => activeTemplate.render(propsState), [activeTemplate, propsState]);

  return (
    <div className="container app-container py-5">
      <SEO title="Email Templates Preview | Bloodlink" description="Development email template preview." noindex nofollow />
      <div className="premium-card p-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
          <div>
            <h1 className="h4 fw-bold mb-1">Email Template Preview (Dev Only)</h1>
            <p className="text-muted small mb-0">Frontend-only HTML email previews rendered in a sandboxed iframe.</p>
          </div>
          <div className="btn-group" role="group" aria-label="Select email template">
            {TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                className={`btn btn-sm ${selected === tpl.id ? 'btn-danger' : 'btn-outline-secondary'}`}
                onClick={() => setSelected(tpl.id)}
              >
                {tpl.label}
              </button>
            ))}
          </div>
        </div>

        <div className="row g-3 mb-4">
          <div className="col-12 col-md-4">
            <label className="form-label small fw-semibold" htmlFor="ep-name">Recipient Name</label>
            <input id="ep-name" className="form-control form-control-sm" value={propsState.name} onChange={(e) => setPropsState({ ...propsState, name: e.target.value })} />
          </div>
          <div className="col-6 col-md-4">
            <label className="form-label small fw-semibold" htmlFor="ep-role">Role</label>
            <select id="ep-role" className="form-select form-select-sm" value={propsState.role} onChange={(e) => setPropsState({ ...propsState, role: e.target.value })}>
              <option value="donor">donor</option>
              <option value="patient">patient</option>
            </select>
          </div>
          <div className="col-6 col-md-4">
            <label className="form-label small fw-semibold" htmlFor="ep-bg">Blood Group</label>
            <input id="ep-bg" className="form-control form-control-sm" value={propsState.bloodGroup} onChange={(e) => setPropsState({ ...propsState, bloodGroup: e.target.value })} />
          </div>
        </div>

        <EmailPreviewCard title={`${activeTemplate.label} Preview`} html={html} />
      </div>
    </div>
  );
}
