import { motion } from 'framer-motion';
import { Reveal, fade } from '../ui/motion.jsx';
import { EXPLORE } from '../../data/home.js';

export default function Explore({ onSoon }) {
  return (
    <section id="explore" className="section" aria-labelledby="explore-title">
      <div className="container">
        <div className="section__head">
          <h2 id="explore-title">Everything you need to play smarter</h2>
          <p className="section__intro">Six areas, one hub. Each one is being built right now.</p>
        </div>
        <Reveal className="explore__grid">
          {EXPLORE.map((item) => (
            <motion.button key={item.id} variants={fade} className={`explore__item explore__item--${item.id}`} onClick={() => onSoon(item.title)}>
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
