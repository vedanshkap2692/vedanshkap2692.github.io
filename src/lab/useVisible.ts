import { useEffect, useRef, useState } from 'react'

// true while the element is on screen, so toys stop animating when scrolled away
export function useVisible<T extends Element>() {
  const ref = useRef<T>(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.05 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return [ref, visible] as const
}

export const DPR = () => Math.min(window.devicePixelRatio || 1, 2)

// size a canvas to its CSS box at a capped DPR; returns the 2d context in CSS pixels
export function fit(canvas: HTMLCanvasElement) {
  const r = canvas.getBoundingClientRect()
  const d = DPR()
  const w = Math.max(1, Math.round(r.width * d))
  const h = Math.max(1, Math.round(r.height * d))
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w
    canvas.height = h
  }
  const ctx = canvas.getContext('2d')!
  ctx.setTransform(d, 0, 0, d, 0, 0)
  return { ctx, w: r.width, h: r.height }
}

// pointer position in CSS pixels relative to the canvas
export function local(canvas: HTMLCanvasElement, e: { clientX: number; clientY: number }) {
  const r = canvas.getBoundingClientRect()
  return { x: e.clientX - r.left, y: e.clientY - r.top }
}
