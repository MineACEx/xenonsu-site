import { useEffect, useMemo, useState } from 'react';
import { useLang } from '../lib/useLang';
import { SectionHead, Reveal } from './Section';
import {
  fetchRelease,
  formatBytes,
  formatDate,
  RELEASES_URL,
  mirrorUrl,
  LATEST_APK_URL,
  MIRRORS,
  type Mirror,
  type ReleaseInfo,
} from '../lib/release';
import './Download.css';

export function DownloadSection() {
  const { lang, dict } = useLang();
  const d = dict.download;
  const [rel, setRel] = useState<ReleaseInfo | null>(null);
  const [failed, setFailed] = useState(false);
  const [mirror, setMirror] = useState<Mirror | null>(null);

  // The href never carries a tag: `releases/latest/download/...` is a redirect
  // GitHub maintains, so this link survives every future release. The API value is
  // used for display only.
  const downloadHref = useMemo(
    () => (mirror ? mirrorUrl(LATEST_APK_URL, mirror.prefix) : LATEST_APK_URL),
    [mirror],
  );

  useEffect(() => {
    let alive = true;
    fetchRelease().then(r => {
      if (!alive) return;
      setRel(r);
      setFailed(r.source === 'fallback' && !r.apk);
    });
    return () => {
      alive = false;
    };
  }, []);

  return (
    <section className="section shell" id="download">
      <SectionHead kicker={d.kicker} title={d.title} lead={d.lead} />

      <Reveal>
        <div className="dl">
          <div className="dl__main">
            <div className="dl__badge">
              <span className="dl__dot" />
              {d.latest}
            </div>

            {!rel && <p className="dl__loading">{d.loading}</p>}

            {rel && (
              <>
                <h3 className="dl__version">{rel.tag}</h3>
                <div className="dl__facts">
                  <div>
                    <span>{d.version}</span>
                    <b>{rel.name.replace(/^XenonSU\s*/i, '') || rel.tag}</b>
                  </div>
                  <div>
                    <span>{d.size}</span>
                    <b>{rel.apk ? formatBytes(rel.apk.size) : '—'}</b>
                  </div>
                  <div>
                    <span>{d.published}</span>
                    <b>{formatDate(rel.publishedAt, lang)}</b>
                  </div>
                </div>

                <div className="dl__actions">
                  <a
                    className="pill pill--solid pill--lift dl__cta"
                    href={downloadHref}
                    rel="noreferrer noopener"
                  >
                    {d.direct}
                    <ArrowDown />
                  </a>
                  <a className="pill pill--ghost" href={RELEASES_URL} target="_blank" rel="noreferrer noopener">
                    {dict.footer.releases}
                  </a>
                </div>

                {failed && <p className="dl__warn">{d.unavailable}</p>}
              </>
            )}
          </div>

          <aside className="dl__side">
            <div className="dl__mirror">
              <h4>{d.source}</h4>
              <p>{d.mirrorNote}</p>

              {/* Two explicit options instead of an assumed mirror. A reader
                  whose network reaches GitHub directly should not have to
                  discover that the mirror was a default. */}
              <div className="dl__picker" role="radiogroup" aria-label={d.source}>
                <button
                  type="button"
                  role="radio"
                  aria-checked={mirror === null}
                  className={`dl__opt${mirror === null ? ' is-on' : ''}`}
                  onClick={() => setMirror(null)}
                >
                  <span className="dl__optdot" />
                  <span className="dl__optlabel">{d.noMirror}</span>
                  <em>github.com</em>
                </button>

                {MIRRORS.map(m => (
                  <button
                    key={m.id}
                    type="button"
                    role="radio"
                    aria-checked={mirror?.id === m.id}
                    className={`dl__opt${mirror?.id === m.id ? ' is-on' : ''}`}
                    onClick={() => setMirror(m)}
                  >
                    <span className="dl__optdot" />
                    <span className="dl__optlabel">{d.mirror}</span>
                    <em>{m.label}</em>
                  </button>
                ))}
              </div>

              <p className="dl__hint">{d.checksumBody.split(/[。.]/)[0]}.</p>
            </div>
          </aside>
        </div>
      </Reveal>
    </section>
  );
}

function ArrowDown() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M8 2.6v9.2M4 8l4 4 4-4"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
