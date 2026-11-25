import React from 'react';
import '../../styles/shinyText.css';

export default function ShinyText({
  text = '',
  children,
  className = ''
}) {
  return (
    <span className={`shiny-text ${className}`}>
      {text || children}
    </span>
  );
}
