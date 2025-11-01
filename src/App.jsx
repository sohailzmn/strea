import { useState } from 'react'
import './App.css'
import SearchBar from './components/SearchBar'
import SeriesDetail from './components/SeriesDetail'
import VideoPlayer from './components/VideoPlayer'
import Browse from './components/Browse'
import { movieAPI } from './services/api'

function App() {
  const [series, setSeries] = useState(null)
  const [selectedMedia, setSelectedMedia] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleSearch = async (query) => {
    if (!query.trim()) {
      setSeries(null)
      setError(null)
      return
    }

    setLoading(true)
    setError(null)
    setSeries(null)
    try {
      const data = await movieAPI.search(query)
      setSeries(data)
    } catch (err) {
      console.error('Error searching:', err)
      if (err.code === 'ECONNREFUSED' || err.message?.includes('connect')) {
        setError('Cannot connect to server. Please make sure the backend API is running on port 5000.')
      } else {
        setError(err.response?.data?.message || err.message || 'Series not found. Try a different search term.')
      }
      setSeries(null)
    } finally {
      setLoading(false)
    }
  }

  const handleSeriesSelect = (seriesData) => {
    setSeries(seriesData)
    setError(null)
  }

  const handleMediaSelect = (media, isMovie = false) => {
    setSelectedMedia({
      ...media,
      seriesTitle: series.title,
      isMovie
    })
  }

  const handleBack = () => {
    setSelectedMedia(null)
  }

  if (selectedMedia) {
    return (
      <VideoPlayer 
        media={selectedMedia} 
        onBack={handleBack}
      />
    )
  }

  return (
    <div className="app">
      <header className="header">
        <h1 className="title">Stream</h1>
        <SearchBar onSearch={handleSearch} />
      </header>
      
      <main className="main">
        {loading ? (
          <div className="loading">Loading...</div>
        ) : error ? (
          <div className="empty-state">{error}</div>
        ) : series ? (
          <SeriesDetail 
            series={series}
            onMediaSelect={handleMediaSelect}
          />
        ) : (
          <Browse onSeriesSelect={handleSeriesSelect} />
        )}
      </main>
    </div>
  )
}

export default App

