import { useEffect, useRef, useState } from 'react'

const OPENING_SRC = '/Marvel%20Opening%20Theme1.mp4'
const START_SECONDS = 3

function playVideo(video: HTMLVideoElement) {
  void video.play().catch((error: unknown) => {
    if (error instanceof DOMException && (error.name === 'AbortError' || error.name === 'NotAllowedError')) return
    console.error('The decorative hero video could not play.', error)
  })
}

export function HeroOpening() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const videoElement = videoRef.current
    if (!videoElement) return
    const video: HTMLVideoElement = videoElement
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')

    function startVideo() {
      if (video.readyState < 1) return
      if (video.duration > START_SECONDS && video.currentTime < START_SECONDS) {
        video.currentTime = START_SECONDS
      }
      playVideo(video)
    }

    function syncMotionPreference() {
      video.removeEventListener('loadedmetadata', startVideo)
      if (motionPreference.matches) {
        video.pause()
        video.removeAttribute('src')
        video.load()
        setReady(false)
        return
      }
      video.src = OPENING_SRC
      if (video.readyState >= 1) startVideo()
      else video.addEventListener('loadedmetadata', startVideo, { once: true })
    }

    motionPreference.addEventListener('change', syncMotionPreference)
    syncMotionPreference()
    return () => {
      motionPreference.removeEventListener('change', syncMotionPreference)
      video.removeEventListener('loadedmetadata', startVideo)
      video.pause()
    }
  }, [])

  return (
    <div className={ready ? 'hero-video is-ready' : 'hero-video'} aria-hidden="true">
      <video
        ref={videoRef}
        autoPlay
        muted
        playsInline
        preload="metadata"
        tabIndex={-1}
        onPlaying={() => setReady(true)}
        onError={(event) => {
          setReady(false)
          const error = event.currentTarget.error
          if (error?.code !== 1) console.error('The decorative hero video could not be loaded.', error)
        }}
        onEnded={(event) => {
          const video = event.currentTarget
          video.currentTime = video.duration > START_SECONDS ? START_SECONDS : 0
          playVideo(video)
        }}
      />
    </div>
  )
}
