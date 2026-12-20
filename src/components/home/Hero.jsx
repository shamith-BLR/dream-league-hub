import { useState } from 'react';
import { motion } from 'framer-motion';
import Button from '../ui/Button.jsx';
import { spring } from '../ui/motion.jsx';
import { FORMATIONS } from '../../data/home.js';

export default function Hero({ onJoin }) {
  const [key, setKey] = useState('4-3-3');
  const formation = FORMATIONS[key];

  return (
    <section className="hero on-dark" aria-labelledby="hero-title">
      <div className="container hero__grid">
        <div className="hero__copy">
          <span className="pill hero__badge">Independent Dream League Soccer hub</span>
          <h1 id="hero-title">Know every player. <span className="grad-text">Build every tactic.</span></h1>
          <p className="hero__lede">Your Ultimate Dream League Soccer Knowledge &amp; Community Platform.</p>
          <p className="hero__sub">Independent guides, player data and a community of managers, all in one place.</p>
          <div className="hero__actions">
            <Button as="a" href="#explore" size="lg">Explore the hub</Button>
            <Button variant="secondary" size="lg" onClick={onJoin}>Join the community</Button>
          </div>
        </div>

        <figure className="pitch">
          <figcaption className="pitch__title">Pick a formation and watch the squad reshape.</figcaption>
          <svg viewBox="0 0 400 520" className="pitch__svg" role="img" aria-label={`${key} formation shown on a pitch`}>
            <g className="pitch__lines" fill="none">
              <rect x="20" y="20" width="360" height="480" rx="2" />
              <line x1="20" y1="260" x2="380" y2="260" />
              <circle cx="200" cy="260" r="44" />
              <rect x="94" y="425" width="212" height="75" />
              <rect x="152" y="475" width="96" height="25" />
              <path d="M158 425a46 46 0 0 1 84 0" />
              <rect x="94" y="20" width="212" height="75" />
              <rect x="152" y="20" width="96" height="25" />
              <path d="M158 95a46 46 0 0 0 84 0" />
            </g>
            {formation.players.map(([x, y, label], i) => (
              <motion.g key={i} initial={false} animate={{ x, y }} transition={spring}>
                <circle r="17" className="pitch__dot" />
                <text className="pitch__label" textAnchor="middle" dominantBaseline="central">{label}</text>
              </motion.g>
            ))}
          </svg>
          <div className="seg-group" role="group" aria-label="Formation">
            {Object.keys(FORMATIONS).map((k) => (
              <button key={k} className="seg" aria-pressed={k === key} onClick={() => setKey(k)}>{k}</button>
            ))}
          </div>
          <p className="pitch__note" aria-live="polite">{formation.note}</p>
        </figure>
      </div>
    </section>
  );
}
