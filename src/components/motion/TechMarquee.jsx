import TechLogo from '../common/TechLogos';

/**
 * TechMarquee
 * One endlessly scrolling row of tech pills. The list is rendered twice back to
 * back; both copies slide by 100% of their own width, so the loop is seamless.
 * Only `transform` animates. The second copy is hidden from screen readers and
 * keyboard focus. Hover or keyboard focus pauses the row; reduced motion turns
 * it into a static, wrapped list (see motion.css).
 */
export default function TechMarquee({ items, direction = 'left', secondsPerItem = 3.5, label }) {
  const duration = `${Math.max(20, items.length * secondsPerItem)}s`;

  const renderList = (copy) => (
    <ul
      className="tech-marquee-track"
      aria-hidden={copy ? 'true' : undefined}
      aria-label={copy ? undefined : label}
    >
      {items.map((item) => (
        <li key={item.name}>
          <a
            href="#skills"
            className="tech-marquee-pill"
            tabIndex={copy ? -1 : undefined}
            title={item.tag ? `${item.label} · ${item.tag}` : item.label}
          >
            <span className="tech-marquee-logo" aria-hidden="true">
              <TechLogo name={item.name} size={20} />
            </span>
            {item.label}
          </a>
        </li>
      ))}
    </ul>
  );

  return (
    <div
      className={`tech-marquee tech-marquee--${direction}`}
      style={{ '--marquee-duration': duration }}
    >
      {renderList(false)}
      {renderList(true)}
    </div>
  );
}
