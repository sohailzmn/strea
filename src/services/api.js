import axios from 'axios'

// Base URL for the backend API
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Add request interceptor for error handling
api.interceptors.request.use(
  (config) => {
    console.log(`Making request to: ${config.baseURL}${config.url}`)
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Add response interceptor for better error messages
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.code === 'ECONNREFUSED' || error.message.includes('Network Error')) {
      error.message = 'Cannot connect to the server. Make sure the backend API is running on port 5000.'
    }
    return Promise.reject(error)
  }
)

export const movieAPI = {
  // Search for a series/movie by title
  search: async (query) => {
    try {
      // Ensure the query is trimmed and properly formatted
      const cleanQuery = query.trim()
      const response = await api.get('/api/series/search', {
        params: { title: cleanQuery }
      })
      return response.data
    } catch (error) {
      console.error('Search error:', error)
      throw error
    }
  },

  // Get episodes for a series
  getEpisodes: async (title, season = 1) => {
    try {
      const response = await api.get(`/api/series/${encodeURIComponent(title)}/episodes`, {
        params: { season }
      })
      return response.data
    } catch (error) {
      console.error('Episodes error:', error)
      throw error
    }
  },

  // Get movies for a series
  getMovies: async (title) => {
    try {
      const response = await api.get(`/api/series/${encodeURIComponent(title)}/movies`)
      return response.data
    } catch (error) {
      console.error('Movies error:', error)
      throw error
    }
  },

  // Get streaming URL for an episode
  getEpisodeStreamUrl: async (title, season, episode, preferredHoster = null) => {
    try {
      const params = {}
      if (preferredHoster) params.preferredHoster = preferredHoster
      
      const response = await api.get(
        `/api/series/${encodeURIComponent(title)}/episodes/${season}/${episode}/stream`,
        { params }
      )
      return response.data
    } catch (error) {
      console.error('Stream URL error:', error)
      throw error
    }
  },

  // Get streaming URL for a movie
  getMovieStreamUrl: async (title, movieNumber, preferredHoster = null) => {
    try {
      const params = {}
      if (preferredHoster) params.preferredHoster = preferredHoster
      
      const response = await api.get(
        `/api/series/${encodeURIComponent(title)}/movies/${movieNumber}/stream`,
        { params }
      )
      return response.data
    } catch (error) {
      console.error('Movie stream URL error:', error)
      throw error
    }
  },

  // Browse popular series
  browse: async (page = 1) => {
    try {
      const response = await api.get('/api/series/browse', {
        params: { page }
      })
      return response.data
    } catch (error) {
      console.error('Browse error:', error)
      throw error
    }
  },

  // Get search suggestions
  getSuggestions: async (query) => {
    try {
      const response = await api.get('/api/series/suggestions', {
        params: { query }
      })
      return response.data
    } catch (error) {
      console.error('Suggestions error:', error)
      return { suggestions: [] }
    }
  },
}

export default api

