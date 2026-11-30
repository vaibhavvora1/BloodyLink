import React, { useState } from 'react';
import InfoLayout from '../../components/layout/InfoLayout';
import { useSiteConfig } from '../../context/SiteConfigContext';

export default function ContactPage() {
  const { config } = useSiteConfig();
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <InfoLayout
      title="Contact Us & Emergency Help"
      subtitle="Reach our voluntary coordination desk, report operational issues, or contact our Grievance Officer."
      canonical="/contact"
      metaDescription="Contact Bloodlink emergency desk, voluntary donor support, and grievance contact details."
    >
      <div className="row g-4">
        <div className="col-12 col-md-5">
          <div className="p-4 bg-light rounded-3 border h-100">
            <h2 className="h5 fw-bold text-dark mb-3">Emergency Coordination</h2>
            {config.contactPhone && <div className="mb-3">
              <strong className="d-block text-dark small">Helpline:</strong>
              <a href={`tel:${config.contactPhone}`} className="text-danger fs-5 fw-bold text-decoration-none">
                {config.contactPhone}
              </a>
            </div>}
            {config.contactEmail && <div className="mb-3">
              <strong className="d-block text-dark small">Official Email:</strong>
              <a href={`mailto:${config.contactEmail}`} className="text-muted text-decoration-none small">
                {config.contactEmail}
              </a>
            </div>}
            {!config.contactPhone && !config.contactEmail && (
              <p className="text-muted small mb-0">Use the contact form to reach our coordination team.</p>
            )}
          </div>
        </div>

        <div className="col-12 col-md-7">
          <h2 className="h5 fw-bold text-dark mb-3">Send a Message</h2>
          {submitted ? (
            <div className="alert alert-success p-4">
              <h3 className="h6 fw-bold mb-1"><i className="bi bi-check-circle-fill me-2" />Message Received</h3>
              <p className="small mb-0 text-muted">
                Thank you for contacting Bloodlink. Our volunteer coordination team will review your inquiry shortly.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
              <div>
                <label className="form-label small fw-semibold">Your Name</label>
                <input
                  type="text"
                  className="form-control"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Full name"
                />
              </div>
              <div>
                <label className="form-label small fw-semibold">Email Address</label>
                <input
                  type="email"
                  className="form-control"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="name@example.com"
                />
              </div>
              <div>
                <label className="form-label small fw-semibold">Subject</label>
                <input
                  type="text"
                  className="form-control"
                  required
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  placeholder="Inquiry topic / hospital issue"
                />
              </div>
              <div>
                <label className="form-label small fw-semibold">Message</label>
                <textarea
                  className="form-control"
                  rows="4"
                  required
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="How can our community help you?"
                />
              </div>
              <button type="submit" className="btn btn-blood-primary align-self-start px-4">
                Send Message
              </button>
            </form>
          )}
        </div>
      </div>
    </InfoLayout>
  );
}
