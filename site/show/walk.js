// 离开桌面。她本来伏在桌上，脊柱是红的、弯的；手柄蹦进她手里，桌子用不着了，人往后一靠，脊柱直起来。
// 坐了一阵，手柄自己开口（应用里真的会说的那句），她站起来伸个懒腰，拿着手柄往外走，按住触控板接着说。没有线。
import { worded, COPY, LANG } from './score.js'
import { ACID, INK, AMBER, ALERT, LEAN, clamp, lerp, part, out, inn, both, ring, spring, mix, blend, el, put, putGlyph, poly, svg, line, rise, fit, speech, sway, swim } from './kit.js'
import { person, HER } from './people.js'

const COME = 0.35, JUMP = 1.3, CATCH = 1.68, BELL = 2.75, SAY = 2.95, UP = 4.15, DROP = 5.15, HOLD = 5.55, OFF = 7.0, BYE = 8.1 // 视频在 BYE 之前就接着往下飞了；网页留下来，等手柄回到原位
let SAID, TOLD
worded(() => { SAID = COPY.stroll.flatMap((row, r) => [...row].map((_, i) => 5.75 + r * 0.62 + i * 0.52 / row.length)); TOLD = COPY.stand.flatMap((row, r) => [...row].map((_, i) => SAY + r * 0.34 + i * 0.32 / row.length)) }) // 说得快一点，两行都站稳了她才起来
const SIT = 'sitting/baggy-pants', STAND = 'standing/baggy-pants'
export const CUES = { COME, JUMP, CATCH, BELL, TOLD, UP, DROP, HOLD, SAID, BYE } // 配乐照着这些时刻走（music/music.mjs）

export function walk(back, front, pad) {
  const root = el('div', 'sec', back), top = el('div', 'sec', front)
  const far = svg(root, `<circle id="sun" fill="${AMBER}"/><g id="hills"></g><polygon id="floor" fill="#ddd8c4"/><g id="trees"></g><g id="chair" fill="${INK}"><rect x="-150" y="-300" width="26" height="236" rx="13"/><rect x="-150" y="-128" width="190" height="26" rx="13"/><rect x="-62" y="-110" width="14" height="96"/><path d="M-112 0-55-30 2 0" fill="none" stroke="${INK}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/></g>`), $ = id => far.querySelector('#' + id)
  $('trees').innerHTML = Array.from({ length: 5 }, () => `<g><rect x="-9" y="-190" width="18" height="190" fill="${INK}"/><circle cy="-260" r="120" fill="#0a8f5b"/><path d="M0-380A120 120 0 0 1 0-140Z" fill="#077a4c"/></g>`).join('')
  $('hills').innerHTML = '<polygon fill="#e3deca"/>'.repeat(5)
  const title = line(root, 'title ink', COPY.walk), told = speech(root, COPY.stand)
  const her = person(svg(root, ''), { body: 'jacket-2', legs: [SIT, STAND], look: HER }); her.root.querySelectorAll('[data-id="Objects/Seat/Cube-2"]').forEach(n => n.remove())
  const desk = svg(root, `<g><rect x="0" y="-196" width="330" height="18" fill="#0062f2"/><rect x="286" y="-178" width="18" height="178" fill="#0052cc"/><rect x="26" y="-178" width="18" height="178" fill="#0052cc"/><path d="M52-203H176V-196H52Z" fill="#c5cde4"/><path d="M170-203 204-300H214L180-196H170Z" fill="${INK}"/></g>`).firstChild
  const bone = svg(root, `<path fill="none" stroke="${INK}" stroke-linecap="round"/><path fill="none" stroke-linecap="round"/>`).querySelectorAll('path'), chip = el('div', 'tag cue', root)
  const said = speech(root, COPY.stroll)
  const waves = svg(root, Array.from({ length: 4 }, () => `<circle fill="none" stroke="${INK}"/>`).join(''), 'cue').querySelectorAll('circle'), bells = svg(top, Array.from({ length: 6 }, () => `<path fill="none" stroke="${INK}" stroke-width="16"/>`).join(''), 'cue').querySelectorAll('path')
  const tag = el('div', 'tag cue', top)

  const loudAt = (list, c) => list.reduce((v, s) => c > s - 0.05 && c < s + 0.2 ? Math.max(v, 1 - Math.abs(c - s - 0.05) / 0.15) : v, 0)
  const bell = c => ring(c - BELL, 4.5, 7) + 0.8 * ring(c - BELL - 0.32, 4.5, 7)
  const steps = c => Math.max(0, c - DROP - 0.1) * 1.75 * Math.PI // 走路：一秒走三步半，身子跟着起伏

  /** 她在哪。先伏案，接住手柄往后靠；站起来，伸懒腰，然后镜头一下子推近，往外走 */
  function body(c, { X, Y, tall, now }) {
    const inK = spring(c - COME, 8, 7), rest = spring(c - CATCH - 0.02, 6.5, 6), up = spring(c - UP, 9, 9), reach = spring(c - UP - 0.02, 8, 7) * (1 - both(part(c, DROP - 0.2, DROP + 0.22))), close = both(part(c, DROP - 0.1, DROP + 0.35)), leave = inn(part(c, BYE, BYE + 0.75))
    const ground = tall ? Y - 210 : Y - 70, s0 = tall ? 2.35 : 1.86, s1 = tall ? 2.3 : 1.46, s2 = tall ? 3.7 : 3.3, a = tall ? { x: -130, s: s0 } : { x: -170, s: s0 }, b = tall ? { x: -60, s: s1 } : { x: -60, s: s1 }, w = steps(c)
    const bob = Math.abs(Math.sin(w)) * 26 * close, sit = c < UP, legs = sit ? SIT : STAND, hit = c - UP
    const x = sit ? a.x : lerp(lerp(a.x, b.x, up), tall ? -165 : 105, close), s = sit ? a.s : lerp(lerp(a.s, b.s, up), s2, close)
    const jump = hit > 0 ? Math.sin(Math.PI * part(hit, 0, 0.36)) * 90 : 0, crouch = both(part(c, UP - 0.22, UP)) * (sit ? 1 : 0), type = c < CATCH ? Math.sin(c * 24) * 0.5 : 0
    const y = lerp(ground, (tall ? -Y * 0.28 : -Y + 108) + 426 * s, close) - jump - bob + (1 - inK) * (tall ? 1100 : 800), look = Math.min(part(c, BELL, BELL + 0.2), 1 - part(c, UP - 0.2, UP))
    const stretch = sit ? (1 - 0.06 * crouch) * (1 + 0.1 * (1 - inK)) : 1 + 0.1 * reach + ring(hit, 3.4, 6) * 0.07
    return { x: x + leave * (X * 2.4), y, s, legs, stretch, ground, close, up, reach, sit, rest,
      lean: sit ? 0 : lerp(9 * reach, -3, close), hunch: sit ? lerp(27 + type, -7, rest) + 12 * crouch : 0, nod: sit ? lerp(20, -3, rest) + 13 * look : lerp(-15 * reach, -1 + Math.sin(w * 2) * 1.2, close), // 手柄一出声，低头看它一眼
      raise: sit ? lerp(-14, 4, rest) + 3 * type : lerp(62 * reach, 2 + Math.sin(w * 2 + 1) * 2.4, close), wind: sit ? 0.02 + 0.9 * ring(c - CATCH, 1, 4) : lerp(0.2 + 0.95 * spring(hit, 5, 6) * (1 - 0.35 * part(hit, 0.4, 1)), 0.62 + 0.1 * Math.sin(now * 2.2), close), t: now }
  }
  const grip = v => v.tall ? { w: 430, dx: -30, dy: -20 } : { w: 380, dx: -10, dy: -16 }

  function pose(c, v) {
    const { tall, vh, vw, now } = v, rest = tall ? { x: 0, y: vh * 0.2, w: 860, r: [0.34, 0.06, 0.05] } : { x: vw * 0.24, y: 90, w: 780, r: [0.34, -0.24, 0.05] }
    const work = tall ? { x: 230, y: -vh * 0.12, w: 560, r: [0.3, -0.2, 0.08] } : { x: vw * 0.32, y: -170, w: 440, r: [0.3, -0.3, 0.08] }
    let p = blend(sway(rest, now), sway(work, now, 0.6), both(part(c, 0.3, 0.85))), kick = 0; const lit = {}
    if (c > JUMP - 0.18) {
      const h = body(c, v), g = grip(v), [hx, hy] = her.place(h), s = h.s / (tall ? 3.7 : 3.3), small = lerp(1.2, 1, h.close) // 小的时候画得大一点，看得清
      const held = { x: hx + (g.dx - 6 * h.close) * s, y: hy + g.dy * s - 6 * h.reach, w: g.w * s * small, r: [lerp(0.42, 0.24, h.close) + 0.03 * Math.sin(now * 3), lerp(-0.42, -0.34, h.close), lerp(0.06 - 0.24 * h.reach, -0.05, h.close)] }
      const k = part(c, JUMP, CATCH), wind = both(part(c, JUMP - 0.18, JUMP)) * (1 - k)
      if (k <= 0) { p.y += wind * 46; p.w *= 1 + 0.05 * wind } // 先蹲一下再跳
      else if (k < 1) { const from = { ...p }; p = blend(from, held, k); p.y -= Math.sin(Math.PI * k) * (tall ? 420 : 300); p.r[2] -= (1 - (1 - k) ** 2) * Math.PI * 2 }
      else p = held
      const b = bell(c); p.x += b * 14; p.r[2] += b * 0.12; kick = b * 0.6; if (c < UP) p.w *= 1 + 0.03 * loudAt(TOLD, c) // 说话的时候喇叭在震
      const back0 = both(part(c, BYE, BYE + 0.95)); if (back0 > 0) { p = blend(p, sway(rest, now), back0); p.y -= Math.sin(Math.PI * back0) * 130; p.r[1] += back0 * Math.PI * 2 }
      const touch = Math.min(part(c, HOLD, HOLD + 0.1), 1 - part(c, OFF, OFF + 0.12)); if (touch > 0) { lit.touch = touch; p.w *= 1 + 0.02 * loudAt(SAID, c) }
    }
    return { pose: p, lit, ground: null, kick, lamp: c > HOLD && c < OFF ? mix('#5a6a10', ACID, 0.25 + 0.75 * loudAt(SAID, c)) : c > BELL && c < UP ? mix('#1b3fae', '#4f9bff', 0.5 + 0.5 * Math.sin(c * 20)) : null }
  }

  function draw(c, v, P, ty, near) {
    root.style.display = top.style.display = near ? '' : 'none'; if (!near) return
    root.style.transform = top.style.transform = `translateY(${ty.toFixed(1)}px)`
    const { X, Y, tall, vw } = v, tx = tall ? -X + 60 : -X + 84, big = fit(COPY.walk, tall ? 190 : 150, tall ? vw - 120 : 1420), small = tall ? 60 : 62, again = c - BYE - 0.5, h = body(c, v), py = P.y - ty
    rise(title, again > 0 ? again : 9, tx, -Y + (tall ? 130 : 86), again > 0 ? big : lerp(big, small, both(part(c, 0.35, 0.8))), 1, again > 0 ? 0 : part(c, BYE - 0.3, BYE + 0.2))

    // 外面：她一站起来，太阳跟着升起来；走起来以后，山和树往后退，近的快、远的慢
    const gone = 1 - part(c, BYE + 0.2, BYE + 0.8), walked = Math.max(0, c - DROP) * h.close, sunK = spring(c - UP - 0.04, 6, 6), r = lerp(tall ? 430 : 300, tall ? 560 : 430, h.close) * clamp(sunK, 0, 1.2) * gone, sx = lerp(tall ? -20 : 20, tall ? 160 : 330, h.close) - walked * 14
    const sun = $('sun'); sun.setAttribute('cx', sx); sun.setAttribute('cy', lerp(tall ? -Y * 0.12 : -40, tall ? -Y * 0.05 : -30, h.close)); sun.setAttribute('r', Math.max(0, r).toFixed(1)); sun.style.display = r > 1 ? '' : 'none'
    const horizon = lerp(h.ground - 26, tall ? Y * 0.62 : 62, h.close) + (1 - spring(c - COME, 9, 9)) * 500 + part(c, BYE + 0.2, BYE + 0.9) * 700
    const foot = 1.2 * v.vh - Y // 地面只铺到这一节的下沿，和舞台画的分界是同一条
    $('floor').setAttribute('points', poly([[-X - 20, horizon + LEAN * 60], [X + 20, horizon - LEAN * 60], [X + 20, foot - LEAN * X * 0.6], [-X - 20, foot + LEAN * X * 0.6]])); $('floor').style.display = c > COME ? '' : 'none'
    ;[...$('hills').children].forEach((n, i) => { const wide = 620 + 160 * pad.hash(i + 3), high = 150 + 170 * pad.hash(i + 8), span = 5 * 520, x = ((i * 520 - walked * 150) % span + span) % span - span / 2, y = horizon + 40; n.setAttribute('points', h.close > 0.02 ? poly([[x - wide / 2, y], [x - 60, y - high * out(h.close)], [x + 80, y - high * out(h.close)], [x + wide / 2, y]]) : ''); n.style.display = gone < 1 ? 'none' : '' })
    ;[...$('trees').children].forEach((n, i) => { const span = 5 * 760, x = ((i * 760 + 500 - walked * 620) % span + span) % span - span / 2, k = h.close * (0.95 + 0.4 * pad.hash(i + 30)); n.setAttribute('transform', `translate(${x.toFixed(1)} ${(horizon + 24 + 900 * (1 - out(h.close))).toFixed(1)}) scale(${(k * (tall ? 1.3 : 0.72)).toFixed(3)})`); n.style.display = h.close > 0.02 && gone === 1 ? '' : 'none' })
    // 椅子：她起来那一下被顶飞。桌子：手柄到手，桌子就滑走了
    const q = tall ? 2.35 : 1.86, ax0 = tall ? -130 : -170, drop = (1 - spring(c - COME, 8, 7)) * (tall ? 1100 : 800), kick = Math.max(0, c - UP), chair = $('chair'); chair.style.display = c > COME && kick < 0.9 ? '' : 'none'
    chair.setAttribute('transform', `translate(${(ax0 - 8 * q - kick * 1500).toFixed(1)} ${(h.ground + drop - kick * 700 + kick ** 2 * 2600).toFixed(1)}) rotate(${(-kick * 420).toFixed(1)} ${-60 * q} ${-120 * q}) rotate(${(-5 * h.rest).toFixed(2)}) scale(${q})`)
    const slip = inn(part(c, CATCH - 0.08, CATCH + 0.5)); desk.style.display = c > COME && slip < 1 ? '' : 'none'; desk.setAttribute('transform', `translate(${(ax0 + (tall ? 62 : 62) * q + slip * X * 2).toFixed(1)} ${(h.ground + drop).toFixed(1)}) rotate(${(slip * 8).toFixed(1)}) scale(${q})`)
    her.root.style.display = c > COME && c < BYE + 0.8 ? '' : 'none'; her.place(h)

    // 脊柱：一串珠子。弯着是红的，直起来是亮的
    const see = Math.min(out(part(c, COME + 0.45, COME + 0.85)), 1 - part(c, DROP - 0.35, DROP - 0.1)), good = h.sit ? clamp(h.rest) : 1, arch = h.sit ? lerp(46, 5, clamp(h.rest, 0, 1.1)) : 6 - 14 * h.reach, tone = mix(ALERT, ACID, part(good, 0.35, 0.75))
    const p0 = her.at([h.sit ? 108 : 118, h.sit ? 256 : 226], false), p2 = her.at([128, 96]), nx = p2[1] - p0[1], ny = -(p2[0] - p0[0]), nl = Math.hypot(nx, ny) || 1, m = [(p0[0] + p2[0]) / 2 + nx / nl * arch * h.s, (p0[1] + p2[1]) / 2 + ny / nl * arch * h.s]
    const d = `M${p0.map(v => v.toFixed(1))}Q${m.map(v => v.toFixed(1))} ${p2.map(v => v.toFixed(1))}`, bw = 15 * h.s; bone.forEach((n, i) => { n.style.display = see > 0.01 ? '' : 'none'; n.setAttribute('d', d); n.setAttribute('pathLength', 100); n.setAttribute('stroke-dasharray', `0.1 ${100 / 8 - 0.1}`); n.setAttribute('stroke-width', ((i ? bw * 0.62 : bw) * see * (1 + 0.25 * ring(c - CATCH - 0.12, 3, 6))).toFixed(1)); if (i) n.setAttribute('stroke', tone) })
    const word = COPY.spine[good > 0.5 ? 1 : 0]; if (chip.textContent !== word) chip.textContent = word; chip.style.background = good > 0.5 ? ACID : ALERT; chip.style.color = INK; chip.style.fontSize = (tall ? 54 : 48) + 'px'
    const ck = (good > 0.5 ? spring(c - CATCH - 0.14, 12, 10) : spring(c - COME - 0.6, 12, 10)) * (1 - inn(part(c, DROP - 0.4, DROP - 0.2))), up = h.sit ? 0 : 1; put(chip, Math.max(-X + 48, lerp(ax0 - 158 * q, p0[0] - 95 * h.s - chip.offsetWidth, up)), lerp(h.ground + drop - 300 * q - 92, p0[1] - 60 * h.s, up), 0.4 + 0.6 * ck, 0, ck > 0.02 ? 1 : 0)

    // 手柄说的话：从它的喇叭里出来；她一站起来就散
    const fs = tall ? Math.min(...COPY.stand.map(t => fit(t, 104, vw - 120))) : Math.min(...COPY.stand.map(t => fit(t, 100, X - 60 - 110))), speaker = pad.at('ps'), scatter = part(c, UP + 0.05, UP + 0.4), sx0 = tall ? tx : 110, sy0 = tall ? -Y + 270 : -288
    told.forEach(({ n, r, x }, k) => {
      const t = c - TOLD[k], home = [sx0 + x * fs, sy0 + (r * 1.3 + 0.5) * fs], s = swim(t, [speaker[0], speaker[1] - ty], home, 60 * pad.hash(k), k)
      n.style.fontSize = fs + 'px'; n.style.color = mix('#0062f2', INK, part(t, 0.2, 0.34)); putGlyph(n, s.x + scatter * (pad.hash(k + 5) - 0.5) * 500, s.y - inn(scatter) * 460 * (0.6 + pad.hash(k)), fs, s.s * (1 - 0.3 * scatter), s.turn + scatter * (pad.hash(k + 2) - 0.5) * 3, s.dir, s.stretch, t > 0 && scatter < 1)
    })
    bells.forEach((n, i) => { const side = i % 2 ? 1 : -1, m = i >> 1, at = c < BELL + 0.24 ? BELL : BELL + 0.24, u = part(c - at, m * 0.05, 0.3 + m * 0.05), k = c > BELL && c < BELL + 0.8 ? Math.sin(u * Math.PI) : 0, r = P.w * (0.62 + 0.12 * m + 0.06 * u), a = 0.3
      n.setAttribute('d', `M${P.x + side * r * Math.cos(a)} ${py - r * Math.sin(a)}A${r} ${r} 0 0 ${side > 0 ? 1 : 0} ${P.x + side * r * Math.cos(a)} ${py + r * Math.sin(a)}`); n.setAttribute('stroke-width', (13 * k).toFixed(1)); n.style.display = k > 0.01 ? '' : 'none' })

    // 边走边说
    const fw = tall ? Math.min(...COPY.stroll.map(t => fit(t, 148, vw - 120))) : Math.min(...COPY.stroll.map(t => fit(t, 104, 470))), [ax, ay0] = pad.at('touch'), ay = ay0 - ty, press = Math.min(part(c, HOLD, HOLD + 0.1), 1 - part(c, OFF, OFF + 0.12)), fold = inn(part(c, BYE - 0.05, BYE + 0.35))
    said.forEach(({ n, r, x }, k) => {
      const t = c - SAID[k], home = [tx + x * fw, (tall ? -Y + 330 : 118) + (r * 1.26 + 0.5) * fw], s = swim(t, [ax, ay], home, tall ? 60 : r ? -60 : 110, k)
      n.style.fontSize = fw + 'px'; n.style.color = mix(ACID, INK, part(t, 0.3, 0.42)); putGlyph(n, s.x - fold * 1400, s.y, fw, s.s, s.turn, s.dir, s.stretch, t > 0 && fold < 1)
    })
    waves.forEach((n, i) => { const beat = ((c - HOLD) * 1.1 + i / 4) % 1; n.setAttribute('cx', ax); n.setAttribute('cy', ay); n.setAttribute('r', (P.w * (0.3 + 0.9 * beat)).toFixed(1)); n.setAttribute('stroke-width', (press * Math.sin(Math.min(1, beat * 1.15) * Math.PI) * (6 + 16 * loudAt(SAID, c))).toFixed(1)); n.style.display = press > 0.01 && c > HOLD ? '' : 'none' })
    if (c > HOLD && press > 0.02) { if (tag.textContent !== COPY.hold) tag.textContent = COPY.hold; put(tag, ax - tag.offsetWidth / 2, ay - P.w * 0.26 - 70, 0.4 + 0.6 * press, 0, 1) } else tag.style.visibility = 'hidden'
  }
  return { pose, draw }
}
