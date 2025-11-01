import { useState, useEffect } from 'react'
import './Browse.css'
import { movieAPI } from '../services/api'

function Browse({ onSeriesSelect }) {
  const [series, setSeries] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadBrowseSeries()
  }, [])

  const loadBrowseSeries = async () => {
    setLoading(true)
    try {
      const data = await movieAPI.browse()
      setSeries(data?.series || [])
    } catch (err) {
      console.error('Error loading browse series:', err)
      setSeries([])
    } finally {
      setLoading(false)
    }
  }

  const handleSeriesClick = async (seriesTitle) => {
    try {
      const data = await movieAPI.search(seriesTitle)
      onSeriesSelect(data)
    } catch (err) {
      console.error('Error loading series:', err)
    }
  }

  const handleRandom = () => {
    if (series.length === 0) return
    const randomIndex = Math.floor(Math.random() * series.length)
    handleSeriesClick(series[randomIndex].title)
  }

  if (loading) {
    return (
      <div className="browse-loading">
        <div className="loading-text">Loading popular series...</div>
      </div>
    )
  }

  return (
    <div className="browse">
      <div className="browse-header">
        <h2 className="browse-title">Popular Series</h2>
        <button className="random-button" onClick={handleRandom}>
          Random
        </button>
      </div>
      <div className="browse-grid">
        {series.map((item, index) => (
          <div
            key={index}
            className="browse-item"
            onClick={() => handleSeriesClick(item.title)}
          >
            <div className="browse-item-content">
              <h3 className="browse-item-title">{item.title}</h3>
              {item.year && (
                <p className="browse-item-year">{item.year}</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Browse

