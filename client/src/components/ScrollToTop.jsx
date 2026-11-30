import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useReducedMotion } from '../hooks/useReducedMotion';
import '../styles/scrollToTop.css';

export function RouteScrollReset() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

export default function ScrollToTop({ threshold = 300 }) {
  const [visible, setVisible] = useState(false);
  const shouldReduce = useReducedMotion();

  useEffect(() => {
    const handleScroll = () => {
      const shouldShow = window.scrollY > threshold;
      setVisible((prev) => (prev !== shouldShow ? shouldShow : prev));
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [threshold]);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: shouldReduce ? 'auto' : 'smooth'
    });
  };

  return (
    <>
      <RouteScrollReset />
      <button
        type="button"
        className={`bl-scroll-top-btn ${visible ? 'visible' : ''}`}
        onClick={scrollToTop}
        aria-label="Scroll to top"
        tabIndex={visible ? 0 : -1}
      >
        <i className="bi bi-chevron-up" aria-hidden="true" />
      </button>
    </>
  );
}
