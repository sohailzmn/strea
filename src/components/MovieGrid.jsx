import './MovieGrid.css'

function MovieGrid({ movies, onMovieSelect }) {
  return (
    <div className="movie-grid">
      {movies.map((movie) => (
        <div
          key={movie.id || movie.imdb_id || movie.title}
          className="movie-card"
          onClick={() => onMovieSelect(movie)}
        >
          {movie.poster && (
            <div className="movie-poster">
              <img 
                src={movie.poster} 
                alt={movie.title || 'Movie poster'}
                loading="lazy"
              />
            </div>
          )}
          <div className="movie-info">
            <h3 className="movie-title">{movie.title || 'Untitled'}</h3>
            {movie.year && (
              <p className="movie-year">{movie.year}</p>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}

export default MovieGrid

