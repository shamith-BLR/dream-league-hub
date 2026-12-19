import { BrandMark } from './Header.jsx';
import { NAV } from '../../data/home.js';

export default function Footer({ onSoon }) {
  return (
    <footer className="site-footer">
      <div className="container footer__grid">
        <div className="footer__brand">
          <a className="brand" href="#" aria-label="Dream League Hub home"><BrandMark />Dream League Hub</a>
          <p>Your Ultimate Dream League Soccer Knowledge &amp; Community Platform.</p>
        </div>
        <nav aria-label="Footer">
          <ul className="footer__links">
            {NAV.map((item) => (
              <li key={item.href}>
                <a href={item.href} onClick={(e) => { e.preventDefault(); onSoon(item.title); }}>{item.title}</a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="container footer__legal">
        <p>Dream League Hub is an independent fan project. It is not affiliated with, endorsed by or sponsored by First Touch Games. Dream League Soccer is a trademark of its respective owner.</p>
        <p>© {new Date().getFullYear()} Dream League Hub</p>
      </div>
    </footer>
  );
}
