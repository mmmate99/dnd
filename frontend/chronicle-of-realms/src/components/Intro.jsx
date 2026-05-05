import { useEffect, useRef, useState } from 'react'
import './Intro.css'

export default function Intro({ onEnter }) {
  const candlesRef = useRef(null)
  const [exiting, setExiting] = useState(false)

  useEffect(() => {
    if (!candlesRef.current) return
    const container = candlesRef.current
    const positions = [5,12,20,28,72,80,88,95,3,35,50,65,97]

    positions.forEach(left => {
      const scale = 0.6 + Math.random() * 0.7
      const height = 40 + Math.random() * 50
      const fDelay = Math.random() * 1.5
      const fDur   = 0.9 + Math.random() * 0.8

      const candle = document.createElement('div')
      candle.className = 'intro-candle'
      candle.style.cssText = `left:${left}%; transform:scale(${scale}); transform-origin:bottom center;`

      candle.innerHTML = `
        <div class="intro-glow"></div>
        <div class="intro-flame" style="animation-delay:${fDelay}s;animation-duration:${fDur}s"></div>
        <div class="intro-body" style="height:${height}px"></div>
      `
      container.appendChild(candle)

      // sparks
      for (let i = 0; i < 2; i++) {
        const spark = document.createElement('div')
        spark.className = 'intro-spark'
        spark.style.cssText = `
          left:${left + (Math.random()-.5)*2}%;
          animation-duration:${1.2+Math.random()}s;
          animation-delay:${Math.random()*3}s;
          --dx:${(Math.random()-.5)*24}px;
        `
        container.appendChild(spark)
      }
    })
  }, [])

  function handleEnter() {
    setExiting(true)
    setTimeout(onEnter, 900)
  }

  return (
    <div className={`intro-screen ${exiting ? 'exiting' : ''}`}>
      <div className="intro-fog" />
      <div className="intro-candles" ref={candlesRef} />

      <div className="intro-content">
        <div className="intro-rune">✦ ✦ ✦</div>
        <h1 className="intro-title">Chronicle<br/>of Realms</h1>
        <p className="intro-tagline">
          A karakterek legendái megőrizve az örökkévalóság lapjain
        </p>
        <div className="intro-rune" style={{ fontSize: 14 }}>── ── ── ── ──</div>

        <button className="intro-enter-btn" onClick={handleEnter}>
          <span>⚔</span>
          BELÉPÉS A BIRODALOMBA
          <span>⚔</span>
        </button>

        <p className="intro-hint">Regisztráció nélkül is böngészhetsz</p>
      </div>
    </div>
  )
}