import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { buildLogo, makeLogoEnvironment } from '../three/buildLogo'

type HeroSceneProps = {
  scrollProgress: number
}

export function HeroScene({ scrollProgress }: HeroSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const progressRef = useRef(scrollProgress)

  useEffect(() => {
    progressRef.current = scrollProgress
  }, [scrollProgress])

  useEffect(() => {
    const cv = canvasRef.current
    if (!cv) return

    const host = cv.parentElement
    if (!host) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        canvas: cv,
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      })
    } catch {
      return
    }

    renderer.setClearColor(0x000000, 0)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 0.95

    const scene = new THREE.Scene()
    const envMap = makeLogoEnvironment(renderer)
    scene.environment = envMap

    const camera = new THREE.PerspectiveCamera(30, 1, 1, 2000)
    scene.add(new THREE.HemisphereLight(0xffffff, 0x6a5a48, 0.35))

    const key = new THREE.DirectionalLight(0xfff0dc, 1.05)
    key.position.set(-70, 100, 140)
    scene.add(key)

    const rim = new THREE.DirectionalLight(0x9fb8ff, 0.5)
    rim.position.set(90, -20, -100)
    scene.add(rim)

    const { logo, dispose: disposeLogo } = buildLogo()
    scene.add(logo)

    // Same interaction model as Logo 3D.html
    const home = { x: -0.12, y: 0.5, d: 480 }
    let rotX = home.x
    let rotY = home.y
    let dist = home.d
    let auto = !reduced
    let drag = false
    let lx = 0
    let ly = 0
    let vx = 0
    let visible = true
    let raf = 0
    let last = performance.now()
    let desktop = true

    const size = () => {
      const w = host.clientWidth
      const h = host.clientHeight
      const a = w / Math.max(h, 1)
      desktop = a > 1.05
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
      renderer.setSize(w, h, false)
      camera.aspect = a
      camera.fov = desktop ? 30 : 34
      camera.updateProjectionMatrix()
    }

    size()

    const onResize = () => size()
    const onDown = (e: PointerEvent) => {
      drag = true
      lx = e.clientX
      ly = e.clientY
      vx = 0
      cv.setPointerCapture(e.pointerId)
    }
    const onMove = (e: PointerEvent) => {
      if (!drag) return
      vx = (e.clientX - lx) * 0.01
      rotY += vx
      rotX += (e.clientY - ly) * 0.01
      rotX = Math.max(-1.3, Math.min(1.3, rotX))
      lx = e.clientX
      ly = e.clientY
    }
    const onUp = () => {
      drag = false
    }
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      dist = Math.max(280, Math.min(820, dist + e.deltaY * 0.4))
    }
    const onDbl = () => {
      rotX = home.x
      rotY = home.y
      dist = home.d
      vx = 0
    }

    const observer = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? true
    })
    observer.observe(host)

    window.addEventListener('resize', onResize)
    cv.addEventListener('pointerdown', onDown)
    cv.addEventListener('pointermove', onMove)
    cv.addEventListener('pointerup', onUp)
    cv.addEventListener('pointercancel', onUp)
    cv.addEventListener('wheel', onWheel, { passive: false })
    cv.addEventListener('dblclick', onDbl)

    const frame = (t: number) => {
      raf = requestAnimationFrame(frame)
      if (!visible) return

      const dt = Math.min(0.05, (t - last) / 1000)
      last = t
      const heroP = progressRef.current

      if (!drag) {
        if (auto) rotY += dt * 0.45
        else {
          rotY += vx
          vx *= 0.94
        }
      }

      logo.rotation.set(rotX, rotY, 0)

      // Shift framing so the logo lives in the hero's right stage
      const lookX = desktop ? 42 : 0
      const lookY = desktop ? 6 : 12
      const camX = desktop ? 70 : 0
      const camY = desktop ? 10 : 18
      camera.position.set(camX, camY, dist + heroP * 90)
      camera.lookAt(lookX, lookY + heroP * 8, 0)

      renderer.render(scene, camera)
    }

    raf = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
      window.removeEventListener('resize', onResize)
      cv.removeEventListener('pointerdown', onDown)
      cv.removeEventListener('pointermove', onMove)
      cv.removeEventListener('pointerup', onUp)
      cv.removeEventListener('pointercancel', onUp)
      cv.removeEventListener('wheel', onWheel)
      cv.removeEventListener('dblclick', onDbl)
      disposeLogo()
      envMap.dispose()
      renderer.dispose()
    }
  }, [])

  return <canvas id="gl" ref={canvasRef} aria-hidden="true" />
}
