import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import CountUp from './CountUp';
import '../../styles/magicBento.css';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export default function MagicBento({ stats, stock = [] }) {
  const [cursor, setCursor] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setCursor({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    });
  };

  const cards = [
    {
      col: 'col-12 col-md-6 col-lg-4',
      title: 'Total Donors',
      value: stats?.donors ?? 0,
      icon: 'bi-heart-pulse-fill',
      color: '#B3122B',
      bgColor: 'rgba(179, 18, 43, 0.08)',
      link: '/admin/dashboard?section=donors',
      linkText: 'Manage Donors'
    },
    {
      col: 'col-12 col-md-6 col-lg-4',
      title: 'Total Patients',
      value: stats?.patients ?? 0,
      icon: 'bi-person-vcard-fill',
      color: '#C9A24B',
      bgColor: 'rgba(201, 162, 75, 0.12)',
      link: '/admin/dashboard?section=patients',
      linkText: 'View Patients'
    },
    {
      col: 'col-12 col-md-6 col-lg-4',
      title: 'Pending Approvals',
      value: stats?.pendingMatches ?? stats?.pendingRequests ?? 0,
      icon: 'bi-hourglass-split',
      color: '#B3122B',
      bgColor: 'rgba(179, 18, 43, 0.08)',
      link: '/admin/dashboard?section=requests',
      linkText: 'Review Queue'
    }
  ];

  return (
    <div className="row g-3">
      {cards.map((c) => (
        <div key={c.title} className={c.col}>
          <div className="magic-bento-card h-100" onMouseMove={handleMouseMove}>
            <div
              className="magic-bento-card-light"
              style={{
                background: `radial-gradient(300px circle at ${cursor.x}px ${cursor.y}px, rgba(201, 162, 75, 0.14), transparent 60%)`
              }}
            />
            <div className="d-flex justify-content-between align-items-start mb-2">
              <div
                className="magic-bento-icon-box"
                style={{ backgroundColor: c.bgColor, color: c.color }}
              >
                <i className={`bi ${c.icon}`} />
              </div>
              <Link to={c.link} className="btn btn-sm btn-outline-secondary rounded-pill">
                {c.linkText} <i className="bi bi-arrow-right ms-1" />
              </Link>
            </div>
            <span className="text-muted small fw-medium">{c.title}</span>
            <div className="display-6 fw-bold my-1 text-dark">
              <CountUp to={c.value} />
            </div>
          </div>
        </div>
      ))}

      <div className="col-12">
        <div className="magic-bento-card" onMouseMove={handleMouseMove}>
          <div
            className="magic-bento-card-light"
            style={{
              background: `radial-gradient(450px circle at ${cursor.x}px ${cursor.y}px, rgba(179, 18, 43, 0.08), transparent 60%)`
            }}
          />
          <div className="d-flex flex-wrap justify-content-between align-items-center mb-3">
            <div>
              <span className="badge bg-danger-subtle text-danger rounded-pill px-3 py-1 mb-1">
                Live Inventory
              </span>
              <h3 className="h5 fw-bold mb-0">Blood Stock by Group</h3>
            </div>
            <Link to="/admin/blood-stock" className="btn btn-sm btn-blood-secondary">
              Open Blood Bank <i className="bi bi-box-arrow-up-right ms-1" />
            </Link>
          </div>
          <div className="magic-bento-stock-grid">
            {BLOOD_GROUPS.map((bg) => {
              const item = (stock || []).find((s) => s.bloodGroup === bg);
              const units = item?.availableUnits ?? 0;
              return (
                <div key={bg} className="magic-bento-stock-item">
                  <div className="fw-bold fs-6 text-danger">{bg}</div>
                  <div className="fw-semibold fs-5 text-dark">
                    <CountUp to={units} suffix=" u" />
                  </div>
                  <small className="text-muted d-block" style={{ fontSize: '0.75rem' }}>
                    {units === 0 ? 'Depleted' : units < 5 ? 'Low' : 'Available'}
                  </small>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
