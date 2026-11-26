import React from 'react';
import '../../styles/shinyText.css';

export default function ShinyText({
  text = '',
  children,
  disabled = false,
  speed = 6,
  className = ''
}) {
  return (
    <span
      className={`shiny-text ${disabled ? 'disabled' : ''} ${className}`}
      style={{ animationDuration: `${speed}s` }}
    >
      {text || children}
    </span>
  );
}
