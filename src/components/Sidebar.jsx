import { IconAlbum, IconHome, IconMusic, IconSearch } from './Icons'

const nav = [
  { id: 'home', label: 'Home', Icon: IconHome },
  { id: 'search', label: 'Search', Icon: IconSearch },
  { id: 'albums', label: 'Albums', Icon: IconAlbum },
]

export function Sidebar({ view, onNavigate }) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="brand-mark" aria-hidden>
          <IconMusic />
        </span>
        <div className="brand-text">
          <strong>Wave</strong>
          <span>Music</span>
        </div>
      </div>

      <nav className="side-nav" aria-label="Main">
        {nav.map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            className={`side-link ${view === id ? 'active' : ''}`}
            onClick={() => onNavigate(id)}
          >
            <Icon />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      <p className="side-note">
        Powered by{' '}
        <a href="https://mayur-developer.lovable.app" target="_blank" rel="noreferrer">
          Mayur.Dev
        </a>
      </p>
    </aside>
  )
}

export function MobileNav({ view, onNavigate }) {
  return (
    <nav className="mobile-nav" aria-label="Main">
      {nav.map(({ id, label, Icon }) => (
        <button
          key={id}
          type="button"
          className={`mobile-link ${view === id ? 'active' : ''}`}
          onClick={() => onNavigate(id)}
        >
          <Icon />
          <span>{label}</span>
        </button>
      ))}
    </nav>
  )
}