import React, { useEffect, useState } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import '../../styles/rotatingText.css';

export default function RotatingText({
  texts = [],
  interval = 2800,
  className = ''
}) {
  const [index, setIndex] = useState(0);
  const shouldReduce = useReducedMotion();

  useEffect(() => {
    if (shouldReduce || texts.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % texts.length);
    }, interval);
    return () => clearInterval(timer);
  }, [texts.length, interval, shouldReduce]);

  if (shouldReduce || texts.length === 0) {
    return <span className={`fw-bold text-danger ${className}`}>{texts[0] || ''}</span>;
  }

  return (
    <span className={`rotating-text-wrapper ${className}`} aria-live="polite">
      <span
        className="rotating-text-inner"
        style={{ transform: `translateY(-${index * 1.35}em)` }}
      >
        {texts.map((text, i) => (
          <span key={i} className="rotating-text-item">
            {text}
          </span>
        ))}
      </span>
    </span>
  );
}
