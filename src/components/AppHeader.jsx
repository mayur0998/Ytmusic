import { IconMusic } from './Icons'
import { SearchBar } from './SearchBar'

export function AppHeader({ view, onSearch, showSearch }) {
  const titles = {
    home: { label: '/home · mix', title: 'Listen', accent: 'without friction.' },
    search: { label: '/search', title: 'Find', accent: 'your sound.' },
    albums: { label: '/albums', title: 'Full', accent: 'collections.' },
    album: { label: '/album', title: 'Track', accent: 'by track.' },
  }

  const meta = titles[view] || titles.home

  return (
    <header className="app-header">
      <div className="header-copy hide-mobile">
        <p className="spec-label">{meta.label}</p>
        <h1 className="display-title">
          {meta.title} <em>{meta.accent}</em>
        </h1>
      </div>

      <div className="header-mobile-brand show-mobile-only">
        <span className="brand-mark sm" aria-hidden>
          <IconMusic />
        </span>
        <span className="brand-text">
          <strong>Wave</strong> Music
        </span>
      </div>

      {showSearch ? (
        <div className="header-search">
          <SearchBar onResults={onSearch} autoFocus={view === 'search'} />
        </div>
      ) : null}
    </header>
  )
}