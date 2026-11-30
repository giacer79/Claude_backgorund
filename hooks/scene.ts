// Dolomiti d'inverno: valle con villaggio, luce e neve che seguono l'orologio
// (orari invernali: alba ~7:40, tramonto ~16:45).

let seed = 11
const rnd = (): number => {
  seed = (seed * 16807) % 2147483647
  return (seed - 1) / 2147483646
}
const i0 = (n: number): number => Math.round(n)
const r1 = (n: number): number => Math.round(n * 10) / 10
const pt = (x: number, y: number): string => `${i0(x)} ${i0(y)}`
let uid = 0
// ritardo d'animazione arrotondato a 4 valori (data-d) invece di uno stile per elemento
const dl = (sec: number): string => {
  const k = Math.floor((sec % 6) / 1.5)
  return k === 0 ? '' : ` data-d="${k}"`
}
let T = 0

// ---------- keyframes a orari ----------
const kf = (name: string, pts: Array<[number, string]>): string => {
  const p = pts.slice()
  const first = p[0]
  const last = p[p.length - 1]
  if (first !== undefined && first[0] > 0) p.unshift([0, first[1]])
  if (last !== undefined && last[0] < 24) p.push([24, last[1]])
  return `@keyframes ${name}{${p.map(([h, v]) => `${((h / 24) * 100).toFixed(2)}%{${v}}`).join('')}}`
}
const op = (pts: Array<[number, number]>): Array<[number, string]> => pts.map(([h, v]) => [h, `opacity:${v}`])

// ---------- gradienti ----------
const lin = (id: string, stops: Array<[number, string, number?]>): string =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a === undefined ? '' : ` stop-opacity="${a}"`}/>`).join('')}</linearGradient>`
const rad = (id: string, stops: Array<[number, string, number]>): string =>
  `<radialGradient id="${id}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient>`

// ---------- montagne ----------
const peak = (cx: number, ay: number, by: number, wl: number, wr: number, layer: string, snowFrac: number): string => {
  const id = `k${uid++}`
  const n = 8
  const ax = cx + (rnd() - 0.5) * 12
  const Lp: string[] = []
  const Rp: string[] = []
  const Mp: string[] = []
  for (let i = 0; i <= n; i++) {
    const t = i / n
    const y = by - (by - ay) * t
    const k = Math.pow(1 - t, 0.82)
    const top = i === n
    const jl = top ? 0 : (rnd() - 0.5) * wl * 0.28 * (1 - t * 0.4)
    const jr = top ? 0 : (rnd() - 0.5) * wr * 0.28 * (1 - t * 0.4)
    const jm = top ? 0 : (rnd() - 0.5) * 14
    Lp.push(pt(top ? ax : ax - wl * k + jl, y))
    Rp.push(pt(top ? ax : ax + wr * k + jr, y))
    Mp.push(pt(top ? ax : ax + wr * 0.14 * (1 - t) + jm, y))
  }
  const lit = `M${Lp.join('L')}L${Mp.slice(0, n).reverse().join('L')}Z`
  const shade = `M${Rp.slice().reverse().join('L')}L${Mp.slice(0, n).join('L')}Z`
  const x0 = ax - wl - 8
  const x1 = ax + wr + 8
  const line: string[] = []
  for (let i = 0; i <= 16; i++) {
    const x = x0 + ((x1 - x0) * i) / 16
    line.push(pt(x, ay + (by - ay) * (snowFrac + (rnd() - 0.5) * 0.2 + (i % 2 === 0 ? 0.035 : -0.035))))
  }
  const snow = `M${pt(x0, ay - 12)}L${pt(x1, ay - 12)}L${line.slice().reverse().join('L')}Z`
  const sy = ay + (by - ay) * snowFrac
  let couloirs = ''
  let strata = ''
  let fd = ''
  let fl = ''
  for (let i = 0; i < 4; i++) {
    const sx = ax - wl * 0.5 + rnd() * (wl + wr) * 0.7
    const len = (by - ay) * (0.1 + rnd() * 0.2)
    couloirs += `M${pt(sx, sy - 10)}L${pt(sx + 3, sy - 10)}L${pt(sx + (rnd() - 0.5) * 10, sy + len)}Z`
  }
  for (let i = 0; i < 6; i++) {
    const sx = ax - wl * 0.7 + rnd() * (wl + wr) * 1.2
    const sy0 = ay + (by - ay) * (0.2 + rnd() * 0.55)
    strata += `M${pt(sx, sy0)}L${pt(sx + (rnd() - 0.5) * 8, sy0 + 30 + rnd() * 60)}`
  }
  for (let i = 0; i < 6; i++) {
    const fx = ax - wl + rnd() * (wl + wr)
    const fy = ay + rnd() * (by - ay) * 0.9
    const tri = `M${pt(fx, fy)}L${pt(fx + 25 + rnd() * 40, fy + 20 + rnd() * 50)}L${pt(fx - 20 - rnd() * 30, fy + 40 + rnd() * 60)}Z`
    if (i % 2 === 0) fd += tri
    else fl += tri
  }
  return (
    `<clipPath id="${id}"><path d="${lit}"/><path d="${shade}"/></clipPath>` +
    `<clipPath id="${id}s"><path d="${snow}"/></clipPath>` +
    `<g clip-path="url(#${id})">` +
    `<path class="${layer}rl" d="${lit}"/><path class="${layer}rs" d="${shade}"/>` +
    `<path class="fd" d="${fd}"/><path class="fw" d="${fl}"/>` +
    `<path class="strata" d="${strata}"/>` +
    `<path class="${layer}sl" d="${snow}"/>` +
    `<path class="${layer}ss" d="${shade}" clip-path="url(#${id}s)"/>` +
    `<path class="${layer}sl cl" d="${couloirs}"/>` +
    `<rect class="alp" x="${i0(x0)}" y="${i0(ay - 12)}" width="${i0(x1 - x0)}" height="${i0(by - ay + 12)}"/>` +
    `</g>`
  )
}

// ---------- boschi ----------
const treeline = (y0: number, hMin: number, hMax: number, count: number, x0: number, x1: number): { dark: string; snow: string } => {
  let dark = ''
  let snow = ''
  for (let i = 0; i < count; i++) {
    const x = x0 + ((x1 - x0) * i) / count + (rnd() - 0.5) * 8
    const y = y0 + Math.sin(x / 120) * 8 + rnd() * 6
    const h = hMin + rnd() * (hMax - hMin)
    const w = h * 0.26
    dark += `M${pt(x - w, y)}L${pt(x - w * 0.4, y - h * 0.5)}L${pt(x, y - h)}L${pt(x + w * 0.4, y - h * 0.5)}L${pt(x + w, y)}Z`
    snow += `M${pt(x, y - h)}L${pt(x - w * 0.45, y - h * 0.42)}L${pt(x + w * 0.1, y - h * 0.5)}Z`
  }
  return { dark, snow }
}

// gruppi di abeti a sagoma (economici) tra le case
const grove = (spans: Array<[number, number]>, y: number, hMin: number, hMax: number, step: number): { dark: string; snow: string } => {
  let dark = ''
  let snow = ''
  for (const [x0, x1] of spans) {
    for (let x = x0; x < x1; x += step * (0.7 + rnd() * 0.6)) {
      const yy = y + (rnd() - 0.5) * 14
      const h = hMin + rnd() * (hMax - hMin)
      const w = h * 0.27
      const q = (a: number, b: number): string => pt(x + w * a, yy - h * b)
      dark += `M${q(-1, 0)}L${q(-0.42, 0.4)}L${q(-0.66, 0.4)}L${q(-0.22, 0.74)}L${q(-0.4, 0.74)}L${q(0, 1)}L${q(0.4, 0.74)}L${q(0.22, 0.74)}L${q(0.66, 0.4)}L${q(0.42, 0.4)}L${q(1, 0)}Z`
      snow += `M${q(0, 1)}L${q(-0.38, 0.76)}L${q(-0.1, 0.8)}L${q(0.3, 0.74)}ZM${q(-0.62, 0.42)}L${q(-0.3, 0.4)}L${q(-0.5, 0.3)}Z`
    }
  }
  return { dark, snow }
}

// abeti rossi realistici: rami che pendono, lato in luce e lato in ombra, neve sui rami
const spruceGrove = (spans: Array<[number, number]>, y: number, hMin: number, hMax: number, step: number): { l: string; r: string; s: string } => {
  let l = ''
  let r = ''
  let s = ''
  for (const [x0, x1] of spans) {
    for (let x = x0; x < x1; x += step * (0.75 + rnd() * 0.5)) {
      const yy = y + (rnd() - 0.5) * 12
      const h = hMin + rnd() * (hMax - hMin)
      const yTop = yy - h
      const W = h * (0.17 + rnd() * 0.05)
      let pl = `M${pt(x, yTop)}`
      let pr = pl
      for (let i = 0; i < 5; i++) {
        const t = (i + 1) / 5
        const yk = yTop + h * t * 0.97
        const w = W * Math.pow(t, 0.8)
        const nl = pt(x - w * 0.4, yk - h * 0.075)
        const tl = pt(x - w * (0.85 + rnd() * 0.3), yk + h * 0.03)
        pl += `L${nl}L${tl}`
        pr += `L${pt(x + w * 0.4, yk - h * 0.075)}L${pt(x + w * (0.85 + rnd() * 0.3), yk + h * 0.03)}`
        if (i > 0) s += `M${tl}L${nl}L${pt(x - w * 0.55, yk)}Z`
      }
      l += `${pl}L${pt(x, yy)}Z`
      r += `${pr}L${pt(x, yy)}Z`
    }
  }
  return { l, r, s }
}

const fir = (x: number, y: number, H: number): string => {
  let out = `<rect class="trunk" x="${i0(x - H * 0.02)}" y="${i0(y - H * 0.08)}" width="${i0(H * 0.04) + 1}" height="${i0(H * 0.1)}"/>`
  for (let i = 0; i < 6; i++) {
    const yT = y - H + i * H * 0.14
    const h2 = H * 0.3
    const yB = yT + h2
    const hw = H * (0.07 + i * 0.045)
    const zig: string[] = []
    const fr = [1, 0.74, 0.5, 0.22, -0.05, -0.3, -0.6, -0.84, -1]
    fr.forEach((f, j) => zig.push(pt(x + hw * f * (0.92 + rnd() * 0.16), yB + (j % 2 === 0 ? H * 0.015 : -H * 0.02) + rnd() * H * 0.01)))
    out += `<path class="fir${i % 2}" d="M${pt(x, yT)}L${zig.join('L')}Z"/>`
    out += `<path class="firs" d="M${pt(x, yT)}L${pt(x + hw, yB)}L${pt(x + hw * 0.1, yB)}Z"/>`
    out += `<path class="snowcap" d="M${pt(x, yT)}L${pt(x + hw * 0.55, yT + h2 * 0.5)}L${pt(x + hw * 0.3, yT + h2 * 0.42)}L${pt(x + hw * 0.05, yT + h2 * 0.55)}L${pt(x - hw * 0.3, yT + h2 * 0.44)}L${pt(x - hw * 0.6, yT + h2 * 0.52)}Z"/>`
    out += `<path class="snowcap acc" d="M${pt(x, yT)}L${pt(x + hw * 0.92, yT + h2 * 0.86)}L${pt(x + hw * 0.55, yT + h2 * 0.74)}L${pt(x + hw * 0.2, yT + h2 * 0.9)}L${pt(x - hw * 0.2, yT + h2 * 0.74)}L${pt(x - hw * 0.6, yT + h2 * 0.9)}L${pt(x - hw * 0.94, yT + h2 * 0.84)}Z"/>`
  }
  return out
}

// luci di un abete decorato (sopra il velo notturno)
const firLights = (x: number, y: number, H: number): string => {
  const cols = ['lw', 'lr', 'lw', 'lg', 'lw', 'lb']
  let out = ''
  let k = 0
  for (let i = 0; i < 6; i++) {
    const yB = y - H + i * H * 0.14 + H * 0.3
    const hw = H * (0.07 + i * 0.045)
    for (let j = 0; j < 5; j++) {
      const f = -0.78 + j * 0.39
      const by = i0(yB - H * 0.03 - Math.abs(f) * H * 0.01)
      if (by < 880) {
        out += `<circle class="bulb ${cols[k % 6]}" cx="${i0(x + hw * f)}" cy="${by}" r="${r1(Math.max(1.6, H * 0.011))}"${dl((k * 0.9) % 5)}/>`
      }
      k++
    }
  }
  const R = H * 0.05
  const p: string[] = []
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5
    const rr = i % 2 === 0 ? R : R * 0.45
    p.push(pt(x + Math.cos(a) * rr, y - H - R * 0.5 + Math.sin(a) * rr))
  }
  return out + `<path class="xstar" d="M${p.join('L')}Z"/>`
}

// ---------- baite ----------
const lits: string[] = []
const chalet = (x: number, y: number, s: number, v: number, smoke: boolean): string => {
  const w = 120
  const h = 58
  const g = 30
  const o = 14
  const d = 64
  const pl = (...p: Array<[number, number]>): string => `M${p.map(q => pt(q[0], q[1])).join('L')}Z`
  const A: [number, number] = [w / 2, -h - g - 3]
  const B: [number, number] = [w + o, -h + 6]
  const C: [number, number] = [w + o + d, -h + 6 - d * 0.25]
  const D: [number, number] = [w / 2 + d, -h - g - 3 - d * 0.25]
  const up = (p: [number, number], k: number): [number, number] => [p[0], p[1] - k]
  const tf = `translate(${i0(x)} ${i0(y)}) scale(${s})`
  let out = `<g transform="${tf}">`
  out += `<ellipse class="gshadow" cx="${w / 2 + d / 2}" cy="3" rx="${w * 0.78}" ry="8"/>`
  out += `<path class="stone" d="${pl([0, 0], [w, 0], [w, -12], [0, -12])}"/>`
  out += `<path class="stoneS" d="${pl([w, 0], [w + d, -d * 0.25], [w + d, -d * 0.25 - 12], [w, -12])}"/>`
  out += `<path class="wallL${v % 2}" d="${pl([0, -12], [w, -12], [w, -h], [0, -h])}"/>`
  out += `<path class="wallS" d="${pl([w, -12], [w + d, -12 - d * 0.25], [w + d, -h - d * 0.25], [w, -h])}"/>`
  out += `<path class="logs" d="M0 -20H${w}M0 -28H${w}M0 -36H${w}M0 -44H${w}M0 -52H${w}M${w} -20L${w + d} ${-20 - d * 0.25}M${w} -30L${w + d} ${-30 - d * 0.25}M${w} -40L${w + d} ${-40 - d * 0.25}M${w} -50L${w + d} ${-50 - d * 0.25}"/>`
  out += `<path class="gable" d="${pl([0, -h], [w, -h], [w / 2, -h - g])}"/>`
  out += `<path class="logs" d="M${w / 2 - 18} ${-h - 11}V${-h}M${w / 2 - 6} ${-h - 21}V${-h}M${w / 2 + 6} ${-h - 21}V${-h}M${w / 2 + 18} ${-h - 11}V${-h}"/>`
  out += `<rect class="wallfade" x="0" y="${-h}" width="${w}" height="${h - 12}"/>`
  out += `<path class="roofP" d="${pl(A, B, C, D)}"/>`
  out += `<path class="eave" d="M${-o} ${-h + 6}L${pt(A[0], A[1])}L${pt(B[0], B[1])}"/>`
  out += `<path class="snowroof" d="${pl(up(A, 5), up(B, 3), up(C, 3), up(D, 5))}"/>`
  out += `<path class="snowroof acc" d="${pl(up(A, 11), up(B, 8), up(C, 8), up(D, 11))}"/>`
  out += `<path class="snowlip" d="M${pt(B[0], B[1] + 1)}L${pt(C[0], C[1] + 1)}"/>`
  out += `<path class="snowline" d="M${pt(B[0], B[1] - 2)}L${pt(C[0], C[1] - 2)}"/>`
  out += `<path class="snowline acc" d="M${pt(B[0], B[1] - 5)}L${pt(C[0], C[1] - 5)}M${pt(-o, -h + 3)}L${pt(A[0], A[1] - 8)}"/>`
  if (v !== 1) {
    out += `<rect class="wood2" x="-8" y="${-h * 0.5 - 4}" width="${w + 16}" height="5"/>`
    let rail = ''
    for (let i = 0; i <= 15; i++) rail += `M${i0(-6 + (i * (w + 12)) / 15)} ${i0(-h * 0.5 - 4)}v-13`
    out += `<path class="rail" d="${rail}M-8 ${-h * 0.5 - 17}H${w + 8}"/>`
  }
  const wins: number[] = [w * 0.17, w * 0.6]
  let lit = ''
  wins.forEach(wx => {
    out += `<rect class="shutter" x="${i0(wx - 7)}" y="${-h + 14}" width="6" height="26"/><rect class="shutter" x="${i0(wx + 21)}" y="${-h + 14}" width="6" height="26"/>`
    out += `<rect class="wframe" x="${i0(wx - 1)}" y="${-h + 13}" width="22" height="28"/>`
    out += `<rect class="glass" x="${i0(wx + 1)}" y="${-h + 15}" width="18" height="24"/>`
    lit += `<circle fill="url(#wg)" cx="${i0(wx + 10)}" cy="${-h + 27}" r="34"/>`
    lit += `<ellipse fill="url(#wg)" cx="${i0(wx + 10)}" cy="6" rx="38" ry="9"/>`
    lit += `<rect class="litwin" x="${i0(wx + 1)}" y="${-h + 15}" width="18" height="24"/>`
    lit += `<path class="mull" d="M${i0(wx + 10)} ${-h + 15}V${-h + 39}M${i0(wx + 1)} ${-h + 27}H${i0(wx + 19)}"/>`
  })
  out += `<path class="mull" d="M${i0(wins[0]! + 10)} ${-h + 15}V${-h + 39}M${i0(wins[0]! + 1)} ${-h + 27}H${i0(wins[0]! + 19)}M${i0(wins[1]! + 10)} ${-h + 15}V${-h + 39}M${i0(wins[1]! + 1)} ${-h + 27}H${i0(wins[1]! + 19)}" style="stroke:#e8e2d6"/>`
  out += `<rect class="glass" x="${w / 2 - 5}" y="${-h - g * 0.45 - 5}" width="10" height="10" rx="5"/>`
  lit += `<circle fill="url(#wg)" cx="${w / 2}" cy="${-h - g * 0.45}" r="18"/><circle class="litwin" cx="${w / 2}" cy="${-h - g * 0.45}" r="5"/>`
  out += `<rect class="door" x="${w * 0.42}" y="-44" width="20" height="32"/>`
  const t = 0.6
  const cx = w / 2 + d * t
  const cy = -h - g - 3 - d * 0.25 * t
  out += `<rect class="stoneS" x="${i0(cx - 6)}" y="${i0(cy - 26)}" width="12" height="26"/>`
  out += `<rect class="snowroof" x="${i0(cx - 8)}" y="${i0(cy - 30)}" width="16" height="6" rx="3"/>`
  if (smoke) {
    for (const c of ['', ' p2', ' p3']) out += `<circle class="smoke puff${c}" cx="${i0(cx)}" cy="${i0(cy - 34)}" r="9"/>`
  }
  out += `<path class="gsoft" d="M-26 4C0 -8 60 -10 ${w + 30} -2C${w + 60} -6 ${w + d + 20} -${d * 0.25 + 2} ${w + d + 36} -${d * 0.25 - 4}L${w + d + 36} 12H-26Z"/>`
  out += `<path class="gsoft acc" d="M-32 6C0 -20 70 -22 ${w + 30} -10C${w + 70} -16 ${w + d + 30} -${d * 0.25 + 12} ${w + d + 44} -${d * 0.25 - 8}L${w + d + 44} 14H-32Z"/>`
  out += `</g>`
  const off = i0((rnd() - 0.5) * 4800)
  lits.push(`<g transform="${tf}"><g class="lit${v % 3}" style="animation-delay:${-(T + off)}s">${lit}</g></g>`)
  return out
}

const church = (x: number, y: number, s: number): string => {
  const tf = `translate(${i0(x)} ${i0(y)}) scale(${s})`
  let o = `<g transform="${tf}">`
  o += `<ellipse class="gshadow" cx="40" cy="3" rx="95" ry="8"/>`
  o += `<rect class="wallW" x="-70" y="-46" width="84" height="46"/>`
  o += `<path class="roofP" d="M-78 -44L-28 -76L22 -44Z"/>`
  o += `<path class="snowroof" d="M-80 -46L-28 -81L24 -46L16 -44L-28 -74L-72 -44Z"/>`
  o += `<path class="snowroof acc" d="M-82 -45L-28 -84L26 -45L10 -40L-28 -70L-76 -40Z"/>`
  o += `<rect class="wallW" x="14" y="-132" width="36" height="132"/><rect class="wallWS" x="38" y="-132" width="12" height="132"/>`
  o += `<path class="roofP" d="M10 -132L32 -196L54 -132Z"/>`
  o += `<path class="snowroof" d="M32 -198L52 -134L46 -134L32 -186L18 -134L12 -134Z"/>`
  o += `<path class="snowroof acc" d="M32 -200L56 -132L40 -140L32 -176L24 -140L8 -132Z"/>`
  o += `<path class="cross" d="M32 -212V-197M26 -206H38"/>`
  o += `<path class="glass" d="M26 -96V-118A6 6 0 0 1 38 -118V-96Z"/>`
  o += `<circle class="clock" cx="32" cy="-76" r="9"/><path class="hands" d="M32 -76V-83M32 -76L37 -73"/>`
  o += `<path class="glass" d="M-48 -8V-26A6 6 0 0 1 -36 -26V-8ZM-20 -8V-26A6 6 0 0 1 -8 -26V-8Z"/>`
  o += `<path class="gsoft" d="M-92 4C-40 -8 20 -8 72 2V12H-92Z"/><path class="gsoft acc" d="M-98 6C-40 -14 24 -14 78 0V14H-98Z"/>`
  o += `</g>`
  lits.push(
    `<g transform="${tf}"><g class="lamp"><circle fill="url(#wg)" cx="32" cy="-108" r="28"/><path class="litwin" d="M26 -96V-118A6 6 0 0 1 38 -118V-96Z"/><circle fill="url(#wg)" cx="-28" cy="-20" r="34"/><path class="litwin" d="M-48 -8V-26A6 6 0 0 1 -36 -26V-8ZM-20 -8V-26A6 6 0 0 1 -8 -26V-8Z"/></g></g>`,
  )
  return o
}

const fence = (x0: number, x1: number, y: number): string => {
  let posts = ''
  for (let x = x0; x < x1; x += 22) posts += `M${x} ${y - 26}h4v32h-4Z`
  return `<path class="wood2" d="${posts}"/><path class="rails" d="M${x0} ${y - 18}H${x1}M${x0} ${y - 6}H${x1}"/>`
}
const lamp = (x: number, y: number): string => {
  lits.push(`<g class="lamp"><circle fill="url(#wg)" cx="${x + 2}" cy="${y - 74}" r="46"/><ellipse fill="url(#wg)" cx="${x + 2}" cy="${y}" rx="50" ry="10"/><rect class="litwin" x="${x - 1}" y="${y - 80}" width="6" height="8"/></g>`)
  return `<rect class="wood2" x="${x}" y="${y - 70}" width="4" height="74"/><rect class="wframe" x="${x - 3}" y="${y - 82}" width="10" height="12"/><rect class="glass" x="${x - 1}" y="${y - 80}" width="6" height="8"/>`
}

// ---------- Babbo Natale con le renne ----------
const deer = (x: number, y: number, nose: boolean, stand: boolean): string =>
  `<g transform="translate(${x} ${y})"><ellipse class="dr" cx="0" cy="0" rx="15" ry="6.5"/><path class="dr" d="M10 -3L19 -12L24 -10L21 -2Z"/><ellipse class="dr" cx="25" cy="-11" rx="6" ry="3.5" transform="rotate(20 25 -11)"/>` +
  `<path class="ant" d="M22 -14L19 -23M21 -19L16 -22M25 -14L28 -23M26 -19L31 -22"/><path class="leg" d="${stand ? 'M10 4L12 14M6 5L7 14M-8 4L-9 14M-11 4L-12 14' : 'M10 4L23 11M6 5L16 14M-8 4L-21 9M-11 4L-23 6'}"/>` +
  `<circle cx="30" cy="-9.5" r="${nose ? 2.2 : 1.4}" fill="${nose ? '#ff3a2a' : '#3a261a'}"/>${nose ? '<circle fill="url(#rg)" cx="30" cy="-9.5" r="11"/>' : ''}</g>`

const santa = (cls: string, stand: boolean): string =>
  `<g class="${cls}"><g class="${stand ? '' : 'bob'}"><g transform="scale(.62)">` +
  (stand ? `<ellipse class="gshadow" cx="-92" cy="16" rx="160" ry="7"/>` : '') +
  `<path class="harn" d="M18 -2L-40 -2M-26 2L-88 2M-70 -4L-128 -4M-110 0L-168 0"/>` +
  deer(0, 0, true, stand) + deer(-42, stand ? 0 : 3, false, stand) + deer(-84, stand ? 0 : -3, false, stand) + deer(-126, stand ? 0 : 2, false, stand) +
  `<path class="runner" d="M-232 14C-212 20 -190 20 -172 12C-166 9 -164 2 -168 -1"/>` +
  `<path class="sleigh" d="M-232 4C-232 -10 -212 -12 -196 -8L-178 -18L-176 -12L-186 -2C-190 10 -220 12 -232 4Z"/>` +
  `<circle class="gift" cx="-222" cy="-12" r="8"/><circle class="gift2" cx="-210" cy="-9" r="5"/>` +
  `<circle class="suit" cx="-196" cy="-14" r="6.5"/><circle class="skin" cx="-194" cy="-22" r="3.4"/><path class="suit" d="M-198 -24L-192 -34L-189 -24Z"/><circle class="beard" cx="-192" cy="-19" r="2.6"/><circle class="beard" cx="-192" cy="-35" r="1.8"/>` +
  `<circle fill="url(#wg)" cx="-180" cy="-14" r="14"/></g></g></g>`

// tessere di neve che si ripetono (una sola copia nel file)
const flakeTile = (id: string, w: number, h: number, count: number, size: number): string => {
  let c = ''
  for (let i = 0; i < count; i++) {
    c += `<circle cx="${i0(size * 2 + rnd() * (w - size * 4))}" cy="${i0(size * 2 + rnd() * (h - size * 4))}" r="${r1(size * (0.6 + rnd() * 0.8))}"/>`
  }
  return `<pattern id="${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse"><g fill="#fff">${c}</g></pattern>`
}
const snowLayer = (id: string, h: number): string => `<rect y="${-h}" width="1600" height="${1000 + h}" fill="url(#${id})"/>`

const stars = (): string => {
  let out = ''
  for (let i = 0; i < 36; i++) {
    out += `<circle class="star" cx="${i0(rnd() * 1600)}" cy="${i0(rnd() * 215)}" r="${r1(0.6 + rnd() * 1.1)}"${dl(rnd() * 6)}/>`
  }
  return out
}

const css = (e: number): string => {
  const D = `;animation-duration:86400s;animation-timing-function:linear;animation-fill-mode:both;animation-delay:-${e}s`
  const a = (cls: string, name: string): string => `.${cls}{animation-name:${name}${D}}`
  return `
.fd{fill:#1b1030;opacity:.1}.fw{fill:#fff;opacity:.1}
.frl{fill:url(#gfrl)}.frs{fill:url(#gfrs)}.fsl{fill:url(#gfsl)}.fss{fill:url(#gfss)}
.nrl{fill:url(#gnrl)}.nrs{fill:url(#gnrs)}.nsl{fill:url(#gnsl)}.nss{fill:url(#gnss)}
.strata{fill:none;stroke:#3d3248;stroke-opacity:.2;stroke-width:1.2}
.cl{opacity:.7}
.hill{fill:#566f6c}.hillT{fill:#35544e}.hillT2{fill:#26433d}.hillTs{fill:#eef3f9}
.gBack{fill:#e4ecf5}.gMid{fill:#f1f5fa}.gFront{fill:#f8fafd}.gsoft{fill:#f9fbfe}.gshadow{fill:#5d7191;opacity:.28}
.gsh{fill:#a9bad2;opacity:.3}
.road{fill:#d6e0ed}.track{fill:none;stroke:#aebdd3;stroke-width:3;opacity:.6}
.trunk{fill:#4a392d}.fir0{fill:#2b4f44}.fir1{fill:#31594c}.firs{fill:#0f241f;opacity:.38}
.snowcap{fill:#eef3f9}
.trl{fill:#3a5f50}.trr{fill:#1c372f}
.wallL0{fill:#8c6a4c}.wallL1{fill:#9c7d5e}.wallS{fill:#5b4430}.wallW{fill:#e6dfd3}.wallWS{fill:#bfb6a8}
.gable{fill:#7d5d41}.logs{fill:none;stroke:#2e1c10;stroke-opacity:.34;stroke-width:1.3}
.wallfade{fill:url(#wf)}
.roofP{fill:#4b3b2d}.eave{fill:none;stroke:#3a2c20;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}
.snowroof{fill:url(#snowg)}.snowline{fill:none;stroke:#f1f5fa;stroke-width:6;stroke-linecap:round}
.snowlip{fill:none;stroke:#9fb0c8;stroke-width:3;opacity:.55;stroke-linecap:round}
.stone{fill:#85868c}.stoneS{fill:#64656c}
.wood2{fill:#5f4430}.rail{fill:none;stroke:#5f4430;stroke-width:2.2}.rails{fill:none;stroke:#5f4430;stroke-width:3}
.shutter{fill:#6f3a31}.wframe{fill:#e4ddcf}.glass{fill:#2c3a47}.door{fill:#41291c}.mull{fill:none;stroke:#3b2a1c;stroke-width:1.2}
.clock{fill:#efe9dc;stroke:#6d5a45;stroke-width:1.4}.hands{fill:none;stroke:#222;stroke-width:1.4}.cross{fill:none;stroke:#caa86a;stroke-width:2.5}
.litwin{fill:#ffd88a}.lw{fill:#ffe3a6}.lr{fill:#e2685a}.lg{fill:#78c48a}.lb{fill:#7db8e8}.xstar{fill:#f4d27a}
.flakes{fill:#fff}.smoke{fill:#e8edf4;opacity:0}
.sunc{fill:#fff3cf}
.veil{fill:#17296a;opacity:0}.warm{fill:#ff9455;opacity:0}
.nightsky,.dawnsky,.dusksky{opacity:0}
.lit0,.lit1,.lit2,.lamp,.alp,.alp2,.starsg,.moong{opacity:0}
.alp{fill:#ff9a85}.alp2{fill:#d9777a}
.moong{fill:#f6f1de}
.sung{transform:translate(850px,240px)}
.star{fill:#fff}
.dr{fill:#7a5236}.ant{fill:none;stroke:#b8a58a;stroke-width:1.5;stroke-linecap:round}.leg{fill:none;stroke:#7a5236;stroke-width:2.8;stroke-linecap:round}
.harn{fill:none;stroke:#e0c682;stroke-width:.9}.runner{fill:none;stroke:#e2b44d;stroke-width:2.2;stroke-linecap:round}
.sleigh{fill:#b43a36}.gift{fill:#8a5a3c}.gift2{fill:#4a8a5a}.suit{fill:#c4302b}.skin{fill:#f0c9a8}.beard{fill:#fff}

.parked{opacity:0}
.fly{transform:translate(-400px,170px);animation:fly 150s linear infinite;animation-delay:-14s}
.bob{animation:bob 2.2s ease-in-out infinite alternate}
.acc{opacity:.55}
${a('acc', 'build')}${a('rise', 'rise')}${a('heavy', 'heavy')}
${a('nightsky', 'ns')}${a('dawnsky', 'ds')}${a('dusksky', 'us')}${a('veil', 'vl')}${a('warm', 'wm')}
${a('lit0', 'l0')}${a('lit1', 'l1')}${a('lit2', 'l2')}${a('lamp', 'lp')}${a('alp', 'al')}${a('alp2', 'al2')}
${a('starsg', 'st')}${a('parked', 'pk')}${a('moong', 'mo')}${a('sung', 'su')}${a('sunc', 'sc')}
.fall-back{animation:fallb 42s linear infinite}.fall-mid{animation:fallm 28s linear infinite}.fall-front{animation:fallf 19s linear infinite}
.sway{animation:sway 11s ease-in-out infinite alternate}
.bulb{animation:bulb 4s ease-in-out infinite}
.star{animation:twinkle 6s ease-in-out infinite}
[data-d="1"]{animation-delay:-1.5s}[data-d="2"]{animation-delay:-3s}[data-d="3"]{animation-delay:-4.5s}
.puff{animation:puff 10s ease-out infinite}.p2{animation-delay:-3.3s}.p3{animation-delay:-6.6s}
@keyframes fly{0%{transform:translate(-400px,190px)}12%{transform:translate(520px,120px)}24%{transform:translate(1200px,150px)}30%{transform:translate(2000px,190px)}100%{transform:translate(2000px,190px)}}
@keyframes bob{from{transform:translateY(-4px)}to{transform:translateY(5px)}}
@keyframes build{from{opacity:0}to{opacity:1}}
@keyframes rise{from{transform:translateY(38px)}to{transform:translateY(0)}}
@keyframes heavy{from{opacity:.3}to{opacity:1}}
@keyframes fallb{to{transform:translateY(530px)}}@keyframes fallm{to{transform:translateY(470px)}}@keyframes fallf{to{transform:translateY(410px)}}
@keyframes sway{from{transform:translateX(-16px)}to{transform:translateX(16px)}}
@keyframes twinkle{0%,100%{opacity:.9}50%{opacity:.45}}
@keyframes bulb{0%,100%{opacity:1}50%{opacity:.55}}
@keyframes puff{0%{opacity:0;transform:translate(0,0) scale(.6)}20%{opacity:.4}100%{opacity:0;transform:translate(30px,-130px) scale(2.1)}}
${kf('ns', op([[0, 1], [6.3, 1], [7.1, 0.7], [7.7, 0.15], [8.2, 0], [16.6, 0], [17.1, 0.35], [17.6, 0.75], [18.2, 1], [24, 1]]))}
${kf('ds', op([[0, 0], [6.7, 0], [7.4, 0.7], [7.9, 1], [8.6, 0.4], [9.4, 0], [24, 0]]))}
${kf('us', op([[0, 0], [15.4, 0], [16.2, 0.5], [16.8, 1], [17.3, 0.8], [17.9, 0.2], [18.4, 0], [24, 0]]))}
${kf('vl', op([[0, 0.56], [6.3, 0.56], [7, 0.42], [7.7, 0.12], [8.3, 0], [15.8, 0], [16.5, 0.06], [17, 0.24], [17.6, 0.46], [18.3, 0.56], [24, 0.56]]))}
${kf('wm', op([[0, 0], [7.1, 0], [7.7, 0.13], [8.4, 0.05], [9, 0], [15.7, 0], [16.3, 0.1], [16.8, 0.17], [17.4, 0.05], [17.9, 0], [24, 0]]))}
${kf('l0', op([[0, 0], [5.4, 0], [5.9, 1], [7.6, 1], [8.2, 0], [15.6, 0], [16.1, 1], [22.8, 1], [23.4, 0], [24, 0]]))}
${kf('l1', op([[0, 0], [6.1, 0], [6.5, 1], [7.5, 1], [8.1, 0], [15.8, 0], [16.3, 1], [23.5, 1], [24, 0.7]]))}
${kf('l2', op([[0, 0], [15.9, 0], [16.4, 1], [21.8, 1], [22.4, 0.5], [24, 0]]))}
${kf('lp', op([[0, 1], [7.8, 1], [8.4, 0], [16, 0], [16.5, 1], [24, 1]]))}
${kf('al', op([[0, 0], [7, 0], [7.8, 0.5], [8.6, 0], [15.9, 0], [16.5, 0.55], [17.3, 0], [24, 0]]))}
${kf('al2', op([[0, 0], [7, 0], [7.8, 0.25], [8.6, 0], [15.9, 0], [16.5, 0.3], [17.3, 0], [24, 0]]))}
${kf('st', op([[0, 1], [6.2, 1], [7.1, 0], [17.1, 0], [18.3, 1], [24, 1]]))}
${kf('pk', [[0, 'opacity:0'], [16.05, 'opacity:0;transform:translate(1150px,230px) scale(.9)'], [16.15, 'opacity:1;transform:translate(1100px,260px) scale(.9)'], [16.5, 'opacity:1;transform:translate(955px,915px) scale(1.15)'], [18, 'opacity:1;transform:translate(955px,915px) scale(1.15)'], [18.4, 'opacity:0;transform:translate(600px,300px) scale(.9)'], [24, 'opacity:0']])}
${kf('mo', [[0, 'opacity:1;transform:translate(800px,100px)'], [3, 'transform:translate(600px,106px)'], [5.5, 'transform:translate(380px,150px)'], [6.9, 'opacity:1;transform:translate(240px,195px)'], [7.6, 'opacity:0;transform:translate(200px,205px)'], [16.9, 'opacity:0;transform:translate(1440px,210px)'], [17.5, 'opacity:1;transform:translate(1400px,205px)'], [20, 'transform:translate(1150px,140px)'], [24, 'opacity:1;transform:translate(800px,100px)']])}
${kf('su', [[7.2, 'opacity:0;transform:translate(150px,640px)'], [7.7, 'opacity:1;transform:translate(215px,540px)'], [9, 'transform:translate(430px,360px)'], [11, 'transform:translate(700px,262px)'], [12.3, 'transform:translate(850px,238px)'], [14.5, 'transform:translate(1110px,285px)'], [16, 'transform:translate(1290px,400px)'], [16.9, 'opacity:1;transform:translate(1400px,560px)'], [17.3, 'opacity:0;transform:translate(1440px,660px)']])}
${kf('sc', [[7.7, 'fill:#ff9a5c'], [9.2, 'fill:#fff3cf'], [15, 'fill:#fff3cf'], [16.5, 'fill:#ff8c4e']])}
`
}

/** `elapsed`: secondi dalla mezzanotte. */
export const buildScene = (elapsed: number): string => {
  seed = 11
  uid = 0
  T = elapsed
  lits.length = 0
  const far = [
    peak(150, 300, 650, 170, 150, 'f', 0.42),
    peak(360, 240, 650, 140, 170, 'f', 0.4),
    peak(600, 430, 650, 170, 130, 'f', 0.55),
    peak(930, 330, 650, 190, 160, 'f', 0.42),
    peak(1170, 235, 650, 150, 160, 'f', 0.4),
    peak(1400, 330, 650, 150, 190, 'f', 0.44),
    peak(1590, 440, 650, 100, 120, 'f', 0.55),
  ].join('')
  const near = [peak(40, 440, 700, 170, 150, 'n', 0.5), peak(820, 520, 700, 220, 190, 'n', 0.62), peak(1500, 395, 700, 160, 190, 'n', 0.46)].join('')
  const t1 = treeline(668, 16, 30, 64, 0, 1600)
  const t2 = treeline(706, 34, 62, 14, 0, 420)
  const t3 = treeline(706, 34, 62, 12, 1260, 1600)

  const village =
    chalet(560, 712, 0.42, 0, true) + chalet(690, 708, 0.46, 1, false) + church(830, 716, 0.62) +
    chalet(940, 710, 0.44, 0, true) + chalet(1060, 714, 0.42, 1, false) + chalet(1170, 710, 0.46, 0, true)
  const mid = chalet(420, 784, 0.72, 0, true) + chalet(640, 792, 0.74, 1, false) + chalet(1010, 790, 0.7, 2, true) + chalet(1220, 800, 0.82, 1, true)
  const gb = grove([[0, 330], [440, 558], [640, 690], [880, 938], [1026, 1060], [1145, 1168], [1262, 1600]], 722, 34, 56, 30)
  const gm = spruceGrove([[0, 410], [564, 640], [790, 1008], [1150, 1218], [1385, 1600]], 806, 58, 98, 46)
  const gf = spruceGrove([[790, 960]], 884, 66, 104, 60)
  const lamps = lamp(740, 860) + lamp(920, 868)
  const front = chalet(560, 902, 1.1, 0, true) + chalet(980, 898, 1.0, 1, true)

  const defs =
    lin('sky', [[0, '#7fa9d2'], [0.6, '#b9d2e6'], [1, '#e6eef5']]) +
    lin('dawn', [[0, '#51709f', 0.85], [0.5, '#c98d8c'], [0.85, '#f3bd90'], [1, '#f8d7a8']]) +
    lin('dusk', [[0, '#3d4d88', 0.9], [0.5, '#a96b93'], [0.85, '#ee9a6c'], [1, '#f6c27c']]) +
    lin('night', [[0, '#02040e'], [0.7, '#070b1e'], [1, '#101733']]) +
    lin('mist', [[0, '#e9eff7', 0], [1, '#e9eff7', 0.9]]) +
    lin('gfrl', [[0, '#c6bccf'], [1, '#dcdae7']]) + lin('gfrs', [[0, '#a99fb9'], [1, '#cdcce0']]) +
    lin('gfsl', [[0, '#fbfcff'], [1, '#e3e9f4']]) + lin('gfss', [[0, '#d6ddee'], [1, '#bcc7de']]) +
    lin('gnrl', [[0, '#bfb2c2'], [1, '#9b8fa6']]) + lin('gnrs', [[0, '#8e829c'], [1, '#6c627d']]) +
    lin('gnsl', [[0, '#ffffff'], [1, '#dde5f1']]) + lin('gnss', [[0, '#cdd6e8'], [1, '#aab6d0']]) +
    lin('wf', [[0, '#000', 0], [1, '#000', 0.3]]) + lin('snowg', [[0, '#fbfdff'], [1, '#d9e3f0']]) +
    rad('wg', [[0, '#ffc66b', 0.6], [0.4, '#ffb458', 0.25], [1, '#ffb458', 0]]) +
    rad('sg', [[0, '#fff6d8', 0.95], [0.25, '#ffe9b0', 0.4], [1, '#ffe9b0', 0]]) +
    rad('rg', [[0, '#ff4a3a', 0.7], [1, '#ff4a3a', 0]]) +
    rad('mg', [[0, '#e8eeff', 0.5], [1, '#e8eeff', 0]]) +
    flakeTile('fpb', 400, 530, 9, 1.4) + flakeTile('fpm', 370, 470, 7, 2.1) + flakeTile('fpf', 340, 410, 5, 3.3)

  const body = `${far}
<rect y="500" width="1600" height="170" fill="url(#mist)"/>
<g class="flakes"><g class="fall-back" opacity=".5">${snowLayer('fpb', 530)}</g></g>
${near}
<rect y="560" width="1600" height="140" fill="url(#mist)" opacity=".7"/>
<path class="hill" d="M0 664C300 640 700 664 1000 650C1250 640 1450 656 1600 646V760H0Z"/>
<path class="hillT" d="${t1.dark}"/><path class="hillTs" d="${t1.snow}"/>
<path class="gBack" d="M0 700C220 684 420 696 640 690C900 682 1150 698 1350 690C1460 686 1540 694 1600 690V1000H0Z"/>
<path class="hillT2" d="${t2.dark}${t3.dark}"/><path class="hillTs" d="${t2.snow}${t3.snow}"/>
${village}
<path class="fir0" d="${gb.dark}"/><path class="snowcap acc" d="${gb.snow}"/>
<path class="gMid" d="M0 790C260 760 560 778 820 768C1080 758 1330 782 1600 764V1000H0Z"/>
<path class="gsh" d="M0 800C200 780 420 800 640 792C400 820 200 830 0 830Z M900 800C1100 780 1350 800 1600 780V812C1350 826 1100 818 900 800Z"/>
${mid}
<path class="trl" d="${gm.l}"/><path class="trr" d="${gm.r}"/><path class="snowcap acc" d="${gm.s}"/>
${lamps}
${front}
<path class="trl" d="${gf.l}"/><path class="trr" d="${gf.r}"/><path class="snowcap acc" d="${gf.s}"/>
${fence(60, 460, 900)}${fence(1180, 1500, 912)}
${fir(120, 975, 330)}${fir(260, 940, 150)}${fir(1520, 985, 300)}${fir(1400, 950, 150)}
<path class="gFront rise" d="M0 905C300 880 640 898 960 888C1240 878 1440 894 1600 880V1060H0Z"/>
<g class="flakes"><g class="heavy"><g class="fall-mid" opacity=".8">${snowLayer('fpm', 470)}</g></g></g>
<g class="flakes"><g class="heavy"><g class="sway"><g class="fall-front">${snowLayer('fpf', 410)}</g></g></g></g>`

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
<style>${css(elapsed)}</style>
<defs>${defs}</defs>
<rect width="1600" height="1000" fill="url(#sky)"/>
<rect class="dawnsky" width="1600" height="700" fill="url(#dawn)"/>
<rect class="dusksky" width="1600" height="700" fill="url(#dusk)"/>
<rect class="nightsky" width="1600" height="700" fill="url(#night)"/>
<g class="sung"><circle r="230" fill="url(#sg)" opacity=".55"/><circle r="70" fill="url(#sg)"/><circle class="sunc" r="22"/></g>
${body}
<rect class="warm" width="1600" height="1000"/>
<rect class="veil" width="1600" height="1000"/>
<g>${lits.join('')}</g>
<g class="lamp"><g>${firLights(120, 975, 330)}${firLights(1520, 985, 300)}</g></g>
<g class="starsg">${stars()}${santa('fly', false)}</g>
<g class="parked">${santa('park', true)}</g>
<g class="moong"><circle r="90" fill="url(#mg)"/><circle r="30"/><circle r="6" cx="-8" cy="-6" fill="#c7c2b0" opacity=".35"/><circle r="9" cx="9" cy="8" fill="#c7c2b0" opacity=".3"/><circle r="4" cx="10" cy="-12" fill="#c7c2b0" opacity=".3"/></g>
</svg>`
}
