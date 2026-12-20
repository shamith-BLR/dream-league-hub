import { BrandMark } from './Header.jsx';
import { ROUTES } from '../../config/routes.js';

export default function Footer({ onSoon }) {
  return (
    <footer className="site-footer on-dark">
      <div className="container footer__grid">
        <div className="footer__brand">
          <a className="brand" href="/" aria-label="Dream League Hub home" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }}><BrandMark /><span>Dream League Hub</span></a>
          <p>Your Ultimate Dream League Soccer Knowledge &amp; Community Platform.</p>
        </div>
        <nav aria-label="Footer">
          <ul className="footer__links">
            {ROUTES.map((item) => (
              <li key={item.id}>
                <a href={item.path} onClick={(e) => { e.preventDefault(); if (item.status === 'soon') onSoon(item.title); else window.scrollTo({ top: 0, behavior: 'smooth' }); }}>{item.title}</a>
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
