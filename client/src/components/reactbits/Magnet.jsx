import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import '../../styles/magnet.css';

export default function Magnet({
  children,
  padding = 40,
  disabled = false,
  magnetStrength = 6,
  activeTransition = 'transform 0.3s ease-out',
  inactiveTransition = 'transform 0.5s ease-in-out',
  wrapperClassName = '',
  innerClassName = ''
}) {
  const [isActive, setIsActive] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const magnetRef = useRef(null);
  const shouldReduce = useReducedMotion();

  useEffect(() => {
    if (disabled || shouldReduce) {
      setPosition({ x: 0, y: 0 });
      setIsActive(false);
      return undefined;
    }

    const handleMouseMove = (e) => {
      if (!magnetRef.current) return;
      const { left, top, width, height } = magnetRef.current.getBoundingClientRect();
      const centerX = left + width / 2;
      const centerY = top + height / 2;
      const distX = Math.abs(centerX - e.clientX);
      const distY = Math.abs(centerY - e.clientY);

      if (distX < width / 2 + padding && distY < height / 2 + padding) {
        setIsActive(true);
        setPosition({
          x: (e.clientX - centerX) / magnetStrength,
          y: (e.clientY - centerY) / magnetStrength
        });
      } else {
        setIsActive(false);
        setPosition({ x: 0, y: 0 });
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [padding, disabled, magnetStrength, shouldReduce]);

  const transitionStyle = shouldReduce ? 'none' : isActive ? activeTransition : inactiveTransition;

  return (
    <div
      ref={magnetRef}
      className={`rb-magnet-wrapper ${wrapperClassName}`}
    >
      <div
        className={`rb-magnet-inner ${innerClassName}`}
        style={{
          transform: `translate3d(${position.x}px, ${position.y}px, 0)`,
          transition: transitionStyle
        }}
      >
        {children}
      </div>
    </div>
  );
}
