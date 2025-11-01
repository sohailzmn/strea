import { useState, useEffect, useRef } from 'react'
import './SearchBar.css'
import { movieAPI } from '../services/api'

function SearchBar({ onSearch }) {
  const [query, setQuery] = useState('')
  const [suggestions, setSuggestions] = useState([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(-1)
  const searchRef = useRef(null)
  const suggestionsRef = useRef(null)

  useEffect(() => {
    if (query.trim().length >= 2) {
      const timer = setTimeout(() => {
        fetchSuggestions(query)
      }, 300)
      return () => clearTimeout(timer)
    } else {
      setSuggestions([])
      setShowSuggestions(false)
    }
  }, [query])

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target) &&
        suggestionsRef.current &&
        !suggestionsRef.current.contains(event.target)
      ) {
        setShowSuggestions(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const fetchSuggestions = async (searchQuery) => {
    try {
      const data = await movieAPI.getSuggestions(searchQuery)
      setSuggestions(data?.suggestions || [])
      setShowSuggestions(data?.suggestions?.length > 0)
      setSelectedIndex(-1)
    } catch (err) {
      console.error('Error fetching suggestions:', err)
      setSuggestions([])
      setShowSuggestions(false)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (selectedIndex >= 0 && suggestions[selectedIndex]) {
      onSearch(suggestions[selectedIndex].title)
      setQuery(suggestions[selectedIndex].title)
    } else {
      onSearch(query)
    }
    setShowSuggestions(false)
  }

  const handleChange = (e) => {
    const value = e.target.value
    setQuery(value)
    setSelectedIndex(-1)
    if (!value.trim()) {
      onSearch('')
      setShowSuggestions(false)
    }
  }

  const handleSuggestionClick = (suggestion) => {
    setQuery(suggestion.title)
    onSearch(suggestion.title)
    setShowSuggestions(false)
    setSelectedIndex(-1)
  }

  const handleKeyDown = (e) => {
    if (!showSuggestions || suggestions.length === 0) return

    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelectedIndex(prev => 
        prev < suggestions.length - 1 ? prev + 1 : prev
      )
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelectedIndex(prev => prev > 0 ? prev - 1 : -1)
    } else if (e.key === 'Enter' && selectedIndex >= 0) {
      e.preventDefault()
      handleSuggestionClick(suggestions[selectedIndex])
    }
  }

  return (
    <div className="search-container" ref={searchRef}>
      <form onSubmit={handleSubmit} className="search-form">
        <input
          type="text"
          className="search-input"
          placeholder="Search for series..."
          value={query}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onFocus={() => query.trim().length >= 2 && suggestions.length > 0 && setShowSuggestions(true)}
        />
        <button type="submit" className="search-button">
          Search
        </button>
      </form>
      {showSuggestions && suggestions.length > 0 && (
        <div className="suggestions-dropdown" ref={suggestionsRef}>
          {suggestions.map((suggestion, index) => (
            <div
              key={index}
              className={`suggestion-item ${index === selectedIndex ? 'selected' : ''}`}
              onClick={() => handleSuggestionClick(suggestion)}
              onMouseEnter={() => setSelectedIndex(index)}
            >
              <span className="suggestion-title">{suggestion.title}</span>
              {suggestion.year && (
                <span className="suggestion-year">{suggestion.year}</span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default SearchBar

