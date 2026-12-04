import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { useLang } from '../lib/useLang';
import { SectionHead, Reveal } from './Section';
import {
  fetchRelease,
  formatBytes,
  formatDate,
  RELEASES_URL,
  mirrorUrl,
  LATEST_APK_URL,
  LATEST_SUMS_URL,
  MIRRORS,
  type Mirror,
  type ReleaseInfo,
} from '../lib/release';
import './Download.css';

const SIGNING_CERT_SHA256 =
  '4ee73fe8f5f2eda7b8c4482ae5c0484440830857218b39f0e84a463eb85378cd';

const BUNDLED_KMIS = [
  'android12-5.10',
  'android13-5.10',
  'android13-5.15',
  'android14-5.15',
  'android14-6.1',
  'android15-6.6',
  'android16-6.12',
  'android17-6.18',
];

const VERIFY_CMDS = [
  { id: 'win', label: 'Windows', cmd: 'certutil -hashfile XenonSU-release.apk SHA256' },
  { id: 'unix', label: 'macOS / Linux', cmd: 'sha256sum -c SHA256SUMS' },
  { id: 'adb', label: 'Android / ADB', cmd: 'adb shell sha256sum /sdcard/Download/XenonSU-release.apk' },
] as const;

const SPRING = { type: 'spring' as const, stiffness: 360, damping: 30, mass: 0.7 };

export function DownloadSection() {
  const { lang, dict } = useLang();
  const d = dict.download;
  const [rel, setRel] = useState<ReleaseInfo | null>(null);
  const [failed, setFailed] = useState(false);
  const [mirror, setMirror] = useState<Mirror | null>(null);
  const [copiedKey, setCopiedKey] = useState<'cert' | 'cmd' | null>(null);
  const [cmdIdx, setCmdIdx] = useState(0);

  const downloadHref = useMemo(
    () => (mirror ? mirrorUrl(LATEST_APK_URL, mirror.prefix) : LATEST_APK_URL),
    [mirror],
  );

  const sumsHref = useMemo(
    () => (mirror ? mirrorUrl(LATEST_SUMS_URL, mirror.prefix) : LATEST_SUMS_URL),
    [mirror],
  );

  const activeCmd = VERIFY_CMDS[cmdIdx];

  const copyText = async (text: string, which: 'cert' | 'cmd') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(which);
      window.setTimeout(() => setCopiedKey(prev => (prev === which ? null : prev)), 1800);
    } catch {
      /* clipboard optional */
    }
  };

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
    <section className="section shell dl-page" id="download">
      <SectionHead kicker={d.kicker} title={d.title} lead={d.lead} align="center" />

      <Reveal>
        <div className="dl">
          <div className="dl__main">
            <div className="dl__top">
              <div className="dl__badge">
                <span className="dl__dot" />
                {d.latest}
              </div>
              <span className="dl__route">
                {mirror ? `${d.mirror} · ${mirror.label}` : 'github.com'}
              </span>
            </div>

            {!rel && <p className="dl__loading">{d.loading}</p>}

            {rel && (
              <>
                <div className="dl__headline">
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
                  <a className="pill pill--ghost" href={sumsHref} target="_blank" rel="noreferrer noopener">
                    {d.shaSums}
                  </a>
                  <a className="pill pill--ghost" href={RELEASES_URL} target="_blank" rel="noreferrer noopener">
                    {dict.footer.releases}
                  </a>
                </div>

                {failed && <p className="dl__warn">{d.unavailable}</p>}

                {/* Interactive platform checksum command switcher */}
                <div className="dl__verify">
                  <div className="dl__verify-head">
                    <span>{d.checksum}</span>
                    <div className="dl__verify-tabs" role="tablist">
                      {VERIFY_CMDS.map((item, i) => (
                        <button
                          key={item.id}
                          type="button"
                          role="tab"
                          aria-selected={cmdIdx === i}
                          className={`dl__vtab${cmdIdx === i ? ' is-on' : ''}`}
                          onClick={() => setCmdIdx(i)}
                        >
                          {cmdIdx === i && (
                            <motion.span layoutId="dl-vpill" className="dl__vpill" transition={SPRING} />
                          )}
                          <span>{item.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="dl__cmdbox">
                    <code>{activeCmd.cmd}</code>
                    <button
                      type="button"
                      className="dl__copy"
                      onClick={() => copyText(activeCmd.cmd, 'cmd')}
                    >
                      {copiedKey === 'cmd' ? d.copied : d.copy}
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>

          <aside className="dl__side">
            <div className="dl__mirror">
              <h4>{d.source}</h4>
              <p>{d.mirrorNote}</p>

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
            </div>
          </aside>
        </div>
      </Reveal>

      {/* Dedicated full-width Security & Bundled LKM Matrix */}
      <Reveal delay={0.06}>
        <div className="dl__security">
          <div className="dl__sec-card">
            <div className="dl__cert-head">
              <h4>{d.signingKey}</h4>
              <button
                type="button"
                className="dl__copy"
                onClick={() => copyText(SIGNING_CERT_SHA256, 'cert')}
              >
                {copiedKey === 'cert' ? d.copied : d.copy}
              </button>
            </div>
            <code className="dl__cert-hash">{SIGNING_CERT_SHA256}</code>
            <p className="dl__hint">{d.checksumBody}</p>
          </div>

          <div className="dl__sec-card">
            <h4>{d.kmiBundled}</h4>
            <div className="dl__kmi-grid">
              {BUNDLED_KMIS.map(k => (
                <div className="dl__kmi-item" key={k}>
                  <i aria-hidden="true" />
                  <code>{k}</code>
                </div>
              ))}
            </div>
          </div>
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
