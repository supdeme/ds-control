// Free Dive：带手柄门禁的 Computer Use。Agent 拿着自己的光标在电脑上一步步干活：点开应用、拖动文件、按按钮。
// 每动一下之前先停住，框住它要动的那一样，手柄“噔噔噔”敲三下等你点头：✕ 授权，它才真的点下去；○ 拒绝，它就动不了。
// 每授权一步，就往下潜一层。
import { worded, COPY } from './score.js'
import { GLYPHS } from './glyph-data.js'
import { ACID, INK, BLUE, VIOLET, AMBER, ALERT, KEY, lerp, part, out, inn, both, ring, spring, mix, blend, clamp, el, put, poly, svg, line, rise, fit, wide, sway, held, nudge } from './kit.js'

let T
worded(() => { T = COPY.task })
const MOVE = [2.0, 4.0, 6.55, 8.35], ASK = [2.5, 4.5, 7.0, 8.8], YES = [3.3, 5.28, 7.72, 9.62], OPENED = 3.44, DRAG = [5.44, 6.2], PRESS = 7.86, SENT = 7.96, BYE = 11.1
const TRIPLE = [0, 0.19, 0.38], KNOCKS = ASK.flatMap(a => TRIPLE.map(t => a + t)) // 噔 噔 噔：应用里要确认时手上就是这三下
const DONE = [OPENED + 0.3, DRAG[1] + 0.35, SENT + 0.1, 99], TAPS = YES.map((t, i) => [i === 3 ? 'circle' : 'cross', t, 0.2]), CLICKS = [OPENED - 0.06, DRAG[0] - 0.02, PRESS]
const DEEP = [BLUE, '#0050cc', '#003c9e', '#07286b', INK], WIDE = 880 // 电脑屏幕按 880 宽来排，竖屏整块放大
export const CUES = { KNOCKS, ASK, YES, CLICKS, DRAG, SENT, BYE } // 配乐照着这些时刻走（music/music.mjs）

export function dive(back, front, pad, under) {
  const root = el('div', 'sec', back), top = el('div', 'sec', front), sea = svg(under, DEEP.slice(1).map(c => `<polygon fill="${c}"/>`).join('')), layers = sea.querySelectorAll('polygon')
  const title = line(root, 'title', COPY.dive), subs = COPY.diveSub.map(t => el('div', 'note white', root, t)), cap = line(root, 'title', COPY.diveCap), bangs = TRIPLE.map(() => el('div', 'bang', root, COPY.knock))
  // 那台电脑：桌面上三个图标，一个窗口
  const desk = el('div', 'desk', root); el('header', '', desk).innerHTML = '<i></i><i></i><i></i><b>15:30</b>'
  const icons = [['receipt', T.app, 'claim'], ['file-text', T.file, 'paper'], ['trash-2', T.trash, 'bin']].map(([g, name, cls]) => { const n = el('div', 'icon ' + cls, desk); n.innerHTML = `<svg viewBox="0 0 24 24">${GLYPHS[g]}</svg>`; el('b', '', n, name); return n })
  const win = el('div', 'win', desk), head = el('header', '', win); head.innerHTML = '<i></i><i></i><i></i>'; el('b', '', head, T.app)
  const rows = T.fields.map((t, i) => { const n = el('div', 'field', win), box = (el('span', '', n, t), el('p', i === 2 ? 'bay' : '', n)); if (i === 2) { el('em', '', box, T.drop); const f = el('b', '', box); f.innerHTML = `<svg viewBox="0 0 24 24">${GLYPHS['file-text']}</svg>${T.file}` } return { n, box } }), send = el('div', 'send', win, T.submit), stamp = el('div', 'stamp', win, T.sent)
  const frame = el('div', 'frame ink', desk), path = svg(desk, `<path fill="none" stroke="${BLUE}" stroke-width="7" stroke-linecap="round" stroke-dasharray="2 18"/>`).firstChild, ghost = el('div', 'icon paper', desk); ghost.innerHTML = icons[1].innerHTML
  const block = el('div', 'stamp no', desk, COPY.kept), ripples = svg(desk, CLICKS.map(() => `<circle fill="none" stroke="${VIOLET}"/>`).join('')).querySelectorAll('circle')
  const arrow = el('div', 'agent', desk); arrow.innerHTML = `<svg viewBox="-8 -8 80 108"><path d="M0 0V74L19 57 32 88 47 82 34 52 60 51Z" fill="${VIOLET}" stroke="#fff" stroke-width="8" stroke-linejoin="round"/></svg><b>Agent</b>`
  // 它这一步想干什么，和你的两个键
  const asks = T.steps.map(t => { const n = el('div', 'gate', root), m = el('i', '', n), word = el('b', '', n, t), keys = ['cross', 'circle'].map((k, i) => { const q = el('div', 'key', n); q.innerHTML = KEY[k]; el('span', '', q, COPY.gate[i]); return q }); return { n, m, word, keys } })
  const pulses = svg(top, TAPS.map(() => `<circle fill="none" stroke="${ACID}"/>`).join(''), 'cue').querySelectorAll('circle')

  const down = c => YES.slice(0, 3).reduce((v, t) => v + spring(c - t, 4.2, 4.2), 0) * (1 - both(part(c, BYE, BYE + 0.8))) // 潜了几层
  const beat = c => KNOCKS.reduce((v, t) => v + ring(c - t, 3, 11), 0) // 敲一下，手柄往下顿一下就稳住
  const last = ({ tall, vh, vw }) => tall ? { x: 0, y: vh * 0.24, w: 860, r: [0.34, 0.1, -0.05] } : { x: vw * 0.24, y: 120, w: 780, r: [0.36, -0.22, -0.07] }
  const ground = c => DEEP[Math.min(4, Math.round(down(c) + 0.2))], asking = c => ASK.some((t, i) => c > t && c < YES[i])
  const lay = ({ X, Y, tall }) => { const k = tall ? 960 / WIDE : 1, high = tall ? 610 : 500; return { x: tall ? -480 : -X + 84, y: tall ? -Y + 250 : -Y + 166, k, high, spots: [0.24, 0.53, 0.82].map(q => [778, high * q + 8]), win: [26, 62, 630, high - 88], row: tall ? 92 : 78 } }

  function pose(c, v) {
    const { tall, vh, vw, now } = v, work = tall ? { x: 0, y: vh * 0.33, w: 740, r: [0.36, 0, 0.02] } : { x: vw * 0.31, y: 130, w: 600, r: [0.38, -0.16, 0.03] }, p = blend(sway(last(v), now), sway(work, now, 0.5), both(part(c, 1.3, 1.9)) * (1 - both(part(c, BYE, BYE + 0.95)))), lit = held(TAPS, c), b = beat(c)
    nudge(p, TAPS, c); p.y += b * 30; p.r[0] += b * 0.07
    for (const t of YES.slice(0, 3)) { const s = c - t - 0.1; p.r[0] += ring(s, 1.3, 3.2) * 0.2; p.y += ring(s, 1.3, 3.2) * 26 } // 每授权一步，往下扎一下
    p.r[1] += ring(c - YES[3] - 0.05, 2.2, 3.6) * 0.36 // 摇头：不行
    return { pose: p, lit, ground: ground(c), kick: b * 0.55, lamp: c > 1.9 && c < BYE ? (c > YES[3] ? ALERT : asking(c) ? mix('#7a4a00', '#ffb000', 0.6 + 0.4 * Math.abs(b)) : '#ffb000') : null } // 要确认的那一档，灯条是琥珀色
  }

  function draw(c, v, P, ty, near) {
    root.style.display = top.style.display = near ? '' : 'none'; sea.style.display = near ? '' : 'none'; if (!near) return
    root.style.transform = top.style.transform = sea.style.transform = `translateY(${ty.toFixed(1)}px)`
    const { X, Y, vw, vh, tall, now } = v, tx = tall ? -X + 60 : -X + 84, again = c - BYE - 0.5, deep = down(c), gone = inn(part(c, BYE - 0.1, BYE + 0.4)), L = lay(v), jolt = beat(c)
    layers.forEach((n, i) => { const y = Y + vh * (0.16 + i * 0.62) - deep * vh * 0.62, pts = Array.from({ length: 25 }, (_, k) => { const x = lerp(-X - 9, X + 9, k / 24); return [x, y + Math.sin(x / 210 + now * 1.2 + i * 2) * 16 + Math.sin(x / 97 - now * 0.9 + i) * 8] }); n.setAttribute('points', poly([...pts, [X + 9, y + vh * 5], [-X - 9, y + vh * 5]])) })

    const big = fit(COPY.dive, 260, tall ? vw - 130 : 1000), back0 = part(c, 1.25, 1.7), t1 = again > 0 ? again : 9
    rise(title, t1, tx - 6, -Y + (tall ? 130 : 100), big, 1, again > 0 ? 0 : back0)
    subs.forEach((n, i) => { const k = again > 0 ? out(part(again, 0.2 + i * 0.1, 0.6 + i * 0.1)) : 1 - out(part(c, 1.15 + i * 0.06, 1.45 + i * 0.06)); n.style.fontSize = fit(COPY.diveSub[i], tall ? 48 : 42, tall ? vw - 120 : 700, 500) + 'px'; put(n, tx + 6 - (again > 0 ? 0 : (1 - k) * 60), -Y + (tall ? 130 : 100) + big * 1.24 + i * 62, 1, 0, k) })
    rise(cap, c - 1.55, tx, -Y + (tall ? 130 : 78), tall ? 60 : 62, 1, part(c, BYE - 0.2, BYE + 0.2))

    // 屏幕和图标
    const dk = spring(c - 1.55, 6.5, 6), [wx, wy, ww, wh] = L.win; desk.style.width = WIDE + 'px'; desk.style.height = L.high + 'px'; put(desk, L.x - gone * 1500, L.y + (1 - dk) * 700, L.k * (0.7 + 0.3 * dk), (1 - dk) * -6, dk > 0 && gone < 1 ? 1 : 0)
    const no = c - YES[3] - 0.06, shake = no > 0 ? ring(no, 3.4, 5) * 14 : 0, tap = CLICKS.map(t => Math.sin(Math.PI * part(c, t - 0.06, t + 0.14)))
    icons.forEach((n, i) => { const s = spring(c - 1.85 - i * 0.09, 9, 8), [x, y] = L.spots[i]; put(n, x - 60 + (i === 1 ? shake : 0), y - 60 + (1 - s) * 60, s * (1 - (i ? 0 : 0.1 * tap[0])), 0, s > 0.02 ? 1 : 0) })
    // 窗口：从图标里弹出来
    const wk = spring(c - OPENED, 7.5, 6.5), press = tap[2]; win.style.width = ww + 'px'; win.style.height = wh + 'px'; win.style.fontSize = '29px'
    put(win, lerp(L.spots[0][0], wx, wk), lerp(L.spots[0][1], wy, wk), 0.05 + 0.95 * wk, (1 - wk) * 8, wk > 0.01 ? 1 : 0)
    const landed = c - DRAG[1], full = spring(landed, 11, 9)
    rows.forEach(({ n, box }, i) => { const h = L.row - 16; n.style.width = ww - 52 + 'px'; n.style.height = (i === 2 ? h + 22 : h) + 'px'; put(n, 26, 48 + 20 + i * L.row); box.style.left = '112px'; box.style.width = ww - 52 - 112 + 'px'
      if (i < 2) { const s = T.values[i], t = s.slice(0, Math.ceil(s.length * part(landed, 0.12 + i * 0.16, 0.42 + i * 0.16))); if (box.textContent !== t) box.textContent = t } // 发票放进去，前两格就填好了
      else { box.classList.toggle('on', c > DRAG[0] + 0.2); box.firstChild.style.opacity = landed > 0 ? 0 : 1; box.lastChild.style.transform = `translate(0,-50%) scale(${full.toFixed(3)})`; box.lastChild.style.visibility = landed > 0 ? '' : 'hidden' } })
    send.style.background = c > PRESS + 0.05 ? '#0a8f5b' : BLUE; send.style.right = '26px'; send.style.bottom = '20px'; send.style.transform = `scale(${(1 - 0.12 * press + ring(c - PRESS - 0.1, 3.4, 8) * 0.07).toFixed(3)})`
    const st = c - SENT, sk = st < 0 ? 0 : 1 + 1.4 * (1 - out(part(st, 0, 0.14))) + ring(st - 0.12, 4, 8) * 0.05; stamp.style.fontSize = '76px'; put(stamp, ww * 0.26, wh * 0.36, sk, -7, st > 0 ? 1 : 0)

    // Agent 的光标：走过去，停住，等你点头，再动手
    const sendAt = [wx + ww - 26 - send.offsetWidth / 2, wy + wh - 20 - send.offsetHeight / 2], bay = [wx + 26 + 112 + (ww - 190) / 2, wy + 68 + 2 * L.row + (L.row + 6) / 2], stops = [[420, L.high + 90], L.spots[0], L.spots[1], sendAt, L.spots[1], [430, L.high * 0.5]]
    const go = (from, to, k, bend) => { const e = both(k) * 0.7 + k * 0.3; return [lerp(from[0], to[0], e) + Math.sin(Math.PI * e) * bend, lerp(from[1], to[1], e) - Math.sin(Math.PI * e) * Math.abs(bend) * 0.6] }
    const track = t => { let at = go(stops[0], stops[1], part(t, MOVE[0], MOVE[0] + 0.46), -60); if (t > MOVE[1]) at = go(stops[1], stops[2], part(t, MOVE[1], MOVE[1] + 0.42), 40); if (t > DRAG[0]) at = go(stops[2], bay, part(t, DRAG[0], DRAG[1]), -50); if (t > MOVE[2]) at = go(bay, stops[3], part(t, MOVE[2], MOVE[2] + 0.4), 50); if (t > MOVE[3]) at = go(stops[3], stops[4], part(t, MOVE[3], MOVE[3] + 0.4), 40); if (t > YES[3] + 0.06) at = go(stops[4], stops[5], out(part(t, YES[3] + 0.06, YES[3] + 0.5)), 0); return at }
    const [ax, ay] = track(c), pushed = Math.max(...tap), hold = c > DRAG[0] - 0.02 && landed < 0
    put(arrow, ax - 6, ay - 6, (1 - 0.14 * pushed) * spring(c - MOVE[0], 9, 9), no > 0 ? ring(no, 2.4, 4) * 30 : 0, c > MOVE[0] ? 1 : 0)
    ripples.forEach((n, i) => { const q = part(c, CLICKS[i], CLICKS[i] + 0.45), [x, y] = track(CLICKS[i]); n.style.display = q > 0 && q < 1 ? '' : 'none'; n.setAttribute('cx', x); n.setAttribute('cy', y); n.setAttribute('r', (16 + 84 * out(q)).toFixed(1)); n.setAttribute('stroke-width', (16 * (1 - q)).toFixed(1)) })
    // 拖着的那份发票，身后一串虚线
    put(ghost, ax - 60, ay - 60, 1.06, clamp((ax - track(c - 0.05)[0]) * 0.3, -13, 13), hold ? 1 : 0); icons[1].style.opacity = hold ? 0.35 : icons[1].style.opacity
    path.parentNode.style.display = c > DRAG[0] && landed < 0.35 ? '' : 'none'; path.setAttribute('stroke-opacity', (1 - part(landed, 0, 0.35)).toFixed(2)); path.setAttribute('d', 'M' + Array.from({ length: 21 }, (_, i) => track(DRAG[0] + (Math.min(c, DRAG[1] - 0.01) - DRAG[0]) * i / 20).map(q => q.toFixed(1)).join(' ')).join('L'))
    // 框住它要动的那一样
    const at = ASK.findLastIndex(t => c > t), boxes = [[L.spots[0][0] - 74, L.spots[0][1] - 70, 148, 142], [L.spots[1][0] - 74, L.spots[1][1] - 70, 148, 142], [sendAt[0] - send.offsetWidth / 2 - 16, sendAt[1] - send.offsetHeight / 2 - 16, send.offsetWidth + 32, send.offsetHeight + 32], [L.spots[1][0] - 74, L.spots[1][1] - 70, 148, 142]]
    if (at >= 0 && c < YES[at] + [0.2, 0.16, 0.3, 0.7][at]) { const ok = c > YES[at], s = 1 + 0.5 * (1 - spring(c - ASK[at], 10, 8)) + jolt * 0.05, b = boxes[at]; frame.style.borderColor = ok ? (at === 3 ? ALERT : ACID) : AMBER; frame.style.width = b[2] * s + 'px'; frame.style.height = b[3] * s + 'px'; put(frame, b[0] - b[2] * (s - 1) / 2 + (at === 3 ? shake : 0), b[1] - b[3] * (s - 1) / 2) } else frame.style.visibility = 'hidden'
    const bk = no < 0.06 ? 0 : 1 + 1.4 * (1 - out(part(no, 0.06, 0.2))) + ring(no - 0.18, 4, 8) * 0.05; block.style.fontSize = '62px'; put(block, L.spots[1][0] - 176, L.spots[1][1] - 46, bk, -6, no > 0.06 ? 1 : 0)

    // 它想干什么：一条，一次只问一件事
    const gw = WIDE * L.k, gh = tall ? 122 : 100, gy = L.y + L.high * L.k + (tall ? 26 : 24), fs = tall ? 46 : 40
    asks.forEach(({ n, m, word, keys }, i) => {
      const t = c - ASK[i] + 0.04, s = spring(t, 9, 7.5), leave = i < 3 ? inn(part(c, ASK[i + 1] - 0.55, ASK[i + 1] - 0.2)) : gone, ok = c > YES[i], done = c > DONE[i], mark = !ok ? '?' : i === 3 ? '✕' : done ? '✓' : '▶'
      n.style.width = gw + 'px'; n.style.height = gh + 'px'; n.style.fontSize = fs + 'px'; n.style.setProperty('--in', fs * 1.9 + 'px'); word.style.fontSize = fit(T.steps[i], fs, gw - fs * 11.2) + 'px'; put(n, L.x - leave * 1500, gy + (1 - s) * 260 - (c < YES[i] ? jolt * 9 : 0), 1, (1 - s) * 4, t > 0 && leave < 1 ? 1 : 0)
      if (m.textContent !== mark) m.textContent = mark; m.style.color = !ok ? '#ff9a00' : i === 3 ? ALERT : done ? '#0a8f5b' : BLUE; m.style.transform = `translateY(-50%) scale(${(1 + (ok ? ring(c - (done ? DONE[i] : YES[i]), 4, 8) * 0.35 : Math.abs(jolt) * 0.3)).toFixed(3)})`
      keys.forEach((q, k) => { const mineKey = k === (i === 3 ? 1 : 0), on = ok && mineKey; q.style.setProperty('--bg', on ? ACID : '#e4e9f6'); q.style.setProperty('--fg', on ? INK : '#5b6480'); q.style.setProperty('--face', on ? INK : '#8b93ad'); q.style.setProperty('--mark', on ? ACID : '#ffffff'); q.style.opacity = ok && !mineKey ? 0.45 : 1; q.style.transform = `scale(${(1 - (mineKey ? 0.1 * Math.sin(Math.PI * part(c, YES[i] - 0.03, YES[i] + 0.2)) : 0)).toFixed(3)})` })
    })
    // 噔 噔 噔
    const bs = fit(COPY.knock, tall ? 176 : 150, tall ? 290 : 190), step = wide(COPY.knock) * bs * 1.06, cx = tall ? 0 : P.x, by = tall ? gy + gh + 24 : -Y + 176
    bangs.forEach((n, i) => { const t = at < 0 ? -1 : c - ASK[at] - TRIPLE[i], s = spring(t, 12, 12), leave = at < 0 ? 1 : inn(part(c, YES[at] - 0.02 + i * 0.04, YES[at] + 0.26 + i * 0.04)); n.style.fontSize = bs + 'px'; put(n, cx + (i - 1.5) * step + step * 0.03, by + (i % 2 ? -16 : 0) + leave * (at === 3 ? 90 : 70), 1.5 - 0.5 * s, (1 - s) * 14 + (i - 1) * 5, t > 0 && leave < 1 && c < BYE ? 1 - leave : 0) })
    pulses.forEach((n, i) => { const [k, t] = TAPS[i], q = part(c, t + 0.02, t + 0.46); n.style.display = q > 0 && q < 1 ? '' : 'none'; if (q > 0 && q < 1) { const [px, py] = pad.at(k); n.setAttribute('cx', px); n.setAttribute('cy', py - ty); n.setAttribute('r', (24 + 130 * out(q)).toFixed(1)); n.setAttribute('stroke-width', (22 * (1 - q)).toFixed(1)); n.setAttribute('stroke', i === 3 ? ALERT : ACID) } })
  }
  return { pose, draw }
}
