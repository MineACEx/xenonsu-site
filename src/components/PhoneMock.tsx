import { useLang } from '../lib/useLang';
import './PhoneMock.css';

/**
 * A device frame drawn in CSS, not an image.
 *
 * The layout follows the real manager screen: a status row, one wide "working"
 * card, two stat tiles, a grouped info card, and a floating tab pill.
 *
 * All copy comes from the dictionary, so the mock reads in the reader's own
 * language instead of staying Chinese on the English page.
 *
 * Every card, tile and the tab pill share one radius and one inner padding, so
 * the spacing is even the way it is on the real screen.
 */
const TAB_PATHS = [
  'M4 11.2 12 4l8 7.2V19a1 1 0 0 1-1 1h-4.2v-5.2H9.2V20H5a1 1 0 0 1-1-1z',
  'M12 3.2 5.4 6.4v4.8c0 4 2.8 7.2 6.6 8.6 3.8-1.4 6.6-4.6 6.6-8.6V6.4z',
  'M9.4 3h1.2v3.6a1.4 1.4 0 0 0 2.8 0V3h1.2a1 1 0 0 1 1 1v3.4H19a1 1 0 1 1 0 2h-3.4v4.2H19a1 1 0 1 1 0 2h-3.4V20a1 1 0 0 1-1 1h-1.2v-3.6a1.4 1.4 0 0 0-2.8 0V21H9.4a1 1 0 0 1-1-1v-4.4H5a1 1 0 1 1 0-2h3.4V9.4H5a1 1 0 1 1 0-2h3.4V4a1 1 0 0 1 1-1z',
  'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zm7 3.6a7 7 0 0 0 0-1.2l2-1.4-2-3.4-2.3.9a7 7 0 0 0-1-.6l-.3-2.4H9.6L9.3 6.9a7 7 0 0 0-1 .6L6 6.6l-2 3.4 2 1.4a7 7 0 0 0 0 1.2l-2 1.4 2 3.4 2.3-.9a7 7 0 0 0 1 .6l.3 2.4h4.8l.3-2.4a7 7 0 0 0 1-.6l2.3.9 2-3.4z',
];

export function PhoneMock() {
  const { dict } = useLang();
  const m = dict.mock;

  const tabs = [m.tabHome, m.tabSuperuser, m.tabModules, m.tabSettings];

  return (
    <div className="phone" aria-hidden="true">
      <div className="phone__glow" />
      <div className="phone__frame">
        <div className="phone__screen">
          <div className="phone__status">
            <span className="phone__time">{m.time}</span>
            <span className="phone__sys">
              <i />
              <i />
              <i />
            </span>
          </div>

          <div className="phone__top">
            <h4>{m.title}</h4>
            <span className="phone__power">
              <svg viewBox="0 0 24 24" fill="none">
                <path d="M12 3.8v7" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
                <path
                  d="M7.6 6.6a7 7 0 1 0 8.8 0"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </div>

          <div className="phone__hero">
            <b>{m.working}</b>
            <span>{m.version}</span>
            <span>{m.lkm}</span>
          </div>

          {/* Placeholder figures, not real data: the mock illustrates layout, and
              a real module count would be stale the moment it ships. */}
          <div className="phone__stats">
            <div className="phone__stat">
              <b>0</b>
              <span>{m.superuser}</span>
            </div>
            <div className="phone__stat">
              <b>0</b>
              <span>{m.modules}</span>
            </div>
          </div>

          <div className="phone__info">
            <div className="phone__row">
              <span>{m.managerVersion}</span>
              <b className="phone__ph" />
            </div>
            <div className="phone__row">
              <span>{m.kernelVersion}</span>
              <b className="phone__ph phone__ph--wide" />
            </div>
            <div className="phone__row">
              <span>{m.device}</span>
              <b className="phone__ph phone__ph--narrow" />
            </div>
            <div className="phone__row">
              <span>{m.selinux}</span>
              <b className="phone__ph phone__ph--mid" />
            </div>
          </div>

          <div className="phone__tabs">
            {tabs.map((label, i) => (
              <span key={label} className={`phone__tab${i === 0 ? ' is-on' : ''}`}>
                <svg viewBox="0 0 24 24">
                  <path d={TAB_PATHS[i]} fill="currentColor" />
                </svg>
                <em>{label}</em>
              </span>
            ))}
          </div>
        </div>
      </div>

    </div>
  );
}
