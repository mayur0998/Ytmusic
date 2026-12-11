function Bone({ className = '', style }) {
  return <span className={`skel ${className}`} style={style} aria-hidden />
}

export function TrackListSkeleton({ rows = 8 }) {
  return (
    <div className="track-list track-list--skeleton" aria-busy="true" aria-label="Loading tracks">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="track-row-skel">
          <Bone className="skel-circle sm" />
          <Bone className="skel-square" />
          <span className="track-row-skel-meta">
            <Bone className="skel-line lg" />
            <Bone className="skel-line sm" />
          </span>
          <Bone className="skel-line md hide-mobile" />
          <Bone className="skel-line xs" />
        </div>
      ))}
    </div>
  )
}

export function HomeSkeleton() {
  return (
    <div className="home-skeleton" aria-busy="true" aria-label="Loading home">
      {[0, 1].map((block) => (
        <section key={block} className="content-section">
          <Bone className="skel-line title" />
          <TrackListSkeleton rows={block === 0 ? 7 : 5} />
        </section>
      ))}
    </div>
  )
}

export function AlbumGridSkeleton({ count = 6 }) {
  return (
    <div className="album-grid album-grid--skeleton" aria-busy="true">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="album-card-skel">
          <Bone className="skel-square lg" />
          <Bone className="skel-line md" />
          <Bone className="skel-line sm" />
        </div>
      ))}
    </div>
  )
}

export function SearchResultsSkeleton() {
  return (
    <div className="search-skeleton" aria-busy="true" aria-label="Loading search">
      <Bone className="skel-line title" />
      <Bone className="skel-line lg" style={{ maxWidth: 280 }} />
      <section className="content-section">
        <Bone className="skel-line md" style={{ maxWidth: 100 }} />
        <TrackListSkeleton rows={6} />
      </section>
      <section className="content-section">
        <Bone className="skel-line md" style={{ maxWidth: 100 }} />
        <AlbumGridSkeleton count={4} />
      </section>
    </div>
  )
}

export function AlbumViewSkeleton() {
  return (
    <div className="album-skeleton" aria-busy="true" aria-label="Loading album">
      <Bone className="skel-line sm" style={{ maxWidth: 72, marginBottom: 12 }} />
      <div className="album-hero-skel">
        <Bone className="skel-square hero" />
        <span className="album-hero-skel-text">
          <Bone className="skel-line sm" style={{ maxWidth: 80 }} />
          <Bone className="skel-line title" />
          <Bone className="skel-line md" />
          <Bone className="skel-pill" />
        </span>
      </div>
      <TrackListSkeleton rows={10} />
    </div>
  )
}

export function PlayerRailSkeleton() {
  return (
    <aside className="player-rail player-rail--skeleton glass-panel" aria-busy="true" aria-label="Loading player">
      <Bone className="skel-square rail-art" />
      <Bone className="skel-line sm" style={{ width: '40%' }} />
      <Bone className="skel-line title" />
      <Bone className="skel-line md" />
      <Bone className="skel-line scrub" />
      <div className="rail-skel-controls">
        <Bone className="skel-circle md" />
        <Bone className="skel-circle lg" />
        <Bone className="skel-circle md" />
      </div>
      <Bone className="skel-pill wide" />
    </aside>
  )
}
