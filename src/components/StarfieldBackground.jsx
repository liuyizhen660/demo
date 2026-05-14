import { useEffect, useRef } from 'react'

function StarfieldBackground() {
  const canvasRef = useRef(null)
  const animationRef = useRef(null)
  const starsRef = useRef([])
  const meteorsRef = useRef([])
  const lastMeteorTimeRef = useRef(-10000)
  const nextMeteorDelayRef = useRef(5000)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    let width = window.innerWidth
    let height = window.innerHeight

    const setCanvasSize = () => {
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = width
      canvas.height = height
    }

    setCanvasSize()
    window.addEventListener('resize', setCanvasSize)

    const STAR_COUNT = Math.floor((width * height) / 15000)
    const STAR_COUNT_CLAMPED = Math.min(Math.max(STAR_COUNT, 50), 150)

    const initStars = () => {
      starsRef.current = []
      for (let i = 0; i < STAR_COUNT_CLAMPED; i++) {
        starsRef.current.push({
          x: Math.random() * width,
          y: Math.random() * height,
          radius: Math.random() * 1.2 + 0.3,
          opacity: Math.random() * 0.5 + 0.2,
          twinkleSpeed: Math.random() * 0.02 + 0.005,
          twinklePhase: Math.random() * Math.PI * 2,
          driftX: (Math.random() - 0.5) * 0.1,
          driftY: (Math.random() - 0.5) * 0.05,
        })
      }
    }

    initStars()

    const createMeteor = () => {
      const startX = Math.random() * width
      const startY = -10
      const angle = Math.PI / 4 + (Math.random() - 0.5) * 0.6
      const speed = Math.random() * 8 + 6
      const duration = 1000 + Math.random() * 1500

      return {
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        trailLength: Math.random() * 150 + 150,
        opacity: 0.3 + Math.random() * 0.2,
        life: 1,
        decay: 16.67 / duration,
        width: 0.8 + Math.random() * 0.4,
      }
    }

    const drawStar = (star) => {
      const twinkle = Math.sin(star.twinklePhase) * 0.3 + 0.7
      const opacity = star.opacity * twinkle

      ctx.beginPath()
      ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2)
      ctx.fillStyle = `rgba(255, 255, 255, ${opacity})`
      ctx.fill()

      if (star.radius > 0.8) {
        const gradient = ctx.createRadialGradient(
          star.x, star.y, 0,
          star.x, star.y, star.radius * 3
        )
        gradient.addColorStop(0, `rgba(255, 255, 255, ${opacity * 0.3})`)
        gradient.addColorStop(1, 'rgba(255, 255, 255, 0)')
        ctx.beginPath()
        ctx.arc(star.x, star.y, star.radius * 3, 0, Math.PI * 2)
        ctx.fillStyle = gradient
        ctx.fill()
      }
    }

    const drawMeteor = (meteor) => {
      const speed = Math.sqrt(meteor.vx * meteor.vx + meteor.vy * meteor.vy)
      const tailLength = meteor.trailLength * meteor.life
      const unitX = meteor.vx / speed
      const unitY = meteor.vy / speed
      const endX = meteor.x - unitX * tailLength
      const endY = meteor.y - unitY * tailLength

      const gradient = ctx.createLinearGradient(meteor.x, meteor.y, endX, endY)
      gradient.addColorStop(0, `rgba(220, 230, 245, ${meteor.opacity * meteor.life})`)
      gradient.addColorStop(0.4, `rgba(200, 215, 235, ${meteor.opacity * meteor.life * 0.6})`)
      gradient.addColorStop(1, 'rgba(180, 200, 220, 0)')

      ctx.beginPath()
      ctx.moveTo(meteor.x, meteor.y)
      ctx.lineTo(endX, endY)
      ctx.strokeStyle = gradient
      ctx.lineWidth = meteor.width * meteor.life
      ctx.lineCap = 'round'
      ctx.stroke()

      ctx.beginPath()
      ctx.arc(meteor.x, meteor.y, meteor.width * 0.5 * meteor.life, 0, Math.PI * 2)
      ctx.fillStyle = `rgba(240, 245, 250, ${meteor.opacity * meteor.life * 0.95})`
      ctx.fill()
    }

    const updateStars = () => {
      starsRef.current.forEach(star => {
        star.twinklePhase += star.twinkleSpeed
        star.x += star.driftX
        star.y += star.driftY

        if (star.x < 0) star.x = width
        if (star.x > width) star.x = 0
        if (star.y < 0) star.y = height
        if (star.y > height) star.y = 0
      })
    }

    const updateMeteors = (timestamp) => {
      if (meteorsRef.current.length === 0 && timestamp - lastMeteorTimeRef.current > nextMeteorDelayRef.current) {
        meteorsRef.current.push(createMeteor())
        lastMeteorTimeRef.current = timestamp
        nextMeteorDelayRef.current = 2000 + Math.random() * 5000
      }

      meteorsRef.current = meteorsRef.current.filter(meteor => {
        meteor.x += meteor.vx
        meteor.y += meteor.vy
        meteor.life -= meteor.decay
        return meteor.life > 0
      })
    }

    const animate = (timestamp) => {
      ctx.clearRect(0, 0, width, height)

      updateStars()
      starsRef.current.forEach(drawStar)

      updateMeteors(timestamp)
      meteorsRef.current.forEach(drawMeteor)

      animationRef.current = requestAnimationFrame(animate)
    }

    animationRef.current = requestAnimationFrame(animate)

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
      window.removeEventListener('resize', setCanvasSize)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="starfield-canvas"
    />
  )
}

export default StarfieldBackground