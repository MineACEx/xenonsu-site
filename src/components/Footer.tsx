import { Link } from 'react-router-dom';
import { useLang } from '../lib/useLang';
import { Logo } from './Marks';
import { SOURCE_URL, RELEASES_URL } from '../lib/release';
import './Footer.css';

export function Footer() {
  const { lang, dict } = useLang();
  const f = dict.footer;
  const year = new Date().getFullYear();

  return (
    <footer className="foot">
      <div className="foot__inner shell">
        <div className="foot__lead">
          <Link to={`/${lang}`} className="foot__brand" aria-label="XenonSU">
            <Logo size={22} />
            <span>XenonSU</span>
          </Link>
          <p className="foot__tagline">{f.tagline}</p>
        </div>

        <nav className="foot__cols" aria-label="footer">
          <div className="foot__col">
            <h5>{f.product}</h5>
            <Link to={`/${lang}/docs`}>{f.docs}</Link>
            <Link to={`/${lang}/download`}>{f.download}</Link>
            {/* The repository has no Discussions tab; the real channels are
                Telegram and a QQ channel, both listed on the community page. */}
            <Link to={`/${lang}/docs/community`}>{f.community}</Link>
          </div>

          <div className="foot__col">
            <h5>{f.project}</h5>
            <a href={SOURCE_URL} target="_blank" rel="noreferrer noopener">
              {f.source}
            </a>
            <a href={RELEASES_URL} target="_blank" rel="noreferrer noopener">
              {f.releases}
            </a>
            <a href={`${SOURCE_URL}/issues`} target="_blank" rel="noreferrer noopener">
              {f.issues}
            </a>
          </div>

          <div className="foot__col">
            <h5>{f.licence}</h5>
            <a href={`${SOURCE_URL}/blob/main/LICENSE`} target="_blank" rel="noreferrer noopener">
              GPL-3.0
            </a>
            <a href="https://github.com/tiann/KernelSU" target="_blank" rel="noreferrer noopener">
              KernelSU
            </a>
            <a href="https://github.com/suqi8/coui" target="_blank" rel="noreferrer noopener">
              COUI
            </a>
          </div>
        </nav>
      </div>

      <div className="foot__base shell">
        <span>
          © {year} XenonSU · {f.built}
        </span>
        <span>{f.credits}</span>
      </div>
    </footer>
  );
}
