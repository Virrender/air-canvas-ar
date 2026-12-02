import './App.css'
import {useRef} from 'react'
import {useEffect} from 'react'


function App() {

  const videoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    if (videoRef.current) {
      console.log(videoRef.current);
    
      console.log(videoRef.current.offsetWidth); // OK in effect
    }
  });


 return (
  <main className="app-shell">
    <header className="topbar">
      <h1>Air Canvas</h1>
      <span>Camera Offline</span>
    </header>

    <div className="workspace">
      <aside className="sidebar">
        <h2>Workspace</h2>
        <p>Camera controls will appear here.</p>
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