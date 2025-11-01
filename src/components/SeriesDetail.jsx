import { useState, useEffect } from 'react'
import './SeriesDetail.css'
import { movieAPI } from '../services/api'

function SeriesDetail({ series, onMediaSelect }) {
  const [episodes, setEpisodes] = useState([])
  const [movies, setMovies] = useState([])
  const [selectedSeason, setSelectedSeason] = useState(1)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadSeasonEpisodes()
  }, [series, selectedSeason])

  useEffect(() => {
    if (series?.hasMovies) {
      loadMovies()
    }
  }, [series])

  const loadSeasonEpisodes = async () => {
    if (!series) return
    setLoading(true)
    try {
      const data = await movieAPI.getEpisodes(series.title, selectedSeason)
      setEpisodes(Array.isArray(data) ? data : [])
    } catch (err) {
      console.error('Error loading episodes:', err)
      setEpisodes([])
    } finally {
      setLoading(false)
    }
  }

  const loadMovies = async () => {
    if (!series) return
    try {
      const data = await movieAPI.getMovies(series.title)
      setMovies(Array.isArray(data) ? data : [])
    } catch (err) {
      console.error('Error loading movies:', err)
      setMovies([])
    }
  }

  const seasons = []
  for (let i = 1; i <= (series?.seasonsCount || 0); i++) {
    seasons.push(i)
  }

  return (
    <div className="series-detail">
      <div className="series-header">
        {series.bannerUrl && (
          <img src={series.bannerUrl} alt={series.title} className="series-banner" />
        )}
        <div className="series-info">
          <h2 className="series-title">{series.title}</h2>
          {series.yearStart && (
            <p className="series-year">{series.yearStart}{series.yearEnd ? ` - ${series.yearEnd}` : ''}</p>
          )}
          {series.description && (
            <p className="series-description">{series.description}</p>
          )}
          {series.genres && series.genres.length > 0 && (
            <div className="series-genres">
              {series.genres.join(', ')}
            </div>
          )}
        </div>
      </div>

      {seasons.length > 0 && (
        <div className="seasons-section">
          <h3 className="section-title">Seasons</h3>
          <div className="season-selector">
            {seasons.map(season => (
              <button
                key={season}
                className={`season-button ${selectedSeason === season ? 'active' : ''}`}
                onClick={() => setSelectedSeason(season)}
              >
                Season {season}
              </button>
            ))}
          </div>
          {loading ? (
            <div className="loading-text">Loading episodes...</div>
          ) : (
            <div className="episodes-list">
              {episodes.map(episode => (
                <div
                  key={episode.number}
                  className="episode-item"
                  onClick={() => onMediaSelect({ ...episode, season: selectedSeason }, false)}
                >
                  <span className="episode-number">E{episode.number}</span>
                  <span className="episode-title">{episode.title || episode.originalTitle || 'Untitled'}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {series.hasMovies && movies.length > 0 && (
        <div className="movies-section">
          <h3 className="section-title">Movies</h3>
          <div className="movies-list">
            {movies.map(movie => (
              <div
                key={movie.number}
                className="movie-item"
                onClick={() => onMediaSelect(movie, true)}
              >
                <span className="movie-number">Movie {movie.number}</span>
                <span className="movie-title">{movie.title || movie.originalTitle || 'Untitled'}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default SeriesDetail

