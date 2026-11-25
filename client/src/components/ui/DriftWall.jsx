import React from 'react';
import '../../styles/driftWall.css';

const defaultTiles = [
  { icon: 'bi-hospital-fill', title: 'City Hospital', tag: 'Verified Hub', tone: 'danger' },
  { icon: 'bi-shield-check', title: 'Rapid Match', tag: '< 15 mins', tone: 'gold' },
  { icon: 'bi-heart-pulse-fill', title: 'Life Saved', tag: 'A+ Recipient', tone: 'danger' },
  { icon: 'bi-geo-alt-fill', title: 'Metro Radius', tag: 'Live Network', tone: 'gold' },
  { icon: 'bi-check-circle-fill', title: 'Scheduled', tag: '10:30 AM', tone: 'success' },
  { icon: 'bi-droplet-fill', title: 'O- Negative', tag: 'Rare Reserve', tone: 'danger' }
];

export default function DriftWall({ tiles = defaultTiles, title = 'Network Activity Wall' }) {
  const duplicated = [...tiles, ...tiles];

  return (
    <div className="my-4">
      <div className="d-flex justify-content-between align-items-center mb-2 px-1">
        <h3 className="h6 fw-bold text-muted text-uppercase tracking-wide mb-0">
          <i className="bi bi-activity text-danger me-2" />
          {title}
        </h3>
        <span className="small text-muted">Hover to inspect</span>
      </div>
      <div className="drift-wall-container" aria-label="Network Activity Wall">
        <div className="drift-wall-track">
          {duplicated.map((item, index) => (
            <div key={index} className="drift-wall-card">
              <div className="d-flex align-items-center justify-content-between mb-2">
                <i
                  className={`bi ${item.icon} fs-4 ${
                    item.tone === 'danger'
                      ? 'text-danger'
                      : item.tone === 'gold'
                      ? 'text-warning'
                      : 'text-success'
                  }`}
                />
                <span className="badge bg-light text-dark border small">{item.tag}</span>
              </div>
              <div className="fw-bold fs-6 text-dark">{item.title}</div>
              <small className="text-muted">Real-time status</small>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
