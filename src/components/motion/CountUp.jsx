import { useEffect, useRef, useState } from 'react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

/**
 * CountUp
 * Counts the leading number of a value like "12+" up from 0 the first time it
 * scrolls into view. Non-numeric values and reduced-motion visitors get the
 * final value straight away.
 */
export default function CountUp({ value, duration = 1100, delay = 350 }) {
  const match = /^(\d+)(.*)$/.exec(String(value));
  const target = match ? Number(match[1]) : null;
  const suffix = match ? match[2] : '';
  const reduced = usePrefersReducedMotion();
  const ref = useRef(null);
  // Start at 0 only when we are going to animate; otherwise show the final value.
  const [current, setCurrent] = useState(() => (target !== null && !reduced ? 0 : target));

  useEffect(() => {
    if (target === null || reduced || !ref.current) return undefined;
    let raf = 0;
    let timeout = 0;

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      timeout = setTimeout(() => {
        const start = performance.now();
        const tick = (now) => {
          const t = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - t, 3);
          setCurrent(Math.round(eased * target));
          if (t < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      }, delay);
    });
    observer.observe(ref.current);

    return () => {
      observer.disconnect();
      clearTimeout(timeout);
      cancelAnimationFrame(raf);
    };
  }, [target, reduced, duration, delay]);

  if (target === null) return value;

  return (
    <span ref={ref} className="count-up">
      <span className="sr-only">{value}</span>
      <span aria-hidden="true">{current}{suffix}</span>
    </span>
  );
}
