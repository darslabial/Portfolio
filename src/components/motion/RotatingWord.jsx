import { useEffect, useState } from 'react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

/**
 * RotatingWord
 * Cycles through phrases with a short fade/slide. Every phrase is stacked in the
 * same grid cell, so the box is always as large as the longest phrase and the
 * headline never changes height (no layout shift). Decorative only: the parent
 * provides the accessible text.
 */
export default function RotatingWord({ phrases, interval = 2600, className = '' }) {
  const reduced = usePrefersReducedMotion();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (reduced || phrases.length < 2) return undefined;
    const id = setInterval(() => {
      if (document.visibilityState === 'visible') {
        setIndex((i) => (i + 1) % phrases.length);
      }
    }, interval);
    return () => clearInterval(id);
  }, [reduced, phrases.length, interval]);

  const active = reduced ? 0 : index;

  return (
    <span className={`rotating-word ${className}`.trim()} aria-hidden="true">
      {phrases.map((phrase, i) => (
        <span
          key={phrase}
          className={`rotating-word-item${i === active ? ' is-active' : ''}`}
        >
          {phrase}
        </span>
      ))}
    </span>
  );
}
