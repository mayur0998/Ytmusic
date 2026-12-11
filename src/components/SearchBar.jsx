import { useEffect, useRef, useState } from 'react'
import { getSuggestions, searchMusic } from '../lib/api'
import { IconSearch } from './Icons'

export function SearchBar({ onResults, autoFocus }) {
  const [query, setQuery] = useState('')
  const [suggestions, setSuggestions] = useState([])
  const [loading, setLoading] = useState(false)
  const [open, setOpen] = useState(false)
  const debounceRef = useRef()
  const abortRef = useRef()

  useEffect(() => {
    if (!query.trim()) {
      setSuggestions([])
      return undefined
    }
    clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(async () => {
      try {
        abortRef.current?.abort()
        const ac = new AbortController()
        abortRef.current = ac
        const list = await getSuggestions(query, ac.signal)
        setSuggestions(Array.isArray(list) ? list.slice(0, 8) : [])
      } catch {
        /* ignore */
      }
    }, 280)
    return () => clearTimeout(debounceRef.current)
  }, [query])

  async function runSearch(q) {
    const term = (q ?? query).trim()
    if (!term) return
    setLoading(true)
    setOpen(false)
    onResults?.(null, term, null, { loading: true })
    try {
      abortRef.current?.abort()
      const ac = new AbortController()
      abortRef.current = ac
      const data = await searchMusic(term, ac.signal)
      onResults?.(data, term, null, { loading: false })
    } catch (e) {
      onResults?.(null, term, e.message, { loading: false })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="search-wrap">
      <form
        className="search-form"
        onSubmit={(e) => {
          e.preventDefault()
          runSearch()
        }}
      >
        <IconSearch className="search-icon" />
        <input
          type="search"
          className="search-input"
          placeholder="Songs, artists, albums…"
          value={query}
          autoFocus={autoFocus}
          onChange={(e) => {
            setQuery(e.target.value)
            setOpen(true)
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          aria-label="Search music"
          autoComplete="off"
        />
        <button type="submit" className={`search-btn ${loading ? 'search-btn--busy' : ''}`} disabled={loading}>
          {loading ? <span className="search-spinner" aria-hidden /> : 'Search'}
        </button>
      </form>

      {open && suggestions.length > 0 && (
        <ul className="suggestions" role="listbox">
          {suggestions.map((s) => (
            <li key={s}>
              <button
                type="button"
                role="option"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  setQuery(s)
                  runSearch(s)
                }}
              >
                {s}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}