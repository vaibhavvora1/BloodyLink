import React from 'react';

export default function StockEmpty({ message = 'No stock records found matching your filters.', onReset }) {
  return (
    <div className="premium-card text-center py-5">
      <div className="mb-3">
        <img
          src="/images.webp"
          alt="No records found"
          width="494"
          height="619"
          loading="lazy"
          decoding="async"
          className="img-fluid rounded-circle mb-2 shadow-sm"
          style={{ width: '80px', height: '80px', objectFit: 'cover' }}
        />
      </div>
      <h3 className="h5 fw-bold mb-2">No Records Available</h3>
      <p className="text-muted small mb-3">{message}</p>
      {onReset && (
        <button type="button" className="btn btn-sm btn-blood-secondary" onClick={onReset}>
          Reset Filters
        </button>
      )}
    </div>
  );
}
