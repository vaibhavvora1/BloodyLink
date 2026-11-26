import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import '../../styles/gooeyNav.css';

export default function GooeyNav({
  items = [],
  activeIndex = 0,
  animationTime = 500,
  particleCount = 10,
  particleDistances = [65, 8],
  particleR = 70,
  timeVariance = 240,
  colors = [1, 2, 3, 1, 2]
}) {
  const containerRef = useRef(null);
  const navRef = useRef(null);
  const filterRef = useRef(null);
  const textRef = useRef(null);
  const shouldReduce = useReducedMotion();

  const noise = (n = 1) => n / 2 - Math.random() * n;

  const getXY = (distance, pointIndex, totalPoints) => {
    const angle = ((360 + noise(8)) / totalPoints) * pointIndex * (Math.PI / 180);
    return [distance * Math.cos(angle), distance * Math.sin(angle)];
  };

  const makeParticles = (element) => {
    if (shouldReduce || !element) return;
    const d = particleDistances;
    const r = particleR;
    const bubbleTime = animationTime * 2 + timeVariance;
    element.style.setProperty('--time', `${bubbleTime}ms`);

    for (let i = 0; i < particleCount; i += 1) {
      const t = animationTime * 2 + noise(timeVariance * 2);
      const rotate = noise(r / 10);
      const angle = (Math.PI * 2 * i) / particleCount;
      const start = [Math.cos(angle) * 4, Math.sin(angle) * 4];
      const end = getXY(d[0] + noise(7), particleCount - i, particleCount);
      const scale = 1 + noise(0.2);
      const color = colors[Math.floor(Math.random() * colors.length)];

      setTimeout(() => {
        const particle = document.createElement('span');
        const point = document.createElement('span');
        particle.classList.add('particle');
        particle.style.setProperty('--start-x', `${start[0]}px`);
        particle.style.setProperty('--start-y', `${start[1]}px`);
        particle.style.setProperty('--end-x', `${end[0]}px`);
        particle.style.setProperty('--end-y', `${end[1]}px`);
        particle.style.setProperty('--time', `${t}ms`);
        particle.style.setProperty('--scale', `${scale}`);
        particle.style.setProperty('--color', `var(--gooey-color-${color}, var(--color-primary))`);
        particle.style.setProperty('--rotate', `${rotate > 0 ? (rotate + r / 20) * 10 : (rotate - r / 20) * 10}deg`);
        point.classList.add('point');
        particle.appendChild(point);
        element.appendChild(particle);
        setTimeout(() => {
          if (element.contains(particle)) element.removeChild(particle);
        }, t);
      }, 20);
    }
  };

  const updateEffectPosition = (element) => {
    if (!containerRef.current || !filterRef.current || !textRef.current || !element) return;
    const containerRect = containerRef.current.getBoundingClientRect();
    const pos = element.getBoundingClientRect();
    const styles = {
      left: `${pos.x - containerRect.x}px`,
      top: `${pos.y - containerRect.y}px`,
      width: `${pos.width}px`,
      height: `${pos.height}px`
    };
    Object.assign(filterRef.current.style, styles);
    Object.assign(textRef.current.style, styles);
    textRef.current.innerText = element.innerText;
  };

  const triggerEffect = (liEl) => {
    if (!liEl || !filterRef.current || !textRef.current) return;
    updateEffectPosition(liEl);
    if (shouldReduce) return;
    filterRef.current.querySelectorAll('.particle').forEach((p) => p.remove());
    textRef.current.classList.remove('active');
    void textRef.current.offsetWidth;
    textRef.current.classList.add('active');
    makeParticles(filterRef.current);
  };

  useEffect(() => {
    if (!navRef.current || !containerRef.current || activeIndex < 0) return;
    const activeLi = navRef.current.querySelectorAll('li')[activeIndex];
    if (activeLi) {
      updateEffectPosition(activeLi);
      textRef.current?.classList.add('active');
    }
    const observer = new ResizeObserver(() => {
      const currentLi = navRef.current?.querySelectorAll('li')[activeIndex];
      if (currentLi) updateEffectPosition(currentLi);
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [activeIndex, items.length]);

  return (
    <div className={`gooey-nav-container ${shouldReduce ? 'reduced-motion' : ''}`} ref={containerRef}>
      <div className="gooey-nav-track">
        <ul ref={navRef}>
          {items.map((item, index) => {
            const isActive = activeIndex === index;
            return (
              <li
                key={item.path}
                className={isActive ? 'active' : ''}
                onClick={(e) => triggerEffect(e.currentTarget)}
              >
                <Link
                  to={item.path}
                  aria-current={isActive ? 'page' : undefined}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
      {activeIndex >= 0 && (
        <>
          <span className="effect filter" ref={filterRef} aria-hidden="true" />
          <span className="effect text" ref={textRef} aria-hidden="true" />
        </>
      )}
    </div>
  );
}
