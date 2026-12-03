import { useEffect, useRef } from 'react';

/**
 * ClayCard
 * Claymorphic card container. With `enableTilt`, it tilts a few degrees toward
 * the cursor and shows a soft spotlight, on mouse/trackpad devices only and
 * never for visitors who prefer reduced motion. Tilt is written straight to the
 * element (no React state), so hovering does not re-render the card.
 */
export default function ClayCard({
  children,
  className = '',
  enableTilt = false,
  inset = false,
  onClick,
  style = {},
  ...props
}) {
  const ref = useRef(null);
  const baseClass = inset ? 'clay-card-inset' : 'clay-card';
  const clickableClass = onClick ? 'clay-card-clickable' : '';

  useEffect(() => {
    const el = ref.current;
    if (!enableTilt || inset || !el) return undefined;
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!canHover || reduced) return undefined;

    let frame = 0;
    let resetTimer = 0;
    let last = null;

    const apply = () => {
      frame = 0;
      if (!last) return;
      const r = el.getBoundingClientRect();
      const px = (last.x - r.left) / r.width; // 0..1
      const py = (last.y - r.top) / r.height;
      // Wide cards tilt less so their edges don't swing far.
      const max = Math.min(4, 1200 / r.width);
      el.style.transform = `perspective(1000px) rotateX(${((0.5 - py) * max).toFixed(2)}deg) rotateY(${((px - 0.5) * max).toFixed(2)}deg)`;
      el.style.setProperty('--spot-x', `${(px * 100).toFixed(1)}%`);
      el.style.setProperty('--spot-y', `${(py * 100).toFixed(1)}%`);
    };

    const onMove = (e) => {
      last = { x: e.clientX, y: e.clientY };
      if (!frame) frame = requestAnimationFrame(apply);
    };
    const onEnter = () => {
      clearTimeout(resetTimer);
      el.classList.remove('tilt-reset');
      el.classList.add('is-tilting');
    };
    const onLeave = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      last = null;
      el.classList.remove('is-tilting');
      el.classList.add('tilt-reset');
      el.style.transform = '';
      resetTimer = setTimeout(() => el.classList.remove('tilt-reset'), 500);
    };

    el.addEventListener('pointerenter', onEnter);
    el.addEventListener('pointermove', onMove, { passive: true });
    el.addEventListener('pointerleave', onLeave);
    return () => {
      el.removeEventListener('pointerenter', onEnter);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
      cancelAnimationFrame(frame);
      clearTimeout(resetTimer);
    };
  }, [enableTilt, inset]);

  return (
    <div
      ref={ref}
      className={`${baseClass} ${clickableClass} ${className}`.trim()}
      onClick={onClick}
      style={style}
      {...props}
    >
      {children}
    </div>
  );
}
