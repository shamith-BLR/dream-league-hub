import { JOURNAL } from '../../data/home.js';

function BoardArt() {
  return (
    <svg viewBox="0 0 480 300" className="journal__art" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      <rect width="480" height="300" fill="#DCE9DF" />
      <g stroke="#244B35" strokeOpacity=".35" strokeWidth="2" fill="none">
        <rect x="24" y="24" width="432" height="252" rx="3" />
        <line x1="240" y1="24" x2="240" y2="276" />
        <circle cx="240" cy="150" r="48" />
        <rect x="24" y="90" width="76" height="120" />
        <rect x="380" y="90" width="76" height="120" />
      </g>
      <g stroke="#244B35" strokeWidth="3" strokeLinecap="round" fill="none" strokeDasharray="2 9">
        <path d="M110 210C150 160 190 140 250 150" />
        <path d="M250 150C300 100 340 90 390 120" />
        <path d="M250 150C290 200 330 215 380 190" />
      </g>
      <g fill="#244B35">
        <circle cx="110" cy="210" r="11" /><circle cx="250" cy="150" r="11" />
        <circle cx="390" cy="120" r="11" /><circle cx="380" cy="190" r="11" />
        <circle cx="170" cy="90" r="11" opacity=".55" /><circle cx="170" cy="215" r="11" opacity=".55" />
      </g>
    </svg>
  );
}

export default function Journal({ onSoon }) {
  const { featured, list } = JOURNAL;
  return (
    <section className="section" aria-labelledby="journal-title">
      <div className="container">
        <div className="section__head">
          <h2 id="journal-title">From the hub</h2>
          <p className="section__intro">Guides, breakdowns and match-day notes will be published here. These are sample headlines.</p>
        </div>
        <div className="journal">
          <button className="journal__feature card" onClick={() => onSoon('Articles')}>
            <BoardArt />
            <span className="journal__body">
              <span className="pill">{featured.tag}</span>
              <h3>{featured.title}</h3>
              <span className="journal__meta">{featured.time}</span>
            </span>
          </button>
          <ul className="journal__list">
            {list.map((a) => (
              <li key={a.title}>
                <button className="journal__row" onClick={() => onSoon('Articles')}>
                  <span className="journal__tag">{a.tag}</span>
                  <span className="journal__row-title">{a.title}</span>
                  <span className="journal__meta">{a.time}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
