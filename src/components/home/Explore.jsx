import { motion } from 'framer-motion';
import { Reveal, fade } from '../ui/motion.jsx';
import { EXPLORE } from '../../data/home.js';

const I = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' };
const ICONS = {
  players: <svg viewBox="0 0 24 24" {...I}><ellipse cx="12" cy="6" rx="7" ry="3" /><path d="M5 6v6c0 1.700 3.100 3 7 3s7-1.300 7-3V6M5 12v6c0 1.700 3.100 3 7 3s7-1.300 7-3v-6" /></svg>,
  compare: <svg viewBox="0 0 24 24" {...I}><path d="M8 4L4 8l4 4M4 8h13M16 12l4 4-4 4M20 16H7" /></svg>,
  tactics: <svg viewBox="0 0 24 24" {...I}><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M12 4v16M3 12h4M17 12h4" /><circle cx="12" cy="12" r="2.500" /></svg>,
  career: <svg viewBox="0 0 24 24" {...I}><path d="M4 19l5-6 4 3 7-9" /><path d="M15 7h5v5" /></svg>,
  academy: <svg viewBox="0 0 24 24" {...I}><path d="M2 9l10-5 10 5-10 5z" /><path d="M6 11.500V16c0 1.200 2.700 3 6 3s6-1.800 6-3v-4.500" /></svg>,
  community: <svg viewBox="0 0 24 24" {...I}><circle cx="9" cy="8" r="3.500" /><path d="M2.500 20c.5-3.500 3-5.500 6.500-5.500s6 2 6.500 5.500" /><circle cx="17" cy="9" r="2.500" /><path d="M17 14c2.500 0 4 1.500 4.500 4.500" /></svg>,
};
const Arrow = () => <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.800" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" /></svg>;

export default function Explore({ onSoon }) {
  return (
    <section id="explore" className="section section--light" aria-labelledby="explore-title">
      <div className="container">
        <div className="section__head">
          <span className="eyebrow">What is coming</span>
          <h2 id="explore-title">Everything you need to play smarter</h2>
          <p className="section__intro">Six areas, one hub. Each one is being built right now.</p>
        </div>
        <Reveal className="explore__grid">
          {EXPLORE.map((item) => (
            <motion.button key={item.id} variants={fade} className={`explore__item explore__item--${item.id}`} onClick={() => onSoon(item.title)}>
              <span className="explore__icon" aria-hidden="true">{ICONS[item.id]}</span>
              <span className="explore__arrow" aria-hidden="true"><Arrow /></span>
              <span className="pill">In development</span>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </motion.button>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
