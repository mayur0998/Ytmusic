import { bestThumbnail } from '../lib/media'

export function AlbumCard({ album, onOpen }) {
  const thumb = bestThumbnail(album.thumbnails)
  const artist = album.artists?.map((a) => a.name).join(', ') || album.artist?.name

  return (
    <button type="button" className="album-card" onClick={() => onOpen(album)}>
      <span className="album-art">
        {thumb ? <img src={thumb} alt="" loading="lazy" /> : <span className="thumb-fallback" />}
      </span>
      <span className="album-name">{album.name}</span>
      <span className="album-artist">{artist}</span>
    </button>
  )
}