// 提醒：手柄自己会出声。喝水、吃饭、开会、歇眼睛，一声一换天：声波从手柄的喇叭里荡出来，把整个画面刷成新的颜色。
// 喝水那句是应用自带的原话；吃饭、开会、歇眼睛是用户自己加的那种（dsctl alarm add at 12:00 --name …）。
import { worded, COPY, LANG } from './score.js'
import { GLYPHS } from './glyph-data.js'
import { ACID, INK, BLUE, PAPER, AMBER, VIOLET, PINK, lerp, part, out, inn, both, ring, spring, mix, blend, el, put, putGlyph, svg, line, rise, fit, speech, swim, sway } from './kit.js'

const AT = [0.95, 3.15, 5.35, 7.55], BYE = 9.95 // 一声提醒停两秒多：看得清图标，也读得完那句话
const LOOK = [[BLUE, ACID, '#ffffff', 'droplet', 'circle'], [AMBER, '#ffffff', INK, 'utensils', 'square'], [VIOLET, PINK, '#ffffff', 'calendar-days', 'triangle'], ['#0a8f5b', ACID, '#ffffff', 'eye', 'cross']] // 底色、图形的颜色、字色、图标、垫在后面的图形
const SHAPE = { circle: '<circle r="150"/>', square: '<rect x="-138" y="-138" width="276" height="276"/>', triangle: '<path d="M0-190 178 122H-178Z"/>', cross: '<path d="M-52-158H52V-52H158V52H52V158H-52V52H-158V-52H-52Z" transform="rotate(45)"/>' }
let VOICE
worded(() => { VOICE = COPY.bells.map(([, text], i) => [...text].map((_, k) => AT[i] + 0.5 + k * 0.85 / text.length)) })
export const CUES = { AT, VOICE, BYE } // 配乐照着这些时刻走（music/music.mjs）

export function remind(back, front, pad, under) {
  const root = el('div', 'sec', back), top = el('div', 'sec', front)
  const rings = svg(root, Array.from({ length: 5 }, () => '<circle fill="none"/>').join(''), 'cue').querySelectorAll('circle')
  const title = line(root, 'title', COPY.remind), cap = line(root, 'title', COPY.remindCap)
  const discs = svg(under, [...LOOK.map(([c]) => `<circle fill="${c}"/>`), `<circle fill="${PAPER}"/>`].join('')), disc = discs.querySelectorAll('circle')
  const art = svg(root, LOOK.map(([, c, , icon, shape]) => `<g><g fill="${c}">${SHAPE[shape]}</g><g fill="none" stroke="${INK}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><g transform="scale(8.6) translate(-12 -12)">${GLYPHS[icon]}</g></g></g>`).join('')), arts = [...art.children]
  const times = COPY.bells.map(([t]) => line(root, 'digits', t)), said = COPY.bells.map(([, t]) => speech(top, [t]))
  const bells = svg(top, Array.from({ length: 6 }, () => '<path fill="none"/>').join(''), 'cue').querySelectorAll('path')

  const slot = c => AT.findLastIndex(t => c > t), loud = c => VOICE.flat().reduce((v, t) => c > t - 0.05 && c < t + 0.2 ? Math.max(v, 1 - Math.abs(c - t - 0.05) / 0.15) : v, 0)
  const bell = c => AT.reduce((v, t) => v + ring(c - t, 4.2, 7) + 0.8 * ring(c - t - 0.3, 4.2, 7), 0)
  const ground = c => c > BYE + 0.15 ? PAPER : slot(c - 0.12) < 0 ? PAPER : LOOK[slot(c - 0.12)][0]

  function pose(c, v) {
    const { tall, vh, vw, now } = v, rest = tall ? { x: 0, y: vh * 0.2, w: 860, r: [0.34, 0.06, 0.05] } : { x: vw * 0.24, y: 90, w: 780, r: [0.34, -0.24, 0.05] }, work = tall ? { x: 0, y: vh * 0.27, w: 780, r: [0.3, 0, 0.03] } : { x: vw * 0.27, y: 70, w: 690, r: [0.3, -0.26, 0.05] }
    const p = blend(sway(rest, now), sway(work, now, 0.7), both(part(c, 0.4, 0.9)) * (1 - both(part(c, BYE, BYE + 0.8)))), b = bell(c), l = loud(c), s = slot(c)
    p.x += b * 20; p.r[2] += b * 0.07; p.w *= 1 + 0.02 * l; p.y -= l * 8; if (s >= 0) { const t = c - AT[s]; p.y += ring(t, 1.8, 5) * 28; p.r[1] += ring(t, 0.9, 2.6) * 0.2 * (s % 2 ? 1 : -1) }
    return { pose: p, lit: {}, ground: ground(c), kick: b * 0.7 + l * 0.35, lamp: c > AT[0] && c < BYE ? mix('#1b3fae', LOOK[Math.max(0, s)][1], 0.4 + 0.6 * l) : null }
  }

  function draw(c, v, P, ty, near) {
    root.style.display = top.style.display = discs.style.display = near ? '' : 'none'; if (!near) return
    root.style.transform = top.style.transform = discs.style.transform = `translateY(${ty.toFixed(1)}px)`
    const { X, Y, tall, vw, vh } = v, tx = tall ? -X + 60 : -X + 84, again = c - BYE - 0.4, big = fit(COPY.remind, tall ? 190 : 160, tall ? vw - 120 : 1240), s = slot(c), at = pad.at('ps'), from = [at[0], at[1] - ty]
    rise(title, again > 0 ? again : 9, tx, -Y + (tall ? 130 : 96), big, 1, again > 0 ? 0 : part(c, 0.35, 0.8)); title.box.style.color = INK
    rise(cap, c - AT[0] - 0.05, tx, -Y + (tall ? 130 : 78), tall ? 60 : 62, 1, part(c, BYE - 0.15, BYE + 0.2)); cap.box.style.color = mix(LOOK[Math.max(0, s)][2], LOOK[Math.max(0, s)][2], 0)
    // 一声一换天：圆从喇叭那里长到盖满
    disc.forEach((n, i) => { const t = c - (i < 4 ? AT[i] : BYE), r = both(part(t, 0, 0.7)) * (vw + vh * 1.6); n.setAttribute('cx', from[0].toFixed(1)); n.setAttribute('cy', from[1].toFixed(1)); n.setAttribute('r', r.toFixed(1)); n.style.display = t > 0 ? '' : 'none' })
    rings.forEach((n, i) => { const t = s < 0 ? -1 : c - AT[s] - i * 0.15, q = part(t, 0, 1.4); n.setAttribute('cx', from[0]); n.setAttribute('cy', from[1]); n.setAttribute('r', (P.w * 0.2 + out(q) * vw * 0.62).toFixed(1)); n.setAttribute('stroke', LOOK[Math.max(0, s)][1]); n.setAttribute('stroke-width', (34 * (1 - q) * (c < BYE ? 1 : 0)).toFixed(1)); n.style.display = q > 0 && q < 1 ? '' : 'none' })
    // 时间、图标、那句话
    LOOK.forEach(([, , ink], i) => {
      const t = c - AT[i], end = i < 3 ? AT[i + 1] : BYE - 0.2, gone = inn(part(c, end - 0.16, end + 0.12)), on = t > 0 && gone < 1, k = spring(t - 0.12, 6, 5.5), z = tall ? 1.15 : 1, cx = tall ? tx + 200 : tx + 170, cy = tall ? -Y + 480 : -112
      const [shape, icon] = arts[i].children; arts[i].style.display = on ? '' : 'none'; arts[i].setAttribute('transform', `translate(${(cx - gone * 900).toFixed(1)} ${cy}) scale(${(k * z).toFixed(3)})`); shape.setAttribute('transform', `rotate(${((1 - k) * 110 + t * 6).toFixed(1)}) scale(${(1 + 0.05 * loud(c)).toFixed(3)})`); icon.setAttribute('transform', `rotate(${((1 - spring(t - 0.2, 6, 5)) * -60 + ring(t - 0.4, 1.8, 3) * 9).toFixed(1)})`)
      const ds = tall ? 236 : 196; rise(times[i], on ? t - 0.2 : 0, (tall ? tx + 425 : tx + 362) - gone * 1100, cy - ds * 0.62, ds, 1); times[i].box.style.color = ink
      const text = COPY.bells[i][1], fs = fit(text, tall ? 118 : 104, tall ? vw - 120 : 830), y0 = tall ? cy + 250 : 120
      said[i].forEach(({ n, x }, m) => { const u = c - VOICE[i][m], w = swim(u, from, [tx + x * fs, y0 + fs / 2], 90, m); n.style.fontSize = fs + 'px'; n.style.color = mix(LOOK[i][1], ink, part(u, 0.2, 0.34)); putGlyph(n, w.x - gone * 1300 * (0.7 + 0.3 * pad.hash(m)), w.y, fs, w.s, w.turn, w.dir, w.stretch, u > 0 && gone < 1) })
    })
    bells.forEach((n, i) => { const side = i % 2 ? 1 : -1, m = i >> 1, t = s < 0 ? -1 : c - AT[s], u = t > 0.42 ? t - 0.42 : t, q = part(u, m * 0.08, 0.42 + m * 0.04), k = t > 0 && t < 1 ? Math.sin(q * Math.PI) : 0, r = P.w * (0.58 + 0.08 * m + 0.04 * q), a = 0.26, y = P.y - ty
      n.setAttribute('d', `M${P.x + side * r * Math.cos(a)} ${y - r * Math.sin(a)}A${r} ${r} 0 0 ${side > 0 ? 1 : 0} ${P.x + side * r * Math.cos(a)} ${y + r * Math.sin(a)}`); n.setAttribute('stroke', s < 0 ? INK : LOOK[s][1]); n.setAttribute('stroke-width', (16 * k).toFixed(1)); n.style.display = k > 0.01 ? '' : 'none' })
  }
  return { pose, draw }
}
