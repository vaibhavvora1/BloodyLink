import React from 'react';

const STEPS = [
  { num: 1, label: 'Account' },
  { num: 2, label: 'Personal' },
  { num: 3, label: 'Details' },
  { num: 4, label: 'Review' }
];

export default function RegisterStepper({ currentStep }) {
  const percent = Math.round(((currentStep - 1) / (STEPS.length - 1)) * 100);

  return (
    <nav aria-label="Registration progress" className="mb-4">
      <div className="progress mb-3" style={{ height: '6px' }}>
        <div
          className="progress-bar bg-danger"
          role="progressbar"
          style={{ width: `${percent}%` }}
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
        />
      </div>
      <ol className="reg-stepper">
        {STEPS.map((s) => {
          const isCompleted = currentStep > s.num;
          const isActive = currentStep === s.num;
          return (
            <li
              key={s.num}
              className={`reg-step-item ${isActive ? 'active' : ''} ${isCompleted ? 'completed' : ''}`}
              aria-current={isActive ? 'step' : undefined}
            >
              <span className="reg-step-badge" aria-hidden="true">
                {isCompleted ? <i className="bi bi-check-lg" /> : s.num}
              </span>
              <span className="reg-step-label">{s.label}</span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
