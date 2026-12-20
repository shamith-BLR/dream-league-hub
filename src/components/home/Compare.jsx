import { useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { ease } from '../ui/motion.jsx';
import { COMPARISONS } from '../../data/home.js';

export default function Compare() {
  const [group, setGroup] = useState('Attackers');
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });
  const data = COMPARISONS[group];
  const bar = (v) => ({ initial: false, animate: { width: inView ? `${v}%` : '0%' }, transition: { duration: 0.6, ease } });

  return (
    <section className="section section--tint" aria-labelledby="compare-title">
      <div className="container compare">
        <div className="compare__copy">
          <span className="eyebrow">Compare</span>
          <h2 id="compare-title">Side by side, without the spreadsheet</h2>
          <p className="section__intro">Player Comparison will show who wins on each attribute at a glance. Here is a preview with sample numbers.</p>
          <div className="seg-group seg-group--light" role="group" aria-label="Sample matchup">
            {Object.keys(COMPARISONS).map((k) => (
              <button key={k} className="seg seg--light" aria-pressed={k === group} onClick={() => setGroup(k)}>{k}</button>
            ))}
          </div>
        </div>

        <div className="card compare__panel" ref={ref}>
          <div className="compare__names">
            <strong>{data.a.name} <span>{data.a.role}</span></strong>
            <strong>{data.b.name} <span>{data.b.role}</span></strong>
          </div>
          <ul className="compare__rows">
            {data.stats.map(([label, a, b]) => (
              <li key={label} className="compare__row">
                <span className="compare__val">{a}</span>
                <div className="compare__track compare__track--a"><motion.i className={a >= b ? 'is-win' : ''} {...bar(a)} /></div>
                <span className="compare__label">{label}</span>
                <div className="compare__track"><motion.i className={b >= a ? 'is-win' : ''} {...bar(b)} /></div>
                <span className="compare__val">{b}</span>
              </li>
            ))}
          </ul>
          <p className="compare__note">Sample data for layout purposes. Not real player ratings.</p>
        </div>
      </div>
    </section>
  );
}
