import './App.css'
import { useCallback, useEffect, useRef, useState } from 'react'

function stopStreamTracks(stream: MediaStream) {
  const tracks = stream.getTracks()
  for (const track of tracks) {
    track.stop()
  }
}

function App() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const cameraRequestRef = useRef(false)
  const [cameraStatus, setCameraStatus] = useState<'idle' | 'requesting' | 'live'>('idle')

  const clearActiveStream = useCallback(() => {
    if (streamRef.current) {
      stopStreamTracks(streamRef.current)
      streamRef.current = null
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
  }, [])

  const startCamera = async () => {
    if (cameraRequestRef.current || streamRef.current) return

    cameraRequestRef.current = true
    setCameraStatus('requesting')

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
      })

      if (!videoRef.current) {
        stopStreamTracks(stream)
        setCameraStatus('idle')
        return
      }

      clearActiveStream()
      streamRef.current = stream
      videoRef.current.srcObject = stream
      setCameraStatus('live')
    } catch (error) {
      setCameraStatus('idle')
      console.error('camera access error:', error)
    } finally {
      cameraRequestRef.current = false
    }
  }

  const stopCamera = () => {
    clearActiveStream()
    setCameraStatus('idle')
  }

  useEffect(() => {
    return () => {
      clearActiveStream()
    }
  }, [clearActiveStream])

  return (
    <main className="app-shell">
      <header className="topbar">
        <h1>Air Canvas</h1>~
        <span><p>Camera Status: {cameraStatus}</p></span>
      </header>

      <div className="workspace">
        <aside className="sidebar">
          <h2>Workspace</h2>
          <p>Camera controls will appear here.</p>
          <button
            type="button"
            onClick={startCamera}
            disabled={cameraStatus === 'requesting' || cameraStatus === 'live'}
          >
            start camera
          </button>
          <button
            type="button"
            onClick={stopCamera}
            disabled={cameraStatus !== 'live'}
          >
            stop camera
          </button>
        </aside>

        <section className="studio">
          <h2>Camera Preview</h2>
          <div className="camera-stage">
            <video ref={videoRef} autoPlay playsInline muted />
          </div>
        </section>
      </div>
    </main>
  )
}

export default App