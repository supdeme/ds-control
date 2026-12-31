// 光标：手柄就是完整的鼠标。先是左摇杆推着光标自由走，按住 ✕ 拖动一张卡片；再是 Reach：双击 L1，能按的地方都亮出圆点，十字键一跳就到，✕ 打开。
import { worded, COPY } from './score.js'
import { GLYPHS } from './glyph-data.js'
import { curve } from './flight.js'
import { INK, ACID, BLUE, PAPER, VIOLET, ALERT, lerp, part, out, inn, both, ring, spring, blend, clamp, el, put, svg, line, rise, fit, wide, sway, held, nudge, marks, knock } from './kit.js'

const GRAB = 2.5, DROP = 3.55, REACH = 4.28, OPEN = 6.22, BYE = 8.4
const TAPS = [['cross', GRAB, DROP - GRAB], ['L1', 3.95, 0.12], ['L1', 4.18, 0.14], ['left', 4.95, 0.15], ['left', 5.3, 0.15], ['down', 5.65, 0.15], ['cross', 6.12, 0.2]]
let LABEL
worded(() => { const T = COPY.pickTags; LABEL = [[1.2, 2.3, 'L3', T.stick], [GRAB - 0.05, DROP + 0.05, 'cross', T.drag], [3.9, 4.75, 'L1', T.reach], [4.85, 5.95, 'down', T.pad], [6.04, 6.75, 'cross', T.open]] })
const CARDS = [[1, 0, ALERT, 'shield-check'], [1, 1, BLUE, 'sparkles'], [2, 0, '#0a8f5b', 'tag'], [0, 0, VIOLET, 'receipt'], [0, 1, INK, 'moon']] // [第几列, 第几行, 颜色, 图标]，顺序同 COPY.cards
export const CUES = { TAPS, GRAB, DROP, OPEN, BYE } // 配乐照着这些时刻走（music/music.mjs）

export function pick(back, front, pad, under) {
  const root = el('div', 'sec', back), top = el('div', 'sec', front), flood = svg(under, `<rect fill="${INK}"/>`), sheet = flood.firstChild
  const title = line(root, 'title', COPY.pick), caps = COPY.pickCap.map(t => line(root, 'title', t))
  const lanes = COPY.columns.map(t => { const n = el('div', 'lane', root); el('b', '', n, t); return n })
  const cards = CARDS.map(([, , color, icon], i) => { const n = el('div', 'ticket', root); n.style.background = color; n.innerHTML = `<svg viewBox="0 0 24 24">${GLYPHS[icon]}</svg>`; el('span', '', n, COPY.cards[i]); return n })
  const opened = line(root, 'title', COPY.isMouse), point = svg(root, `<circle fill="none" stroke="${ACID}"/><path d="M0 0V74L19 57 32 88 47 82 34 52 60 51Z" fill="${ACID}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`)
  const trail = svg(root, `<line stroke="${BLUE}" stroke-linecap="round"/>`.repeat(16)).querySelectorAll('line'), arrow = svg(root, `<path d="M0 0V74L19 57 32 88 47 82 34 52 60 51Z" fill="${INK}" stroke="#fff" stroke-width="8" stroke-linejoin="round"/>`).firstChild
  const frame = el('div', 'frame ink', root), dots = Array.from({ length: 8 }, () => el('div', 'dot', root)), mark = marks(top, pad, TAPS, LABEL) // 圆点最后放：永远在选框上面

  const plan = ({ X, Y, tall }) => { // 看板摆在哪
    const x0 = tall ? -480 : -X + 84, w = tall ? 304 : 254, gap = 24, y0 = tall ? -Y + 270 : -Y + 200, h = tall ? 660 : 580, th = tall ? 160 : 156, head = 92
    return { x0, w, gap, y0, h, th, tx: tall ? -X + 60 : x0, slot: (col, row) => [x0 + col * (w + gap) + 14, y0 + head + row * (th + 14), w - 28, th], lane: i => [x0 + i * (w + gap), y0, w, h] }
  }
  /** 光标在哪：摇杆推着走的一条平滑曲线 */
  const pointer = (c, g) => { const a = g.slot(1, 0), b = g.slot(2, 1), hold = [a[0] + a[2] * 0.6, a[1] + a[3] * 0.55], drop = [b[0] + b[2] * 0.6, b[1] + b[3] * 0.55], t = [[1.1, g.x0 + 60, g.y0 + g.h + 40], [1.5, g.x0 + g.w * 0.9, g.y0 + g.h * 0.62], [1.85, g.x0 + g.w * 2.3, g.y0 + g.h * 0.8], [2.15, g.x0 + g.w * 2.4, g.y0 + g.h * 0.36], [2.45, ...hold], [2.7, ...hold], [3.1, (hold[0] + drop[0]) / 2, hold[1] - 90], [3.5, ...drop], [9, ...drop]]; return [curve(t.map(p => [p[0], p[1]]), c), curve(t.map(p => [p[0], p[2]]), c)] }
  const last = ({ tall, vh, vw }) => tall ? { x: 0, y: vh * 0.2, w: 860, r: [0.34, 0, 0.05] } : { x: vw * 0.25, y: 70, w: 780, r: [0.34, -0.26, 0.06] }

  function pose(c, v) {
    const { tall, vh, vw, now } = v, work = tall ? { x: 0, y: vh * 0.27, w: 780, r: [0.4, 0, 0.02] } : { x: vw * 0.29, y: 150, w: 640, r: [0.46, -0.12, 0.03] }, g = plan(v)
    const p = blend(sway(last(v), now), sway(work, now, 0.5), both(part(c, 0.5, 1.1)) * (1 - both(part(c, BYE, BYE + 0.95)))), lit = held(TAPS, c); nudge(p, TAPS.slice(1), c)
    const [x0, y0] = pointer(c - 0.03, g), [x1, y1] = pointer(c + 0.03, g), on = part(c, 1.05, 1.15) * (1 - part(c, 3.55, 3.7)), far = Math.hypot(x1 - x0, y1 - y0) || 1, amount = Math.min(1, far / 70) * on
    if (amount > 0.05) lit.L3 = 0.85 * amount; p.r[1] += (x1 - x0) / far * amount * 0.1; p.r[0] += (y1 - y0) / far * amount * 0.08
    return { pose: p, lit, push: { L: [(x1 - x0) / far * amount, (y1 - y0) / far * amount] }, ground: c > OPEN + 0.12 && c < BYE + 0.3 ? INK : null, kick: ring(c - DROP, 5, 8) * 0.6 + ring(c - 6.15, 5, 7) + ring(c - 4.2, 5, 8) * 0.5 + ring(c - OPEN - 1.02, 4, 8) * 0.5 }
  }

  function draw(c, v, P, ty, near) {
    root.style.display = top.style.display = near ? '' : 'none'; flood.style.display = near && c > OPEN ? '' : 'none'; if (!near) return
    root.style.transform = top.style.transform = `translateY(${ty.toFixed(1)}px)`; flood.style.transform = root.style.transform
    const { X, Y, vw, vh, tall } = v, g = plan(v), again = c - BYE - 0.5, big = fit(COPY.pick, tall ? 190 : 150, tall ? vw - 120 : 1330), small = tall ? 60 : 62, ink = again > 0 || c < OPEN
    rise(title, again > 0 ? again : 9, g.tx, -Y + (tall ? 130 : 96), big, 1, again > 0 ? 0 : part(c, 0.4, 0.85)); title.box.style.color = INK
    caps.forEach((l, i) => { const a = i ? 3.95 : 0.95, b = i ? OPEN - 0.05 : 3.8; rise(l, c - a, g.tx, -Y + (tall ? 130 : 88), small, 1, part(c, b, b + 0.35)); l.box.style.color = INK })

    // 看板：三列弹上来，卡片一张张落进去
    const o = both(part(c, OPEN, OPEN + 0.42)), away = inn(part(c, BYE - 0.05, BYE + 0.35))
    lanes.forEach((n, i) => { const [x, y, w, h] = g.lane(i), k = spring(c - 0.8 - i * 0.07, 7, 7); n.style.width = w + 'px'; n.style.height = h + 'px'; const f = Math.max(0, c - OPEN - 0.06 - (2 - i) * 0.05); put(n, x, y + (1 - k) * 700 + f * f * 4200, 1, (1 - k) * (i - 1) * 5 + f * (i - 1.4) * 60, k > 0 && f < 0.7 ? 1 : 0) })
    const dragging = both(part(c, GRAB, GRAB + 0.12)) * (1 - part(c, DROP - 0.06, DROP)), at = pointer(c, g), [bx, by] = pointer(c - 0.05, g), grip = g.slot(1, 0)
    cards.forEach((n, i) => {
      const [col, row] = CARDS[i]; let [x, y, w, h] = g.slot(col, row), turn = 0, big = 1; const k = spring(c - 0.95 - i * 0.06, 7, 7.5)
      if (i === 0) { const s = g.slot(2, 1), e = c > DROP - 0.05 ? 1 : 0; if (c > GRAB) { x = at[0] - w * 0.6; y = at[1] - h * 0.55; turn = clamp((at[0] - bx) * 0.28, -14, 14); big = 1 + 0.06 * dragging } if (e) { const q = spring(c - DROP + 0.05, 10, 9); x = lerp(x, s[0], q); y = lerp(y, s[1], q); turn *= 1 - q } }
      if (i === 1) y = lerp(y, g.slot(1, 0)[1], spring(c - GRAB - 0.25, 8, 8)) // 被拿走的空位，下面那张补上
      if (i === 2) y += ring(c - DROP, 5, 8) * 8
      const hot = i === 4 ? (held(TAPS, c).cross ?? 0) * (c > 6 ? 0.05 : 0) : 0
      n.style.width = w + 'px'; n.style.height = h + 'px'; n.style.fontSize = (tall ? 38 : 34) + 'px'; n.style.zIndex = i === 0 && c > GRAB && c < DROP + 0.2 ? 2 : ''
      n.style.boxShadow = i === 0 && dragging ? `${14 * dragging}px ${18 * dragging}px 0 rgba(11,16,38,.22)` : ''
      const f = Math.max(0, c - OPEN - 0.04 * i) // 打开以后，桌面上的东西一起往下掉
      put(n, x + (1 - k) * 60 + f * (i % 2 ? 160 : -120), y - (1 - k) * 560 - f * 500 + f * f * 4600, big * (1 - hot), turn + (1 - k) * 16 + f * (i % 2 ? 190 : -150), k > 0 && f < 0.75 ? 1 : 0)
    })
    // ✕：深色主题那张卡片长满整屏，连底色一起换掉，大字回到这一节要说的那句话
    const card = g.slot(0, 1), full = [-X - 9, -Y - 9, vw + 18, vh * 3], r = card.map((q, i) => lerp(q, full[i], o)), shut = c > BYE ? both(part(c, BYE, BYE + 0.5)) : 0
    sheet.setAttribute('x', r[0]); sheet.setAttribute('y', r[1] + shut * vh * 3.1); sheet.setAttribute('width', r[2]); sheet.setAttribute('height', r[3])
    rise(opened, c - OPEN - 0.26, g.tx, -Y + (tall ? 200 : 150), fit(COPY.isMouse, tall ? 210 : 200, tall ? vw - 120 : 880), 1, part(c, BYE - 0.2, BYE + 0.2)); opened.box.style.color = '#ffffff'
    const word = fit(COPY.isMouse, tall ? 210 : 200, tall ? vw - 120 : 880), press = OPEN + 1.02, pk = spring(c - OPEN - 0.6, 7, 6.5) * (1 - away), ps = (tall ? 2.5 : 2.3) * pk * (1 - 0.16 * Math.sin(Math.PI * part(c, press - 0.08, press + 0.16))), px = g.tx + wide(COPY.isMouse) * word * 0.8 + (1 - pk) * 500, py = -Y + (tall ? 200 : 150) + word * 1.02 + (1 - pk) * 420, pr = part(c, press, press + 0.5) // 一个大光标过来点它一下
    point.style.display = c > OPEN + 0.6 && pk > 0.01 ? '' : 'none'; point.children[1].setAttribute('transform', `translate(${px.toFixed(1)} ${py.toFixed(1)}) scale(${ps.toFixed(3)})`); point.children[0].setAttribute('cx', px); point.children[0].setAttribute('cy', py); point.children[0].setAttribute('r', (20 + 170 * out(pr)).toFixed(1)); point.children[0].setAttribute('stroke-width', pr > 0 && pr < 1 ? (26 * (1 - pr)).toFixed(1) : 0)

    // 光标和它身后那道轨迹
    const ck = spring(c - 1.08, 10, 9) * (1 - inn(part(c, REACH - 0.1, REACH + 0.1))), tip = `translate(${at[0].toFixed(1)} ${at[1].toFixed(1)}) scale(${(ck * (1 - 0.12 * dragging)).toFixed(3)})`; arrow.setAttribute('transform', tip); arrow.parentNode.style.display = ck > 0.02 && c < REACH + 0.1 ? '' : 'none'; arrow.parentNode.style.zIndex = 3
    trail.forEach((n, i) => { const t = c - i * 0.022, [ax, ay] = pointer(t, g), [cx, cy] = pointer(t - 0.022, g), far = Math.hypot(ax - cx, ay - cy); n.setAttribute('x1', ax); n.setAttribute('y1', ay); n.setAttribute('x2', cx); n.setAttribute('y2', cy); n.setAttribute('stroke-width', (18 * (1 - i / 16)).toFixed(1)); n.style.display = far > 1 && t > 1.13 && c < DROP + 0.4 && c > 1.1 ? '' : 'none' })

    // Reach：圆点从光标那里往外一个个冒；选框一跳一跳
    const spots = [g.slot(2, 1), g.slot(1, 0), g.slot(0, 0), g.slot(0, 1), g.slot(2, 0), ...[0, 1, 2].map(i => { const [x, y] = g.lane(i); return [x + 4, y + 4, 0, 0] })], end = OPEN - 0.04, size = tall ? 40 : 38
    dots.forEach((n, i) => { const [x, y] = spots[i], far = Math.hypot(x - at[0], y - at[1]) / 2400, s = spring(c - REACH - far, 9, 11) * (1 - inn(part(c, end, end + 0.14))); n.style.width = n.style.height = size + 'px'; put(n, x - size * s / 2, y - size * s / 2, s, 0, s > 0.01 && c < OPEN + 0.2 ? 1 : 0) })
    let sel = spots[0]; for (const [t, i] of [[4.97, 1], [5.32, 2], [5.67, 3]]) sel = sel.map((q, k) => lerp(q, spots[i][k], spring(c - t, k % 2 ? 13 : 15, 9)))
    const fk = spring(c - REACH - 0.06, 9, 8), fg = 13 + (1 - fk) * 24 - (c > 6 ? (held(TAPS, c).cross ?? 0) * 10 : 0); frame.style.width = sel[2] + fg * 2 + 'px'; frame.style.height = sel[3] + fg * 2 + 'px'; put(frame, sel[0] - fg, sel[1] - fg, 1, 0, c > REACH + 0.06 && c < OPEN + 0.04 ? 1 : 0)
    mark(c, ty, ink ? BLUE : '#ffffff', X)
  }
  return { pose, draw }
}
