import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import TechMarquee from './TechMarquee';
import { skillsData } from '../../data/portfolioData';

/**
 * TechStackBand
 * Full-width band under the hero with two marquee rows moving in opposite
 * directions: software (left) and hardware / networking / data (right).
 * Rows are built from `skillsData`, so new skills show up automatically.
 */

const ROWS = [
  {
    key: 'software',
    label: 'Languages and frameworks',
    direction: 'left',
    secondsPerItem: 3.5,
    categories: ['Programming Languages', 'Frameworks & Developer Tools']
  },
  {
    key: 'hardware',
    label: 'Hardware, networking and data',
    direction: 'right',
    secondsPerItem: 4.5,
    categories: ['Hardware & Embedded Systems', 'Computer Networking & Infrastructure', 'Databases & Backend Architecture']
  }
];

// Practices and duplicates that have no distinct logo of their own.
const EXCLUDE = new Set([
  'Arduino (C/C++)',
  'SQL (MySQL & SQLite)',
  'Computer Assembly & Repair',
  'OS Administration',
  'Microcontroller Firmware',
  'LAN/WAN Subnetting (IPv4/v6)',
  'Ethernet Cabling (RJ-45)',
  'Database Normalization',
  'Query Optimization & Indexing',
  'Database Backup & Security'
]);

// Shorter names for the pills; anything not listed keeps its own name.
const SHORT_LABELS = {
  'Laravel (PHP)': 'Laravel',
  'Android Studio / Java': 'Android / Java',
  'Git, GitHub & Gitea': 'Git',
  'VS Code / Dev Tools': 'VS Code',
  'ESP32 Microcontrollers': 'ESP32',
  'Arduino Hardware': 'Arduino',
  'Sensor & Actuator Drivers': 'Sensors & Actuators',
  'TCP/IP & OSI Protocol Stack': 'TCP/IP',
  'Router & Switch Config': 'Routers & Switches',
  'Network Security & Firewalls': 'Network Security',
  'RESTful APIs & WebSockets': 'REST APIs & WebSockets'
};

function buildRow(categories) {
  return skillsData
    .filter((group) => categories.includes(group.category))
    .flatMap((group) => group.items)
    .filter((item) => !EXCLUDE.has(item.name))
    .map((item) => ({ name: item.name, tag: item.tag, label: SHORT_LABELS[item.name] || item.name }));
}

const rows = ROWS.map((row) => ({ ...row, items: buildRow(row.categories) }));

export default function TechStackBand() {
  const bandRef = useRef(null);
  const [paused, setPaused] = useState(false);
  const [offscreen, setOffscreen] = useState(false);

  // Stop animating while the band is out of view.
  useEffect(() => {
    const el = bandRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(([entry]) => setOffscreen(!entry.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section
      ref={bandRef}
      className={`tech-band${paused ? ' is-paused' : ''}${offscreen ? ' is-offscreen' : ''}`}
      aria-labelledby="tech-band-title"
    >
      <span className="tech-band-wire tech-band-wire--top" aria-hidden="true">
        <span className="tech-band-pulse" />
      </span>

      <div className="container tech-band-head">
        <h2 id="tech-band-title" className="tech-band-title">Tech I work with</h2>
        <button
          type="button"
          className="tech-band-toggle"
          onClick={() => setPaused((p) => !p)}
          aria-pressed={paused}
        >
          {paused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
          <span>{paused ? 'Play' : 'Pause'}</span>
        </button>
      </div>

      <div className="tech-band-rows">
        {rows.map((row) => (
          <TechMarquee
            key={row.key}
            items={row.items}
            direction={row.direction}
            secondsPerItem={row.secondsPerItem}
            label={row.label}
          />
        ))}
      </div>

      <span className="tech-band-wire tech-band-wire--bottom" aria-hidden="true">
        <span className="tech-band-pulse" />
      </span>
    </section>
  );
}
