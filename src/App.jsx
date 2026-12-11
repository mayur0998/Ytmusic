import { useCallback, useEffect, useState } from 'react'
import { PlayerProvider, usePlayer } from './context/PlayerContext'
import { getHealth } from './lib/api'
import { useIsMobile } from './hooks/useBreakpoint'
import { AppHeader } from './components/AppHeader'
import { AlbumCard } from './components/AlbumCard'
import { AlbumView } from './components/AlbumView'
import { DesktopPlayerRail } from './components/DesktopPlayerRail'
import { HomeView } from './components/HomeView'
import { MobileNav, Sidebar } from './components/Sidebar'
import { FullscreenPlayer } from './components/FullscreenPlayer'
import { NowPlaying } from './components/NowPlaying'
import { SearchResultsSkeleton } from './components/Skeleton'
import { TrackRow } from './components/TrackRow'
import './App.css'

function AppShell() {
  const isMobile = useIsMobile()
  const [view, setView] = useState('home')
  const [apiOk, setApiOk] = useState(null)
  const [search, setSearch] = useState(null)
  const [searchError, setSearchError] = useState(null)
  const [searchLoading, setSearchLoading] = useState(false)
  const [album, setAlbum] = useState(null)
  const { playSong, playSongs, track, extendQueueFromUpNext } = usePlayer()

  useEffect(() => {
    const tick = () =>
      getHealth()
        .then((h) => setApiOk(h.ok))
        .catch(() => setApiOk(false))
    tick()
    const id = setInterval(tick, 5000)
    return () => clearInterval(id)
  }, [])

  const navView = view === 'album' ? 'albums' : view
  const headerView = view === 'album' ? 'album' : view

  const navigate = useCallback((v) => {
    setView(v)
    if (v !== 'album') setAlbum(null)
  }, [])

  const openAlbum = useCallback((item) => {
    const id = item.albumId || item.playlistId
    if (!id) return
    setAlbum({ albumId: id, preview: item })
    setView('album')
  }, [])

  const handleSearch = useCallback((data, term, err, meta) => {
    if (meta?.loading) {
      setSearchLoading(true)
      setSearchError(null)
      if (view !== 'search') setView('search')
      return
    }
    setSearchLoading(false)
    setSearchError(err || null)
    if (data) {
      setSearch({
        ...data,
        songs: Array.isArray(data.songs) ? data.songs : [],
        albums: Array.isArray(data.albums) ? data.albums : [],
        term: term || data.term,
      })
    }
    if (view !== 'search') setView('search')
  }, [view])

  function handlePlaySong(song, list, index) {
    if (list?.length) playSongs(list, index)
    else {
      playSong(song)
      extendQueueFromUpNext(song.videoId)
    }
  }

  const showSearch = isMobile ? view === 'home' || view === 'search' : true

  return (
    <div
      className={[
        'app-shell',
        isMobile ? 'layout-mobile' : 'layout-desktop',
        track ? 'has-track' : '',
      ].join(' ')}
    >
      <Sidebar view={navView} onNavigate={navigate} />

      <div className="main-stage">
        <main className="main">
          {apiOk === false && (
            <p className="banner error">
              Music API unreachable — open <code>/api/health</code>. On Vercel, push the{' '}
              <code>api/</code> folder and redeploy; set <code>YTMUSIC_COOKIES</code> in project env if needed.
            </p>
          )}

          <AppHeader
            view={headerView}
            onSearch={handleSearch}
            showSearch={showSearch}
          />

          <div className="content">
            {view === 'home' && !album && <HomeView onOpenAlbum={openAlbum} />}

            {view === 'search' && (
              <div className="search-results">
                {searchLoading && <SearchResultsSkeleton />}
                {!searchLoading && searchError && <p className="state-msg error">{searchError}</p>}
                {!searchLoading && !search && !searchError && (
                  <p className="state-msg">Try “lofi”, an artist name, or a soundtrack.</p>
                )}
                {!searchLoading && search && (
                  <>
                    <p className="spec-label results-kicker">/results</p>
                    <h2 className="results-title">
                      “{search.term}”
                    </h2>

                    {search.songs?.length > 0 && (
                      <section className="content-section">
                        <h3 className="section-title">Songs</h3>
                        <div className="track-list">
                          {search.songs.map((song, i) => (
                            <TrackRow
                              key={song.videoId}
                              song={song}
                              index={i}
                              active={track?.videoId === song.videoId}
                              onPlay={(s) => handlePlaySong(s, search.songs, i)}
                            />
                          ))}
                        </div>
                      </section>
                    )}

                    {search.albums?.length > 0 && (
                      <section className="content-section">
                        <h3 className="section-title">Albums</h3>
                        <div className="album-grid">
                          {search.albums.map((a) => (
                            <AlbumCard key={a.albumId} album={a} onOpen={openAlbum} />
                          ))}
                        </div>
                      </section>
                    )}
                  </>
                )}
              </div>
            )}

            {view === 'albums' && !album && (
              <div className="albums-placeholder content-section">
                <p className="spec-label">/albums</p>
                <h2 className="display-title sm">
                  Open an <em>album</em> from Home or Search.
                </h2>
                <p className="subtitle">Full artwork, credits, and tracklists live here.</p>
              </div>
            )}

            {view === 'album' && album && (
              <AlbumView
                albumId={album.albumId}
                preview={album.preview}
                onBack={() => {
                  setAlbum(null)
                  setView('home')
                }}
              />
            )}
          </div>
        </main>

      </div>

      {!isMobile && <DesktopPlayerRail />}

      <FullscreenPlayer />
      {isMobile && <NowPlaying />}
      <MobileNav view={navView} onNavigate={navigate} />
    </div>
  )
}

export default function App() {
  return (
    <PlayerProvider>
      <AppShell />
    </PlayerProvider>
  )
}