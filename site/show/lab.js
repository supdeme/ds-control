// 实验室：空中绘画、掷骰子。画面是应用里真的那两个场景（lab.mjs 渲染的 lab/*.mp4），用滤色叠在底色上；手柄跟着画面里的动作一起动。
import { COPY } from './score.js'
import { HITS, WON } from './lab/hits.js'
import { ACID, INK, ALERT, lerp, part, out, inn, both, ring, spring, mix, blend, el, put, svg, line, rise, fit, sway } from './kit.js'

const AIR = 0.5, DICE = 3.65, BYE = 7.15, FPS = 30, CLIPS = [['air', AIR, 92], ['dice', DICE, 112]], PEN = AIR + 50 / FPS, SHAKE = DICE + 42 / FPS // 画完一笔、摇完一阵，都是那两段画面里的时刻（lab.mjs）
export const CUES = { AIR, PEN, DICE, SHAKE, FPS, HITS, WON } // 配乐照着这些时刻走（music/music.mjs）
const query = new URLSearchParams(location.search), exact = (query.has('film') || query.has('t')) && !query.has('play') // 导出：一帧都不能差，先全部解码好

/** 一段画面：网页里就是一个 video 跟着钟放，导出时是一叠解好的帧 */
const files = {} // 取过的留着，换语言又搭一次时不再取
function reel(parent, [name, start, count], later) {
  const url = new URL(`./lab/${name}.mp4`, import.meta.url).href, video = document.createElement('video'), long = count / FPS; Object.assign(video, { muted: true, playsInline: true, preload: 'auto' }); video.className = 'reel'
  const get = () => files[name] ??= fetch(url).then(r => r.blob()).catch(error => { delete files[name]; throw error }), loaded = Promise.resolve(later).then(get).then(b => new Promise(r => { video.addEventListener('loadeddata', r, { once: true }); video.src = URL.createObjectURL(b) })) // 整个取回来再放：有的静态服务不支持跳着读
  if (!exact) { loaded.catch(error => console.error(error)); parent.append(video); return { n: video, ready: null, show(t, on) { if (video.readyState < 2) return; if (!on) { if (!video.paused) video.pause(); return } const want = Math.min(t, long - 0.02); if (Math.abs(video.currentTime - want) > 0.15) video.currentTime = want; if (video.paused && t < long - 0.05) video.play().catch(() => {}) } } }
  const n = el('canvas', 'reel', parent), g = n.getContext('2d'), frames = []; n.width = 1200; n.height = 800
  const seek = t => new Promise(r => { video.addEventListener('seeked', r, { once: true }); video.currentTime = t })
  const ready = (async () => { await loaded; for (let i = 0; i < count; i++) { await seek((i + 0.5) / FPS); frames.push(await createImageBitmap(video)) } })()
  return { n, ready, show(t, on) { if (on && frames.length) g.drawImage(frames[Math.max(0, Math.min(count - 1, Math.floor(t * FPS + 1e-3)))], 0, 0) } }
}

export function lab(back, front, pad, under, tide, code, later) {
  const film = el('div', 'sec screen', back), root = el('div', 'sec', back), title = line(root, 'title', COPY.lab), names = COPY.labs.map(t => line(root, 'title', t)), hows = COPY.labHow.map(t => el('div', 'note', root, t)), reels = CLIPS.map(c => reel(film, c, later))
  const buzz = svg(root, Array.from({ length: 6 }, () => `<path fill="none" stroke="${ACID}"/>`).join(''), 'cue').querySelectorAll('path')
  const hit = c => { const i = (c - DICE) * FPS; let v = 0; for (let k = Math.max(0, Math.floor(i) - 11); k <= i; k++) v = Math.max(v, (HITS[k] ?? 0) * (1 - (i - k) / 12)); return Math.min(1, v / 1.4) }

  function pose(c, v) {
    const { tall, vh, vw, now } = v, rest = tall ? { x: 0, y: vh * 0.2, w: 860, r: [0.34, 0, 0.05] } : { x: vw * 0.25, y: 70, w: 780, r: [0.34, -0.26, 0.06] }, work = tall ? { x: 0, y: vh * 0.3, w: 680, r: [0.3, 0, 0] } : { x: vw * 0.29, y: 110, w: 580, r: [0.3, -0.1, 0] }
    const p = blend(sway(rest, now), sway(work, now, 0.3), both(part(c, 0.2, 0.75)) * (1 - both(part(c, BYE, BYE + 0.9)))), lit = {}, push = { L: [0, 0], R: [0, 0] }
    const u = part(c, AIR, PEN) ** 0.9, a = -Math.PI + u * Math.PI * 2, aim = both(part(c, AIR - 0.2, AIR + 0.12)) * (1 - both(part(c, PEN, PEN + 0.35))) // 笔尖在心的哪儿，手柄就朝哪儿
    const hx = Math.sin(a) ** 3, hy = (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 14; p.r[1] -= hx * 0.62 * aim; p.r[0] += (hy * 0.5) * aim; p.r[2] -= hx * 0.16 * aim; p.x += hx * 46 * aim; p.y -= hy * 40 * aim
    lit.R2 = Math.min(part(c, AIR, AIR + 0.06), 1 - part(c, PEN, PEN + 0.08)); const orbit = Math.sin(Math.PI * part(c, PEN, DICE - 0.05)); push.R[0] = orbit; p.r[1] += orbit * 0.22
    const s = both(part(c, DICE - 0.16, DICE)) * (1 - both(part(c, SHAKE, SHAKE + 0.14))), t = c - DICE; p.x += Math.sin(t * 13) * 44 * s; p.y += Math.cos(t * 13) * 24 * s; p.r[2] += Math.sin(t * 6.5) * 0.16 * s // 一秒摇两下，和画面里的盘子同一个节奏
    const h = hit(c); const win = c - DICE - WON / FPS; p.y += ring(win, 2.6, 5) * -40; p.r[1] += ring(win, 1.4, 4) * 0.3
    return { pose: p, lit, push, ground: null, kick: h * 0.3 + ring(win, 4, 7), lamp: c < DICE ? c > AIR ? ACID : null : win > 0 ? (c < BYE && Math.sin(win * 14) > 0 ? '#ffffff' : ALERT) : mix('#401018', '#ff3344', h) }
  }

  function draw(c, v, P, ty, near) {
    root.style.display = film.style.display = near ? '' : 'none'; if (!near) { reels.forEach(r => r.show(0, false)); return }
    root.style.transform = film.style.transform = `translateY(${ty.toFixed(1)}px)`
    const { X, Y, tall, vw } = v, tx = tall ? -X + 60 : -X + 84, y0 = tall ? -Y + 130 : -Y + 92
    const again = c - BYE - 0.35; rise(title, again > 0 ? again : 9, tx, y0, fit(COPY.lab, tall ? 190 : 146, tall ? vw - 120 : 1180), 1, again > 0 ? 0 : part(c, 0.12, 0.42)) // 演完回到开头的样子，再来一遍
    names.forEach((n, i) => { const from = CLIPS[i][1] - 0.12, bye = i ? BYE : DICE - 0.3, size = fit(COPY.labs[i], tall ? 170 : 124, tall ? vw - 120 : 1100); rise(n, c - from, tx, y0, size, 1, part(c, bye, bye + 0.3)); const k = out(part(c, from + 0.25, from + 0.6)) * (1 - inn(part(c, bye, bye + 0.2))); hows[i].style.fontSize = fit(COPY.labHow[i], 46, tall ? vw - 120 : 900, 500) + 'px'; put(hows[i], tx + 6, y0 + size * 1.2 + (1 - k) * 30, 1, 0, k) })
    reels.forEach((r, i) => { const [, start, count] = CLIPS[i], t = c - start, end = i ? BYE + 0.25 : DICE - 0.02, on = c > start - 0.1 && c < end, k = out(part(c, start - 0.1, start + 0.25)), g = inn(part(c, end - 0.22, end)), z = (tall ? i ? 0.98 : 1.06 : i ? 0.8 : 0.84) * (0.9 + 0.1 * k) * (1 + g * 0.12), cx = tall ? i ? -14 : 0 : i ? -X * 0.33 : -X * 0.38, cy = tall ? -90 : i ? 162 : 146; r.show(Math.max(0, t), on); put(r.n, cx - 600 * z, cy - 400 * z, z, 0, on ? k * (1 - g) : 0) })
    // 每一次碰撞，手柄两边荡开的弧
    const h = hit(c), y = P.y - ty; buzz.forEach((n, i) => { const side = i % 2 ? 1 : -1, m = i >> 1, w = Math.max(0, h - m * 0.22), r = P.w * (0.55 + 0.075 * m), a = 0.24; n.setAttribute('d', `M${P.x + side * r * Math.cos(a)} ${y - r * Math.sin(a)}A${r} ${r} 0 0 ${side > 0 ? 1 : 0} ${P.x + side * r * Math.cos(a)} ${y + r * Math.sin(a)}`); n.setAttribute('stroke-width', (20 * w).toFixed(1)); n.style.display = w > 0.02 ? '' : 'none' })
  }
  return { pose, draw, ready: Promise.all(reels.map(r => r.ready)) }
}
