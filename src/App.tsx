import { useEffect, useRef, useState } from 'react'
import { prepareWithSegments, layoutWithLines } from '@chenglou/pretext'
import './App.css'

const FONT_SIZE = 16
const LINE_HEIGHT = 26
const FONT = `${FONT_SIZE}px ui-sans-serif, system-ui, sans-serif`
const CANVAS_HEIGHT = 300
const DEFAULT_TEXT =
  'The quick brown fox jumps over the lazy dog. Pretext handles line-breaking for you — including Unicode, CJK 汉字, Arabic بدأت, and emoji 🚀🦊. Resize the slider below to see it reflow in real time!'

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [maxWidth, setMaxWidth] = useState(400)
  const [text, setText] = useState(DEFAULT_TEXT)
  const [lineCount, setLineCount] = useState(0)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Scale for retina displays
    const dpr = window.devicePixelRatio || 1
    canvas.width = maxWidth * dpr
    canvas.height = CANVAS_HEIGHT * dpr
    canvas.style.width = `${maxWidth}px`
    canvas.style.height = `${CANVAS_HEIGHT}px`
    ctx.scale(dpr, dpr)

    // Clear
    ctx.clearRect(0, 0, maxWidth, CANVAS_HEIGHT)

    // Draw the max-width boundary line
    ctx.strokeStyle = 'rgba(170, 59, 255, 0.25)'
    ctx.setLineDash([4, 4])
    ctx.beginPath()
    ctx.moveTo(maxWidth - 1, 0)
    ctx.lineTo(maxWidth - 1, CANVAS_HEIGHT)
    ctx.stroke()
    ctx.setLineDash([])

    if (!text.trim()) return

    // 1. pretext: figure out line breaks
    const prepared = prepareWithSegments(text, FONT)
    const { lines } = layoutWithLines(prepared, maxWidth - 16, LINE_HEIGHT)

    // 2. draw each line
    ctx.font = FONT
    ctx.fillStyle =
      getComputedStyle(document.documentElement)
        .getPropertyValue('--text-h')
        .trim() || '#08060d'

    const paddingLeft = 8
    const paddingTop = LINE_HEIGHT

    for (let i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i].text, paddingLeft, paddingTop + i * LINE_HEIGHT)
    }

    setLineCount(lines.length)
  }, [maxWidth, text])

  return (
    <div id="demo-root">
      <header>
        <h1>Pretext canvas demo</h1>
        <p>
          Text is drawn with <code>ctx.fillText()</code>. Pretext computes the
          line breaks — no DOM reflow.
        </p>
      </header>

      <div className="demo-layout">
        <div className="controls">
          <label htmlFor="text-input">Text</label>
          <textarea
            id="text-input"
            rows={4}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />

          <label htmlFor="width-slider">
            Max width: <strong>{maxWidth}px</strong>
          </label>
          <input
            id="width-slider"
            type="range"
            min={80}
            max={700}
            value={maxWidth}
            onChange={(e) => setMaxWidth(Number(e.target.value))}
          />

          <div className="stats">
            <span>
              {lineCount} line{lineCount !== 1 ? 's' : ''}
            </span>
            <span>{text.length} chars</span>
          </div>
        </div>

        <div className="canvas-wrapper">
          <canvas ref={canvasRef} />
        </div>
      </div>
    </div>
  )
}
