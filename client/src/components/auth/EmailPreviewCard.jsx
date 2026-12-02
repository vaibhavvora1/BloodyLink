import React from 'react';

export default function EmailPreviewCard({ title = 'Confirmation email preview', html }) {
  return (
    <div className="border rounded-3 overflow-hidden bg-white shadow-sm">
      <div className="px-3 py-2 bg-light border-bottom d-flex align-items-center justify-content-between">
        <span className="small fw-semibold text-dark">
          <i className="bi bi-envelope-check-fill text-danger me-2" aria-hidden="true" />
          {title}
        </span>
        <span className="badge text-bg-secondary">Preview only</span>
      </div>
      <iframe
        title={title}
        sandbox=""
        srcDoc={html}
        className="w-100 border-0 d-block"
        style={{ height: '420px', backgroundColor: '#FBF9F7' }}
      />
    </div>
  );
}
