import './App.css'
import {useRef, useState} from 'react'


function App() {

  const videoRef = useRef<HTMLVideoElement>(null)
  const cameraRequestRef = useRef(false)
  const [ cameraStatus, setCameraStatus ] = useState<'idle' | 'requesting' | 'live'>('idle')




  const startCamera = async()=>{

    if (cameraRequestRef.current) return

    cameraRequestRef.current = true

    setCameraStatus("requesting");

    try{
      const stream = await navigator.mediaDevices.getUserMedia({
        video:true

      });

      if(videoRef.current){
        videoRef.current.srcObject =stream;
      }
      
      setCameraStatus("live");
    }
    catch(error){
      setCameraStatus("idle");
      console.error("camera access error:",error);
    }
    finally {
      cameraRequestRef.current = false
    }
  }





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
          onClick={startCamera}
          disabled={cameraStatus ==="requesting" || cameraStatus === "live"}
          >
          start camera</button>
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