import { COW_SVG } from './cow'

export function initGame(onOpen: () => void, onClose: () => void) {
  const el = document.querySelector('#game') as HTMLElement
  const cv = el.querySelector('canvas') as HTMLCanvasElement
  const g = cv.getContext('2d')!
  const scoreEl = el.querySelector('#score') as HTMLElement
  const livesEl = el.querySelector('#lives') as HTMLElement
  const bestEl = el.querySelector('#best') as HTMLElement
  const startBtn = el.querySelector('#gstart') as HTMLButtonElement
  const img = new Image()
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(COW_SVG)
  let W = 0
  let H = 0
  let cx = 0
  let run = false
  let over = false
  let score = 0
  let lives = 3
  let best = 0
  let spawn = 0
  let last = 0
  let raf = 0
  let left = false
  let right = false
  let items: { x: number; y: number; v: number; bad: boolean }[] = []

  const size = () => {
    W = Math.min(520, innerWidth - 32)
    H = Math.max(260, Math.min(Math.round(W * 1.1), innerHeight - 230))
    cv.width = W
    cv.height = H
    cx = W / 2
  }
  const hud = () => {
    scoreEl.textContent = String(score)
    livesEl.textContent = String(lives)
    bestEl.textContent = String(best)
  }
  const start = () => {
    score = 0
    lives = 3
    items = []
    spawn = 0.4
    run = true
    over = false
    startBtn.textContent = 'RESTART'
    hud()
  }
  const berry = (x: number, y: number, bad: boolean) => {
    g.fillStyle = bad ? '#6b4a3a' : '#f2325f'
    g.beginPath()
    g.ellipse(x, y, 15, 18, 0, 0, 6.283)
    g.fill()
    g.fillStyle = bad ? '#3d2a20' : '#3fae5a'
    g.beginPath()
    g.ellipse(x, y - 17, 10, 5, 0, 0, 6.283)
    g.fill()
    if (bad) {
      g.strokeStyle = '#d9c7b8'
      g.lineWidth = 3
      g.beginPath()
      g.moveTo(x - 7, y - 5)
      g.lineTo(x + 7, y + 7)
      g.moveTo(x + 7, y - 5)
      g.lineTo(x - 7, y + 7)
      g.stroke()
    }
  }
  const frame = (t: number) => {
    const d = Math.min((t - last) / 1000, 0.05)
    last = t
    const cw = W * 0.24
    if (run) {
      cx += ((right ? 1 : 0) - (left ? 1 : 0)) * W * 1.1 * d
      cx = Math.max(cw / 2, Math.min(W - cw / 2, cx))
      spawn -= d
      if (spawn <= 0) {
        spawn = Math.max(0.35, 0.95 - score * 0.015)
        items.push({ x: 24 + Math.random() * (W - 48), y: -20, v: 150 + score * 5 + Math.random() * 80, bad: Math.random() < 0.2 })
      }
      items = items.filter((it) => {
        it.y += it.v * d
        if (it.y > H - cw * 0.8 && it.y < H - cw * 0.3 && Math.abs(it.x - cx) < cw / 2) {
          if (it.bad) lives--
          else score++
          return false
        }
        if (it.y > H + 20) {
          if (!it.bad) lives--
          return false
        }
        return true
      })
      if (lives <= 0) {
        run = false
        over = true
        best = Math.max(best, score)
        startBtn.textContent = 'PLAY AGAIN'
      }
      hud()
    }
    const bgG = g.createLinearGradient(0, 0, 0, H)
    bgG.addColorStop(0, '#FFD9A0')
    bgG.addColorStop(1, '#F58FAD')
    g.fillStyle = bgG
    g.fillRect(0, 0, W, H)
    g.fillStyle = '#FFC94A'
    g.beginPath()
    g.arc(W - 50, 50, 28, 0, 6.283)
    g.fill()
    items.forEach((it) => berry(it.x, it.y, it.bad))
    g.drawImage(img, cx - cw / 2, H - cw - 4, cw, cw)
    if (!run) {
      g.fillStyle = 'rgba(40,16,30,.55)'
      g.fillRect(0, 0, W, H)
      g.fillStyle = '#fff1dc'
      g.textAlign = 'center'
      g.font = '700 30px Fredoka, sans-serif'
      g.fillText(over ? 'GAME OVER · ' + score : 'READY?', W / 2, H / 2)
    }
    raf = requestAnimationFrame(frame)
  }
  const open = () => {
    el.classList.add('open')
    size()
    run = false
    over = false
    hud()
    onOpen()
    last = performance.now()
    raf = requestAnimationFrame(frame)
  }
  const close = () => {
    el.classList.remove('open')
    cancelAnimationFrame(raf)
    run = false
    onClose()
  }
  const key = (e: KeyboardEvent, v: boolean) => {
    if (!el.classList.contains('open')) return
    if (e.key === 'ArrowLeft' || e.key === 'a') left = v
    if (e.key === 'ArrowRight' || e.key === 'd') right = v
    if (e.key === 'Escape' && v) close()
    if (e.key.startsWith('Arrow')) e.preventDefault()
  }
  addEventListener('keydown', (e) => key(e, true))
  addEventListener('keyup', (e) => key(e, false))
  cv.addEventListener('pointermove', (e) => {
    const r = cv.getBoundingClientRect()
    cx = ((e.clientX - r.left) / r.width) * W
  })
  cv.addEventListener('pointerdown', (e) => {
    const r = cv.getBoundingClientRect()
    cx = ((e.clientX - r.left) / r.width) * W
  })
  startBtn.addEventListener('click', start)
  el.querySelector('#gclose')!.addEventListener('click', close)
  return { open }
}
