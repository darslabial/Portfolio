import { useEffect, useRef } from 'react';

/**
 * useSignalTimeline
 * Fills the timeline rail as the visitor scrolls and lights each node when the
 * "signal" reaches it. The scroll handler is passive, rAF-throttled and only
 * runs while the timeline is near the viewport. Reduced motion: shown full.
 *
 * Returns a ref for the timeline container. Inside it, the rail needs the
 * class `timeline-rail` and each node `timeline-node`.
 */
export function useSignalTimeline() {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;
    const rail = container.querySelector('.timeline-rail');
    const nodes = [...container.querySelectorAll('.timeline-node')];

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      rail?.style.setProperty('--rail-progress', '1');
      nodes.forEach((n) => n.classList.add('is-lit'));
      return undefined;
    }

    let frame = 0;
    let active = false;

    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.62; // where the "signal" sits on screen
      if (rail) {
        const r = rail.getBoundingClientRect();
        const progress = Math.min(1, Math.max(0, (line - r.top) / (r.height || 1)));
        rail.style.setProperty('--rail-progress', progress.toFixed(4));
      }
      nodes.forEach((n) => {
        const r = n.getBoundingClientRect();
        n.classList.toggle('is-lit', r.top + r.height / 2 <= line);
      });
    };

    const onScroll = () => {
      if (active && !frame) frame = requestAnimationFrame(update);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        active = entry.isIntersecting;
        if (active) onScroll();
      },
      { rootMargin: '200px 0px' }
    );
    io.observe(container);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    update();

    return () => {
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return containerRef;
}

export default useSignalTimeline;
