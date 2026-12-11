import { useEffect, useState } from 'react'
import { getHome } from '../lib/api'
import { bestThumbnail } from '../lib/media'
import { usePlayer } from '../context/PlayerContext'
import { AlbumCard } from './AlbumCard'
import { HomeSkeleton } from './Skeleton'
import { TrackRow } from './TrackRow'

function SectionBlock({ section, onPlaySong, onOpenAlbum, activeId }) {
  const contents = Array.isArray(section?.contents) ? section.contents : []
  const thumbItems = contents.filter((c) => c.thumbnails?.length)

  if (!thumbItems.length) return null

  const isAlbumGrid = thumbItems.every((c) => c.type === 'ALBUM' || c.albumId)

  return (
    <section className="home-section content-section">
      <h2 className="section-title">{section.title}</h2>
      {isAlbumGrid ? (
        <div className="album-grid">
          {thumbItems.map((item) => (
            <AlbumCard key={item.albumId || item.playlistId || item.name} album={item} onOpen={onOpenAlbum} />
          ))}
        </div>
      ) : (
        <div className="track-list">
          {thumbItems
            .filter((c) => c.type === 'SONG' && c.videoId)
            .map((song, i) => (
              <TrackRow
                key={song.videoId}
                song={song}
                index={i}
                active={activeId === song.videoId}
                onPlay={onPlaySong}
              />
            ))}
        </div>
      )}
    </section>
  )
}

export function HomeView({ onOpenAlbum }) {
  const { playSong, playSongs, track, extendQueueFromUpNext } = usePlayer()
  const [sections, setSections] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    getHome()
      .then((data) => setSections(Array.isArray(data) ? data : []))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  function handlePlay(song) {
    playSong(song)
    extendQueueFromUpNext(song.videoId)
  }

  function handlePlaySection(songs, start) {
    playSongs(songs, start)
  }

  if (loading) return <HomeSkeleton />
  if (error) return <p className="state-msg error">{error}</p>

  return (
    <div className="home-view">
      {sections.map((section) => {
        const contents = Array.isArray(section?.contents) ? section.contents : []
        const songs = contents.filter((c) => c.type === 'SONG' && c.videoId)
        if (songs.length > 0 && contents.length === songs.length) {
          return (
            <section key={section.title} className="home-section content-section">
              <div className="section-head">
                <h2 className="section-title">{section.title}</h2>
                <button type="button" className="text-btn" onClick={() => handlePlaySection(songs, 0)}>
                  Play all
                </button>
              </div>
              <div className="track-list">
                {songs.map((song, i) => (
                  <TrackRow
                    key={song.videoId}
                    song={song}
                    index={i}
                    active={track?.videoId === song.videoId}
                    onPlay={handlePlay}
                  />
                ))}
              </div>
            </section>
          )
        }

        return (
          <SectionBlock
            key={section.title}
            section={section}
            onPlaySong={handlePlay}
            onOpenAlbum={onOpenAlbum}
            activeId={track?.videoId}
          />
        )
      })}
    </div>
  )
}