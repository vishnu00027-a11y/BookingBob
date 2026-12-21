import * as THREE from 'three'

/* All textures are generated on a canvas at runtime — no asset downloads. */

function canvas(w: number, h: number) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return [c, c.getContext('2d')!] as const
}

function tex(c: HTMLCanvasElement, repeat: [number, number] | number = 1, color = true) {
  const t = new THREE.CanvasTexture(c)
  if (color) t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  const r = typeof repeat === 'number' ? [repeat, repeat] : repeat
  if (r[0] !== 1 || r[1] !== 1) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.repeat.set(r[0], r[1])
  }
  return t
}

const cache = new Map<string, THREE.Texture>()
function memo(key: string, make: () => THREE.Texture) {
  if (!cache.has(key)) cache.set(key, make())
  return cache.get(key)!
}

/* Deterministic random so the world looks the same on every load */
export function rng(seed = 1) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

/** Forest-green flannel plaid for Bob's shirt (brand secondary) */
export const plaidTexture = () =>
  memo('plaid-green', () => {
    const [c, g] = canvas(256, 256)
    g.fillStyle = '#2F7D57'
    g.fillRect(0, 0, 256, 256)
    const band = (x: number, w: number, color: string, alpha: number) => {
      g.globalAlpha = alpha
      g.fillStyle = color
      g.fillRect(x, 0, w, 256)
      g.fillRect(0, x, 256, w)
    }
    band(0, 60, '#163F3A', 0.55)
    band(128, 60, '#163F3A', 0.55)
    band(80, 8, '#121A3A', 0.6)
    band(208, 8, '#121A3A', 0.6)
    band(38, 3, '#F4EAD6', 0.4)
    band(166, 3, '#F4EAD6', 0.4)
    g.globalAlpha = 0.07
    g.fillStyle = '#000'
    for (let i = 0; i < 256; i += 3) g.fillRect(0, i, 256, 1)
    g.globalAlpha = 1
    return tex(c, 2.5)
  })

/** Round badge with a letter (hard hat, mug, bib patch) */
export function badgeTexture(bg = '#FFC629', fg = '#1a1614', ring = '#1a1614', letter = 'B') {
  return memo(`badge${bg}${fg}${ring}${letter}`, () => {
    const [c, g] = canvas(256, 256)
    g.fillStyle = bg
    g.beginPath()
    g.arc(128, 128, 124, 0, Math.PI * 2)
    g.fill()
    g.lineWidth = 12
    g.strokeStyle = ring
    g.beginPath()
    g.arc(128, 128, 106, 0, Math.PI * 2)
    g.stroke()
    g.fillStyle = fg
    g.font = '900 160px "Arial Black", "Helvetica Neue", Arial, sans-serif'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillText(letter, 130, 136)
    return tex(c)
  })
}

/** Packed-dirt ground with pebbles and tyre ruts */
export const dirtTexture = () =>
  memo('dirt', () => {
    const S = 512
    const [c, g] = canvas(S, S)
    const r = rng(7)
    g.fillStyle = '#7d6a5a'
    g.fillRect(0, 0, S, S)
    for (let i = 0; i < 2600; i++) {
      const v = 70 + r() * 70
      g.fillStyle = `rgba(${v + 30},${v + 12},${v - 6},${0.18 + r() * 0.3})`
      const s = 1 + r() * 5
      g.beginPath()
      g.ellipse(r() * S, r() * S, s, s * (0.5 + r() * 0.6), r() * 3, 0, Math.PI * 2)
      g.fill()
    }
    for (let i = 0; i < 500; i++) {
      g.fillStyle = `rgba(40,30,24,${0.2 + r() * 0.3})`
      g.fillRect(r() * S, r() * S, 1 + r() * 2, 1 + r() * 2)
    }
    return tex(c, 70)
  })

/** Poured concrete with formwork joints for the walkway Bob uses */
export const concreteTexture = () =>
  memo('concrete', () => {
    const S = 512
    const [c, g] = canvas(S, S)
    const r = rng(3)
    g.fillStyle = '#b3aca4'
    g.fillRect(0, 0, S, S)
    for (let i = 0; i < 3000; i++) {
      const v = 150 + r() * 60
      g.fillStyle = `rgba(${v},${v - 4},${v - 10},${0.12 + r() * 0.18})`
      g.fillRect(r() * S, r() * S, 1 + r() * 3, 1 + r() * 3)
    }
    // stains
    for (let i = 0; i < 10; i++) {
      const x = r() * S
      const y = r() * S
      const gr = g.createRadialGradient(x, y, 0, x, y, 30 + r() * 60)
      gr.addColorStop(0, 'rgba(90,80,70,0.16)')
      gr.addColorStop(1, 'rgba(90,80,70,0)')
      g.fillStyle = gr
      g.fillRect(0, 0, S, S)
    }
    g.fillStyle = 'rgba(60,55,50,0.55)'
    g.fillRect(0, 0, S, 3)
    g.fillRect(0, 0, 3, S)
    return tex(c, [40, 2])
  })

/** Diagonal hazard stripes (barriers, machine bases) */
export const hazardTexture = (a = '#FFC629', b = '#16163a') =>
  memo(`hazard${a}${b}`, () => {
    const [c, g] = canvas(128, 128)
    g.fillStyle = a
    g.fillRect(0, 0, 128, 128)
    g.fillStyle = b
    for (let i = -128; i < 256; i += 64) {
      g.beginPath()
      g.moveTo(i, 0)
      g.lineTo(i + 32, 0)
      g.lineTo(i + 32 - 128, 128)
      g.lineTo(i - 128, 128)
      g.fill()
    }
    return tex(c, [3, 1])
  })

/** Orange safety netting (alpha) for scaffolding */
export const nettingTexture = () =>
  memo('net', () => {
    const [c, g] = canvas(64, 64)
    g.clearRect(0, 0, 64, 64)
    g.strokeStyle = 'rgba(255,255,255,1)'
    g.lineWidth = 3
    for (let i = 0; i <= 64; i += 16) {
      g.beginPath()
      g.moveTo(i, 0)
      g.lineTo(i, 64)
      g.moveTo(0, i)
      g.lineTo(64, i)
      g.stroke()
    }
    return tex(c, [8, 10], false)
  })

/** Chain-link fence (alpha) */
export const fenceTexture = () =>
  memo('fence', () => {
    const [c, g] = canvas(64, 64)
    g.strokeStyle = '#fff'
    g.lineWidth = 2
    g.beginPath()
    g.moveTo(0, 32)
    g.lineTo(32, 0)
    g.lineTo(64, 32)
    g.lineTo(32, 64)
    g.closePath()
    g.stroke()
    return tex(c, [60, 3], false)
  })

/** Banner / sign text */
export function signTexture(text: string, bg: string, fg: string, w = 1024, h = 256, font = 900) {
  return memo(`sign${text}${bg}${fg}${w}${h}`, () => {
    const [c, g] = canvas(w, h)
    g.fillStyle = bg
    g.fillRect(0, 0, w, h)
    g.fillStyle = fg
    g.font = `${font} ${Math.round(h * 0.5)}px "Arial Black", "Helvetica Neue", Arial, sans-serif`
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillText(text, w / 2, h / 2 + h * 0.03)
    return tex(c)
  })
}

/** The "website" shown on the billboard module */
export const screenTexture = () =>
  memo('screen', () => {
    const [c, g] = canvas(768, 512)
    g.fillStyle = '#FFF8EA'
    g.fillRect(0, 0, 768, 512)
    g.fillStyle = '#1a1614'
    g.fillRect(0, 0, 768, 48)
    ;['#FF6B5B', '#FFC629', '#3DD68C'].forEach((col, i) => {
      g.fillStyle = col
      g.beginPath()
      g.arc(30 + i * 30, 24, 9, 0, Math.PI * 2)
      g.fill()
    })
    g.fillStyle = 'rgba(255,255,255,.25)'
    g.beginPath()
    g.roundRect(140, 12, 420, 24, 12)
    g.fill()
    g.fillStyle = '#1a1614'
    g.font = '900 54px "Arial Black", Arial'
    g.fillText('Your Shop', 40, 140)
    g.fillStyle = '#3CCF86'
    g.fillRect(40, 160, 290, 12)
    g.fillStyle = '#5b5f86'
    g.fillRect(40, 196, 330, 14)
    g.fillRect(40, 222, 280, 14)
    g.fillStyle = '#FF7A2F'
    g.beginPath()
    g.roundRect(40, 262, 200, 56, 28)
    g.fill()
    g.fillStyle = '#fff'
    g.font = '800 26px Arial'
    g.fillText('Book now', 80, 299)
    const gr = g.createLinearGradient(420, 80, 720, 330)
    gr.addColorStop(0, '#7aa2ff')
    gr.addColorStop(1, '#ffb27a')
    g.fillStyle = gr
    g.beginPath()
    g.roundRect(420, 80, 300, 240, 20)
    g.fill()
    for (let i = 0; i < 3; i++) {
      g.fillStyle = '#ebe4d6'
      g.beginPath()
      g.roundRect(40 + i * 236, 360, 216, 120, 14)
      g.fill()
    }
    return tex(c)
  })

/** Painted pad marker: dashed outline + label, shown on empty build pads */
export function padTexture(label: string, n: number) {
  return memo(`pad${label}`, () => {
    const [c, g] = canvas(512, 512)
    g.clearRect(0, 0, 512, 512)
    g.strokeStyle = 'rgba(255,255,255,0.85)'
    g.lineWidth = 10
    g.setLineDash([34, 22])
    g.strokeRect(36, 36, 440, 440)
    g.setLineDash([])
    g.fillStyle = 'rgba(255,255,255,0.9)'
    g.font = '900 150px "Arial Black", Arial'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillText(`0${n}`, 256, 220)
    g.font = '800 46px Arial'
    g.fillText(label.toUpperCase(), 256, 350)
    return tex(c)
  })
}

/** Soft puff sprite for dust */
export const puffTexture = () =>
  memo('puff', () => {
    const [c, g] = canvas(64, 64)
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32)
    gr.addColorStop(0, 'rgba(255,255,255,0.9)')
    gr.addColorStop(0.5, 'rgba(255,255,255,0.35)')
    gr.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = gr
    g.fillRect(0, 0, 64, 64)
    return tex(c)
  })

/** Blueprint sheet lying on the site table */
export const blueprintSheetTexture = () =>
  memo('bpsheet', () => {
    const [c, g] = canvas(512, 360)
    g.fillStyle = '#2459d0'
    g.fillRect(0, 0, 512, 360)
    g.strokeStyle = 'rgba(255,255,255,0.18)'
    g.lineWidth = 1
    for (let i = 0; i < 512; i += 16) {
      g.beginPath()
      g.moveTo(i, 0)
      g.lineTo(i, 360)
      g.stroke()
    }
    for (let i = 0; i < 360; i += 16) {
      g.beginPath()
      g.moveTo(0, i)
      g.lineTo(512, i)
      g.stroke()
    }
    g.strokeStyle = '#eaf2ff'
    g.lineWidth = 4
    g.strokeRect(110, 110, 290, 190)
    g.strokeRect(100, 80, 310, 30)
    g.strokeRect(225, 200, 60, 100)
    g.strokeRect(135, 150, 70, 60)
    g.strokeRect(305, 150, 70, 60)
    return tex(c)
  })

/** Fine diagonal twill for Bob's work trousers / overalls */
export const twillTexture = () =>
  memo('twill', () => {
    const [c, g] = canvas(128, 128)
    g.fillStyle = '#ffffff'
    g.fillRect(0, 0, 128, 128)
    g.strokeStyle = 'rgba(0,0,0,0.13)'
    g.lineWidth = 2
    for (let i = -128; i < 256; i += 6) {
      g.beginPath()
      g.moveTo(i, 0)
      g.lineTo(i + 128, 128)
      g.stroke()
    }
    const r = rng(9)
    for (let i = 0; i < 900; i++) {
      g.fillStyle = `rgba(${r() > 0.5 ? '255,255,255' : '0,0,0'},${0.05 + r() * 0.06})`
      g.fillRect(r() * 128, r() * 128, 2, 2)
    }
    return tex(c, 6)
  })

/** Small hard-hat label */
export const labelTexture = (text: string) =>
  memo(`label${text}`, () => {
    const [c, g] = canvas(256, 112)
    g.fillStyle = '#EFEAE1'
    g.fillRect(0, 0, 256, 112)
    g.strokeStyle = '#C9C2B6'
    g.lineWidth = 8
    g.strokeRect(6, 6, 244, 100)
    g.fillStyle = '#5E5A56'
    g.font = '900 58px "Arial Black", Arial, sans-serif'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillText(text, 128, 60)
    return tex(c)
  })

/** Fine combed strands, used as a bump map on Bob's beard, moustache and hair.
 *  `along` = 'v' streaks run down the texture (sphere UVs), 'u' across (tube UVs). */
export const strandTexture = (along: 'u' | 'v' = 'v', repeat: [number, number] = [6, 1]) =>
  memo(`strand-${along}-${repeat.join('x')}`, () => {
    const [c, g] = canvas(256, 256)
    g.fillStyle = '#808080'
    g.fillRect(0, 0, 256, 256)
    const r = rng(7)
    for (let i = 0; i < 420; i++) {
      const p = r() * 256
      const w = 0.6 + r() * 1.8
      const v = Math.floor(70 + r() * 120)
      g.globalAlpha = 0.35 + r() * 0.5
      g.fillStyle = `rgb(${v},${v},${v})`
      if (along === 'v') g.fillRect(p, 0, w, 256)
      else g.fillRect(0, p, 256, w)
    }
    g.globalAlpha = 1
    const t = tex(c, 1, false)
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.repeat.set(repeat[0], repeat[1])
    return t
  })

/** Bob's job sheet on the clipboard: a checklist with green ticks */
export const jobSheetTexture = () =>
  memo('job-sheet', () => {
    const [c, g] = canvas(384, 512)
    g.fillStyle = '#FBF6EA'
    g.fillRect(0, 0, 384, 512)
    g.fillStyle = '#1B1D33'
    g.font = '900 40px system-ui, sans-serif'
    g.fillText('JOB SHEET', 34, 112)
    g.fillStyle = '#E8692A'
    g.fillRect(34, 128, 120, 7)
    const rows = ['Website', 'Booking', 'AI helper', 'Automation']
    rows.forEach((label, i) => {
      const y = 196 + i * 76
      g.strokeStyle = '#1B1D33'
      g.lineWidth = 5
      g.strokeRect(34, y - 30, 38, 38)
      g.fillStyle = '#3A3D55'
      g.font = '700 30px system-ui, sans-serif'
      g.fillText(label, 92, y)
      g.strokeStyle = '#C9C2B2'
      g.lineWidth = 3
      g.beginPath()
      g.moveTo(92, y + 18)
      g.lineTo(350, y + 18)
      g.stroke()
      if (i < 3) {
        g.strokeStyle = '#1F9A5E'
        g.lineWidth = 9
        g.lineCap = 'round'
        g.beginPath()
        g.moveTo(40, y - 12)
        g.lineTo(52, y + 2)
        g.lineTo(80, y - 40)
        g.stroke()
      }
    })
    return tex(c)
  })
