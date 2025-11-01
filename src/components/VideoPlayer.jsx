import { useState, useEffect, useRef } from 'react'
import './VideoPlayer.css'
import { movieAPI } from '../services/api'
import Hls from 'hls.js'

function VideoPlayer({ media, onBack }) {
  const [videoUrl, setVideoUrl] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [videoInfo, setVideoInfo] = useState(null)
  const [videoError, setVideoError] = useState(null)
  const videoRef = useRef(null)

  useEffect(() => {
    fetchVideoUrl()
  }, [media])

  useEffect(() => {
    const video = videoRef.current
    if (!video || !videoUrl) return

    let hls = null

    const handleError = (e) => {
      console.error('Video error:', e)
      const error = video.error
      if (error) {
        let errorMessage = 'Video playback error: '
        switch (error.code) {
          case error.MEDIA_ERR_ABORTED:
            errorMessage += 'Playback aborted'
            break
          case error.MEDIA_ERR_NETWORK:
            errorMessage += 'Network error. The video may require CORS headers.'
            break
          case error.MEDIA_ERR_DECODE:
            errorMessage += 'Decode error'
            break
          case error.MEDIA_ERR_SRC_NOT_SUPPORTED:
            errorMessage += 'Video format not supported.'
            break
          default:
            errorMessage += `Unknown error (code: ${error.code})`
        }
        setVideoError(errorMessage)
      }
    }

    const handleLoadStart = () => {
      setVideoError(null)
      console.log('Video load started:', videoUrl)
    }

    const handleCanPlay = () => {
      console.log('Video can play')
      setVideoError(null)
    }

    // Check if URL is HLS (.m3u8)
    if (videoUrl.includes('.m3u8')) {
      console.log('Detected HLS stream, using HLS.js')
      if (Hls.isSupported()) {
        hls = new Hls({
          enableWorker: true,
          lowLatencyMode: false,
        })
        
        hls.loadSource(videoUrl)
        hls.attachMedia(video)

        hls.on(Hls.Events.MANIFEST_PARSED, () => {
          console.log('HLS manifest parsed, attempting to play')
          video.play().catch(err => {
            console.error('Play error:', err)
            setVideoError('Failed to start playback. Try clicking play manually.')
          })
        })

        hls.on(Hls.Events.ERROR, (event, data) => {
          console.error('HLS error:', data)
          if (data.fatal) {
            switch (data.type) {
              case Hls.ErrorTypes.NETWORK_ERROR:
                setVideoError('HLS Network error. The stream may be unavailable.')
                break
              case Hls.ErrorTypes.MEDIA_ERROR:
                setVideoError('HLS Media error. Trying to recover...')
                hls.recoverMediaError()
                break
              default:
                setVideoError('HLS fatal error. Cannot recover.')
                hls.destroy()
                break
            }
          }
        })
      } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
        // Safari native HLS support
        console.log('Using native HLS support')
        video.src = videoUrl
      } else {
        setVideoError('HLS is not supported in this browser. Please use a modern browser or try a different episode.')
      }
    } else {
      // Regular video URL
      console.log('Using direct video URL')
      video.src = videoUrl
    }

    video.addEventListener('error', handleError)
    video.addEventListener('loadstart', handleLoadStart)
    video.addEventListener('canplay', handleCanPlay)

    return () => {
      video.removeEventListener('error', handleError)
      video.removeEventListener('loadstart', handleLoadStart)
      video.removeEventListener('canplay', handleCanPlay)
      if (hls) {
        hls.destroy()
      }
    }
  }, [videoUrl])

  const fetchVideoUrl = async () => {
    setLoading(true)
    setError(null)
    setVideoError(null)
    try {
      let data
      if (media.isMovie) {
        data = await movieAPI.getMovieStreamUrl(media.seriesTitle, media.number)
      } else {
        data = await movieAPI.getEpisodeStreamUrl(media.seriesTitle, media.season, media.number)
      }
      
      console.log('Received stream URL:', data.streamUrl)
      console.log('Stream type:', data.streamUrl?.includes('.m3u8') ? 'HLS' : 'Direct')
      console.log('Hoster:', data.hoster)
      
      setVideoUrl(data.streamUrl)
      setVideoInfo(data)
    } catch (err) {
      console.error('Error fetching video URL:', err)
      setError(err.response?.data?.message || 'Failed to load video')
    } finally {
      setLoading(false)
    }
  }

  const displayTitle = media.isMovie 
    ? (videoInfo?.movie?.title || media.title || 'Untitled')
    : (videoInfo?.episode?.title || media.title || 'Untitled')

  const displayDescription = videoInfo?.episode?.description || videoInfo?.movie?.description

  return (
    <div className="video-player-container">
      <button className="back-button" onClick={onBack}>
        ← Back
      </button>
      
      <div className="video-wrapper">
        {loading ? (
          <div className="video-loading">Loading video...</div>
        ) : error ? (
          <div className="video-error">{error}</div>
        ) : videoUrl ? (
          <>
            {videoError && (
              <div className="video-error-overlay">
                <p>{videoError}</p>
                {videoUrl?.includes('.m3u8') && (
                  <p className="video-error-hint">
                    HLS streams (.m3u8) may need special handling. Try opening the stream URL directly or use a media player that supports HLS.
                  </p>
                )}
                <p className="video-error-url">URL: {videoUrl.substring(0, 100)}...</p>
              </div>
            )}
            <video
              ref={videoRef}
              className="video-player"
              src={videoUrl}
              controls
              autoPlay
              playsInline
              preload="auto"
            />
          </>
        ) : (
          <div className="video-error">Video not available</div>
        )}
      </div>

      <div className="video-info">
        <h2 className="video-title">{displayTitle}</h2>
        {videoInfo?.episode?.originalTitle && (
          <p className="video-original-title">{videoInfo.episode.originalTitle}</p>
        )}
        {videoInfo?.movie?.originalTitle && (
          <p className="video-original-title">{videoInfo.movie.originalTitle}</p>
        )}
        {displayDescription && (
          <p className="video-description">{displayDescription}</p>
        )}
      </div>
    </div>
  )
}

export default VideoPlayer

