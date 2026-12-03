import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

/**
 * CircuitBackdrop
 * Hero motion graphic: PCB-style traces that draw themselves in, then carry
 * glowing signal pulses into the profile card. Traces are routed around the
 * headline (measured at runtime), so the layout adapts from phone to desktop.
 *
 * - Pure SVG + CSS animations, no libraries.
 * - Pulses pause while the hero is off screen.
 * - A soft cursor glow lights nearby traces on mouse/trackpad devices.
 * - prefers-reduced-motion: traces render fully drawn and still.
 */

const CHAMFER = 10;

// Small deterministic PRNG so the board looks the same on every visit.
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Horizontal run, 45° corner, vertical run, 45° corner, horizontal run. */
function hvhPath(x0, y0, xv, ty, x1) {
  const dirY = Math.sign(ty - y0) || 1;
  const dirX0 = Math.sign(xv - x0) || 1;
  const dirX1 = Math.sign(x1 - xv) || 1;
  const c = Math.min(CHAMFER, Math.abs(ty - y0) / 2);
  return [
    `M${x0},${y0}`,
    `H${xv - dirX0 * c}`,
    `L${xv},${y0 + dirY * c}`,
    `V${ty - dirY * c}`,
    `L${xv + dirX1 * c},${ty}`,
    `H${x1}`
  ].join(' ');
}

/** Vertical run, 45° corner, horizontal run (edge bus on narrow screens). */
function vhPath(x0, y0, ty, x1) {
  const dirX = Math.sign(x1 - x0) || 1;
  const c = CHAMFER;
  return `M${x0},${y0} V${ty - c} L${x0 + dirX * c},${ty} H${x1}`;
}

function rel(el, base) {
  const r = el.getBoundingClientRect();
  return { x: r.left - base.left, y: r.top - base.top, w: r.width, h: r.height, r: r.right - base.left, b: r.bottom - base.top };
}

function buildTraces(section) {
  const base = section.getBoundingClientRect();
  const W = base.width;
  const H = base.height;
  const cardEl = section.querySelector('.hero-profile-card');
  const intro = section.querySelector('.hero-intro-col');
  const stats = section.querySelector('.hero-stats-col');
  if (!cardEl || !intro) return { W, H, traces: [] };

  const card = rel(cardEl, base);
  const a = rel(intro, base);
  const s = stats ? rel(stats, base) : a;
  const text = { x: Math.min(a.x, s.x), y: Math.min(a.y, s.y), r: Math.max(a.r, s.r), b: Math.max(a.b, s.b) };
  const rand = rng(20260312);
  const traces = [];
  const inset = 44; // keep clear of the card's rounded corners

  const laneLeft = text.r + 28;
  const laneRight = card.x - 26;

  if (laneRight - laneLeft >= 40) {
    // ---- Wide layout: buses from the left edge, routed above/below the text ----
    const lanes = Math.max(2, Math.min(6, Math.floor((laneRight - laneLeft) / 12)));
    const step = (laneRight - laneLeft) / (lanes - 1);
    const perBand = Math.ceil(lanes / 2);
    const cardTop = card.y + inset;
    const cardMid = card.y + card.h / 2;
    const cardBottom = card.b - inset;

    const topBand = [96, text.y - 22];
    const bottomBand = [text.b + 26, H - 18];

    // Top band: outermost (highest) trace takes the lane nearest the card and
    // lands highest on it, so traces nest without crossing.
    if (topBand[1] - topBand[0] > 16) {
      const gap = (topBand[1] - topBand[0]) / Math.max(1, perBand - 1);
      for (let i = 0; i < perBand; i++) {
        const y0 = topBand[0] + gap * i;
        const xv = laneRight - step * i;
        const ty = cardTop + ((cardMid - 24 - cardTop) / Math.max(1, perBand - 1)) * i;
        traces.push({ d: hvhPath(-12, y0, xv, ty, card.x + 2), end: [card.x + 2, ty], start: [-12, y0] });
      }
    }
    if (bottomBand[1] - bottomBand[0] > 16) {
      const gap = (bottomBand[1] - bottomBand[0]) / Math.max(1, perBand - 1);
      for (let i = 0; i < perBand; i++) {
        const y0 = bottomBand[1] - gap * i;
        const xv = laneRight - step * i;
        const ty = cardBottom - ((cardBottom - (cardMid + 24)) / Math.max(1, perBand - 1)) * i;
        traces.push({ d: hvhPath(-12, y0, xv, ty, card.x + 2), end: [card.x + 2, ty], start: [-12, y0] });
      }
    }

    // Right edge: short buses into the card's right side.
    if (W - card.r > 40) {
      const n = 3;
      for (let i = 0; i < n; i++) {
        const ty = card.y + card.h * (0.3 + 0.2 * i);
        const y0 = ty + (i - 1) * 46 + (rand() - 0.5) * 10;
        const xv = card.r + 18 + i * 10;
        traces.push({ d: hvhPath(W + 12, y0, xv, ty, card.r - 2), end: [card.r - 2, ty], start: [W + 12, y0] });
      }
    }
  } else {
    // ---- Narrow layout: vertical buses in the page gutters, into the card sides ----
    const gutter = Math.max(6, card.x);
    const lanesPerSide = gutter >= 14 ? 2 : 1;
    for (let side = 0; side < 2; side++) {
      for (let i = 0; i < lanesPerSide; i++) {
        const x0 = side === 0 ? 3 + i * 5 : W - 3 - i * 5;
        const ty = card.y + card.h * (0.32 + 0.14 * i);
        const x1 = side === 0 ? card.x + 2 : card.r - 2;
        traces.push({ d: vhPath(x0, -12, ty, x1), end: [x1, ty], start: [x0, -12] });
      }
    }
  }

  traces.forEach((t, i) => {
    t.id = i;
    t.duration = 3.2 + rand() * 1.8; // seconds per pulse cycle
    t.delay = 1.4 + i * 0.37 + rand() * 0.6; // first pulse after the draw-in
  });

  return { W, H, traces };
}

export default function CircuitBackdrop() {
  const reduced = usePrefersReducedMotion();
  const svgRef = useRef(null);
  const glowRef = useRef(null);
  const [board, setBoard] = useState({ W: 0, H: 0, traces: [] });
  const [paused, setPaused] = useState(false);

  const measure = useCallback(() => {
    const section = svgRef.current?.parentElement;
    if (section) setBoard(buildTraces(section));
  }, []);

  // Measure after layout, and again whenever the hero resizes.
  useLayoutEffect(() => {
    measure();
    const section = svgRef.current?.parentElement;
    if (!section || typeof ResizeObserver === 'undefined') return undefined;
    let frame = 0;
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    });
    ro.observe(section);
    // Web fonts change text width once they load.
    document.fonts?.ready.then(measure).catch(() => {});
    return () => {
      ro.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [measure]);

  // Pause pulses while the hero is off screen.
  useEffect(() => {
    const el = svgRef.current;
    if (!el || reduced) return undefined;
    const io = new IntersectionObserver(([entry]) => setPaused(!entry.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, [reduced]);

  // Cursor glow (mouse/trackpad only).
  useEffect(() => {
    const section = svgRef.current?.parentElement;
    if (!section || reduced || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined;
    let frame = 0;
    let pos = null;
    const apply = () => {
      frame = 0;
      const glow = glowRef.current;
      if (!glow || !pos) return;
      glow.setAttribute('cx', pos.x);
      glow.setAttribute('cy', pos.y);
      glow.setAttribute('r', pos.inside ? 190 : 0);
    };
    const onMove = (e) => {
      const r = section.getBoundingClientRect();
      pos = { x: e.clientX - r.left, y: e.clientY - r.top, inside: true };
      if (!frame) frame = requestAnimationFrame(apply);
    };
    const onLeave = () => {
      pos = { ...(pos || { x: 0, y: 0 }), inside: false };
      if (!frame) frame = requestAnimationFrame(apply);
    };
    section.addEventListener('pointermove', onMove, { passive: true });
    section.addEventListener('pointerleave', onLeave);
    return () => {
      section.removeEventListener('pointermove', onMove);
      section.removeEventListener('pointerleave', onLeave);
      cancelAnimationFrame(frame);
    };
  }, [reduced]);

  const { W, H, traces } = board;

  return (
    <svg
      ref={svgRef}
      className={`circuit-backdrop${reduced ? ' is-static' : ''}${paused ? ' is-paused' : ''}`}
      width={W || undefined}
      height={H || undefined}
      viewBox={W && H ? `0 0 ${W} ${H}` : undefined}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id="circuit-glow-grad">
          <stop offset="0%" stopColor="#fff" stopOpacity="1" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <mask id="circuit-glow-mask" maskUnits="userSpaceOnUse">
          <circle ref={glowRef} cx="-500" cy="-500" r="0" fill="url(#circuit-glow-grad)" />
        </mask>
      </defs>

      {/* Base traces (draw in on load) */}
      <g className="circuit-traces">
        {traces.map((t) => (
          <path
            key={`t${t.id}`}
            d={t.d}
            pathLength="1"
            className="circuit-trace"
            style={{ animationDelay: `${0.15 + t.id * 0.06}s` }}
          />
        ))}
      </g>

      {/* Solder pads where traces meet the card and the page edge */}
      <g className="circuit-pads">
        {traces.map((t) => (
          <circle
            key={`p${t.id}`}
            cx={t.end[0]}
            cy={t.end[1]}
            r="3.5"
            className="circuit-pad"
            style={{
              '--pulse-duration': `${t.duration}s`,
              '--pulse-delay': `${t.delay}s`,
              animationDelay: reduced ? undefined : `${0.9 + t.id * 0.06}s, ${t.delay}s`
            }}
          />
        ))}
      </g>

      {/* Cursor-lit copy of the traces */}
      {!reduced && (
        <g className="circuit-lit" mask="url(#circuit-glow-mask)">
          {traces.map((t) => (
            <path key={`l${t.id}`} d={t.d} />
          ))}
        </g>
      )}

      {/* Travelling signal pulses: a wide soft halo plus a bright core */}
      {!reduced && (
        <g className="circuit-pulses">
          {traces.map((t) => (
            <g key={`s${t.id}`} style={{ '--pulse-duration': `${t.duration}s`, '--pulse-delay': `${t.delay}s` }}>
              <path d={t.d} pathLength="1" className="circuit-pulse-halo" />
              <path d={t.d} pathLength="1" className="circuit-pulse-core" />
            </g>
          ))}
        </g>
      )}
    </svg>
  );
}
