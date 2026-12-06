import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import '@fontsource/fredoka/600.css'
import '@fontsource/fredoka/700.css'
import '@fontsource/nunito/600.css'
import '@fontsource/nunito/700.css'
import './style.css'
import { FLAVOURS, MINT, TOTAL, CTA_URL, SOCIALS } from './data'
import { COW_SVG } from './cow'
import { initGame } from './game'

gsap.registerPlugin(ScrollTrigger)

const narrow = innerWidth < 800
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
const px = narrow ? 0 : 1
const root = document.documentElement
const ALL = [...FLAVOURS, MINT]

const flavoursEl = document.querySelector('#flavours') as HTMLElement
FLAVOURS.forEach((f, i) => {
  const s = document.createElement('section')
  s.className = `copy ${i % 2 ? 'r' : 'l'}`
  s.dataset.in = String(325 + i * 100)
  s.dataset.out = String(i === 3 ? 705 : 410 + i * 100)
  s.innerHTML = `<p class="tag">FLAVOUR 0${i + 1} · ${f.name}</p><h2>${f.line}</h2><p class="sub">${f.sub}</p>`
  flavoursEl.appendChild(s)
})
;(document.querySelector('#cta') as HTMLAnchorElement).href = CTA_URL
const linksEl = document.querySelector('#links') as HTMLElement
SOCIALS.forEach((s) => {
  const a = document.createElement('a')
  a.href = s.url
  a.target = '_blank'
  a.rel = 'noopener noreferrer'
  a.textContent = s.name
  linksEl.appendChild(a)
})
const dotsEl = document.querySelector('#dots') as HTMLElement
const dotBtns = FLAVOURS.map((f, i) => {
  const b = document.createElement('button')
  b.dataset.go = String(365 + i * 100)
  b.innerHTML = `<i></i><span>${f.name}</span>`
  b.setAttribute('aria-label', f.name)
  dotsEl.appendChild(b)
  return b
})
;(document.querySelector('.logo') as HTMLElement).innerHTML = `<span class="lg">${COW_SVG}</span><span>MILKYFY</span>`
const title = document.querySelector('#title') as HTMLElement
title.innerHTML = [...title.textContent!].map((c) => `<span class="ch">${c}</span>`).join('')

const S = { angle: 0, spread: 0.6, intro: 0, cond: 0, mist: 0, fin: 0, sun: 0, ib: 0, sy: 0, y: 0 }
const sh: Record<string, number> = { b: 1, j: 0, p: 0, t: 0, s: 0 }
const rot = { y: 0.3, z: 0 }
const dotsShow = { v: false }

function onScroll(y: number) {
  S.y = y
  const idx = y >= 300 && y < 700 ? Math.floor((y - 300) / 100) : -1
  dotBtns.forEach((b, i) => b.classList.toggle('on', i === idx))
  const show = y > 290 && y < 710
  if (show !== dotsShow.v) {
    dotsShow.v = show
    gsap.to(dotsEl, { autoAlpha: show ? 1 : 0, duration: 0.3, overwrite: true })
  }
}

async function boot() {
  try {
    await Promise.all([document.fonts.load('700 80px Fredoka'), document.fonts.load('700 40px Nunito')])
  } catch (e) {}

  const canvas = document.querySelector('#gl') as HTMLCanvasElement
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(devicePixelRatio, narrow ? 1.5 : 2))
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05
  const scene = new THREE.Scene()
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 60)
  camera.position.set(0, 0, 9)
  const sunL = new THREE.DirectionalLight(0xffffff, 2.4)
  sunL.position.set(3, 5, 4)
  const rimL = new THREE.DirectionalLight(0xffd6e6, 1.4)
  rimL.position.set(-4, 2, -3)
  scene.add(sunL, rimL, new THREE.AmbientLight(0xffffff, 0.7))

  const mat = (c: number, o: any = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.45, clearcoat: 0.5, ...o })
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)
  const sph = (r: number, m: THREE.Material, s = [1, 1, 1], p = [0, 0, 0]) => {
    const o = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 16), m)
    o.scale.set(s[0], s[1], s[2])
    o.position.set(p[0], p[1], p[2])
    return o
  }
  const box = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number) => {
    const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m)
    o.position.set(x, y, z)
    return o
  }
  const rod = (a: THREE.Vector3, b: THREE.Vector3, r: number, m: THREE.Material) => {
    const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, a.distanceTo(b), 10), m)
    o.position.copy(a).add(b).multiplyScalar(0.5)
    o.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize())
    return o
  }
  const dropMat = new THREE.MeshPhysicalMaterial({ color: 0xcfeaff, transparent: true, opacity: 0.28, roughness: 0, metalness: 0, clearcoat: 1, envMapIntensity: 2.8, depthWrite: false })
  const strawRed = mat(0xe8284f)
  const strawWhite = mat(0xfffdf8)
  const creamM = mat(0xfffdf8, { roughness: 0.6 })

  const labels = ALL.map((f) => {
    const c = document.createElement('canvas')
    c.width = 2048
    c.height = 420
    const g = c.getContext('2d')!
    g.fillStyle = f.label
    g.fillRect(0, 0, 2048, 420)
    g.fillStyle = 'rgba(255,255,255,0.14)'
    for (let i = 0; i < 14; i++) {
      g.beginPath()
      g.arc(i * 160 + 40, i % 2 ? 60 : 360, 46, 0, 6.283)
      g.fill()
    }
    g.fillStyle = '#fffdf8'
    g.textAlign = 'center'
    g.font = '700 150px Fredoka, sans-serif'
    g.fillText('MILKYFY', 1024, 170)
    g.font = '700 62px Fredoka, sans-serif'
    g.fillText(f.name, 1024, 262)
    g.font = '700 38px Nunito, sans-serif'
    g.fillText('SHAKE THE BORING.', 1024, 335)
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    t.wrapS = THREE.RepeatWrapping
    t.offset.x = 0.5
    t.anisotropy = 4
    return t
  })

  const cream = (b: THREE.Group, y: number, r: number) => {
    b.add(sph(r, creamM, [1, 0.45, 1], [0, y + 0.05, 0]), sph(r * 0.62, creamM, [1, 0.55, 1], [0, y + 0.3, 0]), sph(r * 0.32, creamM, [1, 0.8, 1], [0, y + 0.5, 0]), sph(0.1, mat(0xd0103a), [1, 1, 1], [0, y + 0.68, 0]))
  }

  const BEAR = [[0, 0], [0.45, 0.02], [0.78, 0.2], [0.95, 0.6], [0.95, 1.1], [0.78, 1.5], [0.5, 1.7], [0.38, 1.8]]
  const JAR = [[0, 0], [0.55, 0.03], [0.78, 0.2], [0.82, 0.5], [0.82, 2.3], [0.78, 2.45], [0.72, 2.5]]
  const POT = [[0, 0], [0.5, 0.02], [0.9, 0.3], [1.1, 0.8], [1.05, 1.3], [0.7, 1.75], [0.42, 2.0], [0.4, 2.4], [0.46, 2.5]]
  const TUM = [[0, 0], [0.5, 0.02], [0.62, 0.1], [0.95, 2.2], [1.0, 2.3]]
  const SLIM = [[0, 0], [0.4, 0.02], [0.5, 0.1], [0.52, 2.4], [0.45, 2.8], [0.3, 3.0], [0.28, 3.5]]

  const specs: any[] = [
    {
      prof: BEAR, fill: 1.7, h: 3.0, ly: 0.9, lh: 0.75, f: 0, drop: [0.25, 1.6], base: 0.95,
      extra: (b: THREE.Group) => {
        const pl = mat(0xffd1b0, { roughness: 0.5, clearcoat: 0.4 })
        const pk = mat(0xff8fae)
        const dk = mat(0x2a1b2d)
        b.add(
          sph(0.66, pl, [1, 0.95, 0.95], [0, 2.25, 0]), sph(0.22, pl, [1, 1, 0.6], [-0.46, 2.78, 0]), sph(0.22, pl, [1, 1, 0.6], [0.46, 2.78, 0]),
          sph(0.12, pk, [1, 1, 0.5], [-0.46, 2.78, 0.1]), sph(0.12, pk, [1, 1, 0.5], [0.46, 2.78, 0.1]),
          sph(0.28, mat(0xffefd9), [1.15, 0.85, 0.9], [0, 2.1, 0.5]), sph(0.09, dk, [1.3, 0.9, 0.8], [0, 2.2, 0.76]),
          sph(0.07, dk, [1, 1.3, 0.6], [-0.24, 2.38, 0.58]), sph(0.07, dk, [1, 1.3, 0.6], [0.24, 2.38, 0.58]),
          sph(0.12, pk, [1, 0.7, 0.4], [-0.42, 2.15, 0.55]), sph(0.12, pk, [1, 0.7, 0.4], [0.42, 2.15, 0.55]),
          sph(0.3, pl, [1, 1.4, 1], [-1.0, 1.05, 0.1]), sph(0.3, pl, [1, 1.4, 1], [1.0, 1.05, 0.1]),
          sph(0.3, pl, [1.1, 0.8, 1.3], [-0.45, 0.12, 0.4]), sph(0.3, pl, [1.1, 0.8, 1.3], [0.45, 0.12, 0.4])
        )
      }
    },
    {
      prof: JAR, fill: 2.1, h: 2.5, ly: 1.1, lh: 1.0, f: 1, drop: [0.3, 2.3], base: 1.0,
      extra: (b: THREE.Group) => {
        cream(b, 2.1, 0.74)
        b.add(rod(V(0.25, 1.0, 0), V(0.55, 3.4, 0.1), 0.045, strawRed), rod(V(-0.2, 1.0, 0), V(-0.45, 3.5, -0.1), 0.045, strawWhite))
      }
    },
    {
      prof: POT, fill: 1.95, h: 2.5, ly: 0.85, lh: 0.9, f: 2, drop: [0.3, 1.8], base: 0.95,
      extra: (b: THREE.Group) => {
        const um = new THREE.Mesh(new THREE.ConeGeometry(0.75, 0.38, 12, 1, true), mat(0xff4f86, { side: THREE.DoubleSide }))
        um.position.set(-0.3, 3.5, 0)
        um.rotation.z = 0.2
        b.add(rod(V(0.05, 1.5, 0), V(-0.3, 3.5, 0), 0.025, mat(0xffe6a8)), um, sph(0.05, strawWhite, [1, 1, 1], [-0.32, 3.7, 0]), rod(V(0.2, 1.0, 0), V(0.55, 3.0, 0.1), 0.045, strawWhite))
      }
    },
    {
      prof: TUM, fill: 1.9, h: 2.3, ly: 0.95, lh: 0.8, f: 3, drop: [0.3, 2.2], base: 0.9,
      extra: (b: THREE.Group) => {
        cream(b, 1.9, 0.82)
        const bb = mat(0x3b3f9e, { roughness: 0.3 })
        b.add(sph(0.1, bb, [1, 1, 1], [0.25, 2.5, 0.1]), sph(0.1, bb, [1, 1, 1], [-0.2, 2.5, -0.15]), rod(V(0.35, 0.8, 0), V(0.75, 3.3, 0.1), 0.045, strawRed), rod(V(-0.35, 0.8, 0), V(-0.7, 3.2, -0.1), 0.045, strawWhite))
      }
    },
    {
      prof: SLIM, fill: 2.7, h: 3.6, ly: 1.3, lh: 1.0, f: 4, drop: [0.3, 3.0], base: 0.85,
      extra: (b: THREE.Group) => {
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.32, 32), mat(0xfffdf8))
        cap.position.y = 3.66
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.035, 10, 32), mat(0x3fbf93))
        ring.rotation.x = Math.PI / 2
        ring.position.y = 3.52
        b.add(cap, ring)
      }
    }
  ]

  const tilt = new THREE.Group()
  const bottle = new THREE.Group()
  const intro = new THREE.Group()
  bottle.add(tilt)
  intro.add(bottle)
  scene.add(intro)

  const DN = narrow ? 24 : 50
  const mods = specs.map((sp) => {
    const prof = sp.prof
    const top = prof[prof.length - 1][1]
    const rAt = (y: number) => {
      for (let i = 1; i < prof.length; i++) {
        if (y <= prof[i][1]) {
          const [a, b] = prof[i - 1]
          const [c, d] = prof[i]
          return a + (c - a) * ((y - b) / (d - b || 1))
        }
      }
      return prof[prof.length - 1][0]
    }
    const cut = (k: number, m: number) => [...prof.filter((p: number[]) => p[1] < m).map((p: number[]) => new THREE.Vector2(p[0] * k, p[1])), new THREE.Vector2(rAt(m) * k, m)]
    const g = new THREE.Group()
    const body = new THREE.Group()
    body.position.y = -sp.h / 2
    g.add(body)
    const glass = new THREE.Mesh(new THREE.LatheGeometry(cut(1, top), 64), mat(0xffffff, { transparent: true, opacity: 0.2, roughness: 0.04, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1.8 }))
    const lm = mat(new THREE.Color(ALL[sp.f].liquid).getHex(), { roughness: 0.3, clearcoat: 0.7, sheen: 1, side: THREE.DoubleSide })
    const liquid = new THREE.Mesh(new THREE.LatheGeometry(cut(0.93, sp.fill), 64), lm)
    const lt = new THREE.Mesh(new THREE.CircleGeometry(rAt(sp.fill) * 0.93, 48), lm)
    lt.rotation.x = -Math.PI / 2
    lt.position.y = sp.fill
    const lp: THREE.Vector2[] = []
    for (let i = 0; i <= 6; i++) {
      const y = sp.ly - sp.lh / 2 + (sp.lh * i) / 6
      lp.push(new THREE.Vector2(rAt(y) + 0.012, y))
    }
    const label = new THREE.Mesh(new THREE.LatheGeometry(lp, 72), new THREE.MeshStandardMaterial({ map: labels[sp.f], roughness: 0.4, side: THREE.DoubleSide }))
    body.add(liquid, lt, glass, label)
    sp.extra(body)
    const drops = new THREE.InstancedMesh(new THREE.SphereGeometry(0.03, 10, 8), dropMat, DN)
    const dr = Array.from({ length: DN }, () => ({ a: Math.random() * 6.283, y: sp.drop[0] + Math.random() * (sp.drop[1] - sp.drop[0]), sp: 0.02 + Math.random() * 0.05, s: 0.5 + Math.random() * 1.3 }))
    body.add(drops)
    tilt.add(g)
    return { g, drops, dr, rAt, sp }
  })
  const names = ['b', 'j', 'p', 't', 's']
  const finOff = [[0, 0, 1, 0], [-2.4, -0.1, 0.62, 0.9], [2.4, 0, 0.62, -0.9], [-4.0, 0.2, 0.5, 1.8], [4.0, 0.1, 0.5, -1.8]]
  const dm = new THREE.Object3D()

  const white = mat(0xfffdf8, { roughness: 0.55, clearcoat: 0.2 })
  const dark = mat(0x2a1b2d, { roughness: 0.5 })
  const pinkM = mat(0xff9fba)
  const lens = [0x111111, 0x1d2b5e, 0x4a1038]
  const makeCow = (i: number) => {
    const c = new THREE.Group()
    const b = new THREE.Group()
    c.add(b)
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 0.8, 8, 16), white)
    torso.rotation.z = Math.PI / 2
    torso.position.y = 0.62
    b.add(torso)
    ;[[0.15, 0.9, 0.3], [-0.35, 0.8, -0.3], [-0.55, 1.0, 0.15]].forEach((p) => b.add(sph(0.22, dark, [1.1, 0.9, 0.45], p)))
    const head = new THREE.Group()
    head.position.set(0.95, 0.85, 0)
    b.add(head)
    const lm = mat(lens[i], { roughness: 0.2, clearcoat: 1 })
    head.add(
      sph(0.3, white), sph(0.17, pinkM, [1.1, 0.8, 1.3], [0.25, -0.12, 0]), sph(0.12, white, [0.5, 1, 1.6], [-0.05, 0.22, 0.3]), sph(0.12, white, [0.5, 1, 1.6], [-0.05, 0.22, -0.3]),
      box(0.05, 0.12, 0.15, lm, 0.27, 0.08, 0.13), box(0.05, 0.12, 0.15, lm, 0.27, 0.08, -0.13), box(0.05, 0.04, 0.12, lm, 0.27, 0.1, 0),
      box(0.3, 0.025, 0.025, lm, 0.1, 0.1, 0.27), box(0.3, 0.025, 0.025, lm, 0.1, 0.1, -0.27)
    )
    const hornM = mat(0xfff1dc)
    ;[0.13, -0.13].forEach((z) => {
      const h = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.18, 10), hornM)
      h.position.set(0, 0.34, z)
      head.add(h)
    })
    ;[[0.5, 0.2], [0.5, -0.2], [-0.5, 0.2], [-0.5, -0.2]].forEach(([x, z]) => b.add(rod(V(x, 0, z), V(x, 0.5, z), 0.075, white), box(0.17, 0.06, 0.17, dark, x, 0.03, z)))
    const tail = new THREE.Group()
    tail.position.set(-0.98, 0.85, 0)
    tail.add(rod(V(0, 0, 0), V(-0.1, -0.5, 0), 0.025, white), sph(0.07, dark, [1, 1.6, 1], [-0.1, -0.55, 0]))
    b.add(tail)
    const wood = mat(0x8a5a3c, { roughness: 0.7 })
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.05, 24), wood)
    top.position.set(1.8, 0.5, 0)
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.1, 0.3, 20), mat(0xff8fae))
    cup.position.set(1.8, 0.68, 0)
    b.add(rod(V(1.8, 0, 0), V(1.8, 0.5, 0), 0.04, wood), top, cup, sph(0.13, white, [1, 0.6, 1], [1.8, 0.86, 0]), rod(V(1.78, 0.7, 0), V(1.45, 0.78, 0), 0.025, strawRed))
    return { c, b, head, tail }
  }
  const cowsRoot = new THREE.Group()
  const cs = narrow ? 0.34 : 0.62
  cowsRoot.scale.setScalar(cs)
  cowsRoot.position.set(-9, narrow ? -2.3 : -2.0, 0)
  scene.add(cowsRoot)
  const cows = [-2.1, 0, 2.1].map((x, i) => {
    const cw = makeCow(i)
    cw.c.position.x = x
    cw.c.rotation.y = [-0.6, -1.35, -2.2][i]
    cw.c.scale.setScalar([1, 1.12, 0.95][i])
    cowsRoot.add(cw.c)
    return cw
  })
  const canopy = new THREE.Mesh(new THREE.ConeGeometry(3.7, 0.8, 18, 1, true), mat(0xffc94a, { side: THREE.DoubleSide }))
  canopy.position.y = 2.85
  const rim = new THREE.Mesh(new THREE.TorusGeometry(3.7, 0.05, 8, 48), mat(0xfffdf8))
  rim.rotation.x = Math.PI / 2
  rim.position.y = 2.45
  const shade = new THREE.Mesh(new THREE.CircleGeometry(3.6, 40), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.14, depthWrite: false }))
  shade.rotation.x = -Math.PI / 2
  shade.position.y = 0.02
  cowsRoot.add(rod(V(0, 0, 0), V(0, 2.6, 0), 0.05, mat(0x8a5a3c)), canopy, rim, shade)

  const sun = new THREE.Group()
  const gc = document.createElement('canvas')
  gc.width = gc.height = 128
  const gx = gc.getContext('2d')!
  const gr = gx.createRadialGradient(64, 64, 0, 64, 64, 64)
  gr.addColorStop(0, 'rgba(255,230,140,.95)')
  gr.addColorStop(1, 'rgba(255,200,80,0)')
  gx.fillStyle = gr
  gx.fillRect(0, 0, 128, 128)
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(gc), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }))
  sun.add(glow, new THREE.Mesh(new THREE.SphereGeometry(0.55, 32, 24), new THREE.MeshBasicMaterial({ color: 0xffc94a })))
  sun.position.set(narrow ? 1 : 3.4, 2.0, -3)
  sun.visible = false
  scene.add(sun)

  const SN = narrow ? 40 : 80
  const spMat = mat(0xffffff, { roughness: 0.2, clearcoat: 1 })
  const splash = new THREE.InstancedMesh(new THREE.SphereGeometry(0.07, 10, 8), spMat, SN)
  const sv = Array.from({ length: SN }, () => ({ a: Math.random() * 6.283, vr: 0.8 + Math.random() * 2.2, vy: 1.5 + Math.random() * 3, s: 0.5 + Math.random() * 1.2 }))
  splash.visible = false
  scene.add(splash)
  const BURSTS: [number, number][] = [[400, 0x593528], [500, 0xf5a81c], [600, 0x7c62d6], [700, 0xfffdf8], [850, 0xfffdf8], [1050, 0xf2688f]]

  const orbit = new THREE.Group()
  scene.add(orbit)
  const berry = () => {
    const g = new THREE.Group()
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.2, 20, 16), mat(0xe8294f, { roughness: 0.3 }))
    b.scale.y = 1.2
    const l = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.1, 6), mat(0x4caf50))
    l.position.y = 0.25
    g.add(b, l)
    return g
  }
  const kinds = [
    berry,
    () => new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 0.3), mat(0xd8f0ff, { transparent: true, opacity: 0.65, roughness: 0.05, clearcoat: 1 })),
    () => new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), mat(0x4a4fb5, { roughness: 0.3 })),
    () => new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.2), mat(0x593528)),
    () => new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.22), mat(0xffc94a, { roughness: 0.3 })),
    () => new THREE.Mesh(new THREE.IcosahedronGeometry(0.17, 1), mat(0xfffdf8, { roughness: 0.6 }))
  ]
  const IN = narrow ? 18 : 36
  const items = Array.from({ length: IN }, (_, i) => {
    const m = kinds[i % kinds.length]()
    orbit.add(m)
    return { m, a: (i / IN) * 6.283 * 2, r: 1.3 + Math.random() * 1.7, y: (Math.random() - 0.5) * 3.2, z: (Math.random() - 0.5) * 3, sp: 0.3 + Math.random() * 0.6, rs: 0.4 + Math.random() * 1.2 }
  })

  const MN = narrow ? 80 : 180
  const mp = new Float32Array(MN * 3)
  for (let i = 0; i < MN; i++) {
    mp[i * 3] = (Math.random() - 0.5) * 9
    mp[i * 3 + 1] = (Math.random() - 0.5) * 6
    mp[i * 3 + 2] = (Math.random() - 0.5) * 5
  }
  const mistGeo = new THREE.BufferGeometry()
  mistGeo.setAttribute('position', new THREE.BufferAttribute(mp, 3))
  const mist = new THREE.Points(mistGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.07, transparent: true, opacity: 0, depthWrite: false }))
  scene.add(mist)

  const resize = () => {
    renderer.setSize(innerWidth, innerHeight, false)
    camera.aspect = innerWidth / innerHeight
    camera.updateProjectionMatrix()
  }
  resize()
  addEventListener('resize', () => {
    resize()
    ScrollTrigger.refresh()
  })

  const ny = narrow ? 1.1 : 0
  const ns = narrow ? 0.72 : 1
  bottle.position.set(1.3 * px, ny, 0)
  bottle.scale.setScalar(ns)

  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: '#track', start: 'top top', end: 'bottom bottom', scrub: reduce ? true : 1.2, onUpdate: (self) => onScroll(self.progress * TOTAL) }
  })
  const go = (t: number, d: number, x: number, y: number, z: number, ry: number, rz: number, s: number, dr2 = d) => {
    tl.to(bottle.position, { x: x * px, y: y + ny, z, duration: d, ease: 'power2.inOut' }, t)
    tl.to(bottle.scale, { x: s * ns, y: s * ns, z: s * ns, duration: d, ease: 'power2.inOut' }, t)
    tl.to(rot, { y: ry, z: rz, duration: dr2 }, t)
  }
  const bg = (t: number, a: string, b: string, ink: string) => tl.to(root, { '--a': a, '--b': b, '--ink': ink, duration: 60 }, t - 30)
  const swap = (b: number, out: string, inn: string) => {
    tl.to(sh, { [out]: 0, duration: 40, ease: 'power2.in' }, b - 20)
    tl.to(sh, { [inn]: 1, duration: 40, ease: 'back.out(1.7)' }, b - 20)
  }
  const TAU = 6.2832

  tl.to(S, { angle: 60, duration: TOTAL }, 0)
  tl.to(S, { spread: 1.5, duration: 100 }, 100)
  tl.to(S, { spread: 0.8, duration: 100 }, 200)
  tl.to(S, { spread: 0.75, duration: 100 }, 300)
  tl.to(S, { spread: 1, duration: 100 }, 700)
  tl.to(S, { spread: 0.55, duration: 100 }, 850)
  tl.to(S, { spread: 1.2, duration: 80 }, 1010)
  tl.to(S, { cond: 1, mist: 1, duration: 40 }, 690)
  tl.to(S, { cond: 0, mist: 0, duration: 40 }, 830)
  tl.to(S, { sun: 1, duration: 40 }, 840)
  tl.to(S, { sun: 0, duration: 40 }, 1030)
  tl.to(S, { fin: 1, duration: 30 }, 1020)
  ;['j', 'p', 't', 's'].forEach((k) => tl.to(sh, { [k]: 1, duration: 30 }, 1020))
  swap(400, 'b', 'j')
  swap(500, 'j', 'p')
  swap(600, 'p', 't')
  swap(700, 't', 's')
  swap(850, 's', 'b')

  go(100, 100, 0, 0, 1.2, TAU * 0.6, 0.12, 1.1)
  go(200, 100, -1.5, 0, 0, TAU, 0, 1)
  bg(100, '#F597B5', '#FBE0C0', '#3b1d2a')
  FLAVOURS.forEach((f, i) => {
    const t = 300 + i * 100
    go(t, 45, i % 2 ? -1.5 : 1.5, 0, 0, TAU * (i + 2), 0, 1, 100)
    bg(t, f.bg[0], f.bg[1], f.ink)
  })
  go(700, 100, 1.2, 0, 1.6, TAU * 5 + 4, 0, 1.2, 150)
  bg(700, '#8FD3AB', '#b9e0f2', '#12332f')
  go(850, 90, 2.2, -0.2, 0, TAU * 5 + 5, 0.25, 0.85, 100)
  bg(850, '#FFD9A0', '#F58FAD', '#3b1d2a')
  go(950, 80, 2.8, 0.4, 0, TAU * 7, -0.2, 0.55, 90)
  bg(955, '#F5B83E', '#F277A0', '#3b1d2a')
  go(1040, 50, 0, 0.1, 1.4, TAU * 8, 0, 1.15)
  bg(1040, '#F58FAD', '#F2527F', '#3b1d2a')

  tl.to(cowsRoot.position, { x: narrow ? 0 : -0.5, duration: 40, ease: 'power2.out' }, 840)
  tl.to(cowsRoot.position, { y: narrow ? -2.15 : -1.7, duration: 40 }, 1030)
  const fs = narrow ? 0.3 : 0.5
  tl.to(cowsRoot.scale, { x: fs, y: fs, z: fs, duration: 40 }, 1030)

  document.querySelectorAll<HTMLElement>('.copy[data-in]').forEach((el) => {
    const tin = +el.dataset.in!
    const tout = el.dataset.out ? +el.dataset.out : 0
    tl.fromTo(el, { autoAlpha: 0, y: 60, scale: 0.97 }, { autoAlpha: 1, y: 0, scale: 1, duration: 25, ease: 'power2.out' }, tin)
    if (tout) tl.to(el, { autoAlpha: 0, y: -60, duration: 25, ease: 'power2.in' }, tout - 25)
  })
  const hero = document.querySelector('#hero') as HTMLElement
  gsap.set(hero, { autoAlpha: 1 })
  tl.to(hero, { autoAlpha: 0, y: -80, duration: 40, ease: 'power2.in' }, 55)

  let lenis: Lenis | null = null
  if (!reduce) {
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true })
    lenis.on('scroll', ScrollTrigger.update)
    gsap.ticker.add((t) => lenis!.raf(t * 1000))
  }
  gsap.ticker.lagSmoothing(0)

  document.querySelectorAll<HTMLElement>('[data-go]').forEach((el) =>
    el.addEventListener('click', (e) => {
      e.preventDefault()
      const y = (+el.dataset.go! / 100) * innerHeight
      if (lenis) lenis.scrollTo(y, { duration: 2 })
      else scrollTo({ top: y, behavior: 'smooth' })
    })
  )

  const game = initGame(
    () => {
      lenis?.stop()
      document.body.style.overflow = 'hidden'
    },
    () => {
      lenis?.start()
      document.body.style.overflow = ''
    }
  )
  document.querySelector('#fab')!.addEventListener('click', () => game.open())
  document.querySelector('#playBtn')!.addEventListener('click', () => game.open())

  let mx = 0
  let my = 0
  addEventListener('pointermove', (e) => {
    mx = (e.clientX / innerWidth - 0.5) * 2
    my = (e.clientY / innerHeight - 0.5) * 2
  })

  gsap.from(intro.position, { y: -7, duration: 1.8, ease: 'power3.out', delay: 0.2 })
  gsap.from(intro.rotation, { y: -4, duration: 2, ease: 'power3.out', delay: 0.2 })
  gsap.to(S, { intro: 1, duration: 2, delay: 0.5, ease: 'power2.out' })
  gsap.to(S, { ib: 1, duration: 1.6, delay: 1.1, ease: 'none' })
  gsap.from('#title .ch', { yPercent: 120, rotation: 8, stagger: 0.06, duration: 0.9, ease: 'power4.out', delay: 0.8 })
  gsap.from('#hero .mid, #hero .sub, #hero .btn', { y: 30, opacity: 0, stagger: 0.12, duration: 0.8, delay: 1.3, ease: 'power3.out' })
  gsap.from('#hero .sticker', { scale: 0, rotation: -40, stagger: 0.15, duration: 0.7, delay: 1.6, ease: 'back.out(2)' })

  gsap.ticker.add((time, dtMs) => {
    const d = Math.min(dtMs / 1000, 0.05)
    tilt.rotation.y += (mx * 0.35 - tilt.rotation.y) * 0.06
    tilt.rotation.x += (my * 0.15 - tilt.rotation.x) * 0.06
    camera.position.x += (mx * 0.4 - camera.position.x) * 0.04
    camera.position.y += (-my * 0.25 - camera.position.y) * 0.04
    camera.lookAt(0, 0, 0)

    mods.forEach((m, i) => {
      const s = sh[names[i]]
      const o = finOff[i]
      m.g.visible = s > 0.01
      if (!m.g.visible) return
      const fk = 1 + (o[2] - 1) * S.fin
      m.g.scale.setScalar(m.sp.base * s * fk)
      m.g.position.set(o[0] * S.fin * (narrow ? 0.35 : 1), o[1] * S.fin, 0)
      m.g.rotation.set(0, rot.y + S.fin * o[3], rot.z + S.fin * o[3] * 0.08)
      for (let k = 0; k < DN; k++) {
        const p = m.dr[k]
        p.y -= p.sp * (reduce ? 0 : d) * (0.4 + S.cond * 5)
        if (p.y < m.sp.drop[0]) {
          p.y = m.sp.drop[1]
          p.a = Math.random() * 6.283
        }
        const r = m.rAt(p.y) + 0.012
        dm.position.set(Math.sin(p.a) * r, p.y, Math.cos(p.a) * r)
        dm.rotation.set(0, p.a, 0)
        dm.scale.set(p.s, p.s * 1.3, p.s * 0.55)
        dm.updateMatrix()
        m.drops.setMatrixAt(k, dm.matrix)
      }
      m.drops.instanceMatrix.needsUpdate = true
    })

    orbit.position.copy(bottle.position)
    const k = S.spread * S.intro
    for (const it of items) {
      const a = S.angle * it.sp + it.a
      it.m.position.set(Math.cos(a) * it.r * k, it.y * k + Math.sin(time * it.sp + it.a) * 0.12, Math.sin(a) * it.r * k * 0.9 + it.z * k * 0.6)
      if (!reduce) {
        it.m.rotation.x += d * it.rs
        it.m.rotation.y += d * it.rs * 0.7
      }
      it.m.scale.setScalar(S.intro * (0.8 + (it.m.position.z + 3) * 0.1))
    }

    S.sy += (S.y - S.sy) * 0.12
    let u = 0
    let col = 0xffffff
    if (!reduce) {
      if (S.sy < 80 && S.ib > 0 && S.ib < 1) {
        u = S.ib
        col = 0xf2688f
      } else {
        for (const [b, c] of BURSTS) {
          const v = (S.sy - (b - 30)) / 70
          if (v > 0 && v < 1) {
            u = v
            col = c
          }
        }
      }
    }
    splash.visible = u > 0
    if (splash.visible) {
      splash.position.copy(bottle.position)
      spMat.color.setHex(col)
      const t = u * 1.4
      const f = 1 - u * 0.6
      for (let i = 0; i < SN; i++) {
        const p = sv[i]
        dm.position.set(Math.cos(p.a) * p.vr * t * 0.55, 0.2 + p.vy * t - 3.2 * t * t, Math.sin(p.a) * p.vr * t * 0.55)
        dm.rotation.set(0, 0, 0)
        dm.scale.set(p.s * f, p.s * 1.5 * f, p.s * f)
        dm.updateMatrix()
        splash.setMatrixAt(i, dm.matrix)
      }
      splash.instanceMatrix.needsUpdate = true
    }

    sun.visible = S.sun > 0.01
    sun.scale.setScalar(Math.max(S.sun, 0.001))
    glow.scale.setScalar(3.6 + Math.sin(time * 2) * 0.25)

    cowsRoot.visible = cowsRoot.position.x > -8
    if (cowsRoot.visible) {
      cows.forEach((c, i) => {
        c.head.rotation.z = -0.1 + Math.sin(time * 2.6 + i * 1.7) * 0.1
        c.b.position.y = Math.abs(Math.sin(time * 2 + i)) * 0.03
        c.tail.rotation.z = Math.sin(time * 3 + i) * 0.5
      })
    }

    const p = mistGeo.attributes.position as THREE.BufferAttribute
    for (let i = 0; i < MN; i++) {
      let yy = p.getY(i) + d * 0.25
      if (yy > 3) yy = -3
      p.setY(i, yy)
    }
    p.needsUpdate = true
    ;(mist.material as THREE.PointsMaterial).opacity = S.mist * 0.7
    renderer.render(scene, camera)
  })
}

boot()
