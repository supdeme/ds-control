// 随手记（Snap Memo）：双击 R1 开始录，说完再双击，整理成一张表，✕ 保存，这一条就成了仓库里的一个 issue。
import { worded, COPY, speak, LANG } from './score.js'
import { GLYPHS } from './glyph-data.js'
import { ACID, INK, PINK, lerp, part, out, inn, both, ring, spring, mix, blend, el, put, putGlyph, svg, line, rise, fit, speech, swim, sway, held, nudge, marks } from './kit.js'

const REC = 1.3, STOP = 3.3, FORM = 3.42, SAVE = 4.2, FLY = 4.42, LAND = 4.95, BYE = 7.4
const TAPS = [['R1', 0.98, 0.1], ['R1', 1.18, 0.12], ['R1', 3.0, 0.1], ['R1', 3.2, 0.12], ['cross', SAVE - 0.06, 0.18]]
let LABEL, SAID
worded(() => {
  const TAG = COPY.memoTags; LABEL = [[0.9, 1.6, 'R1', TAG.start], [2.92, 3.55, 'R1', TAG.stop], [SAVE - 0.12, SAVE + 0.4, 'cross', TAG.save]]
  SAID = COPY.idea.flatMap((row, r) => speak([[row, r * 0.78]], REC + 0.12, 0.66 / row.length))
})
export const CUES = { TAPS, SAID, REC, STOP, FORM, SAVE, FLY, LAND } // 配乐照着这些时刻走（music/music.mjs）

export function memo(back, front, pad) {
  const root = el('div', 'sec', back), top = el('div', 'sec', front), title = line(root, 'title', COPY.memo), cap = line(root, 'title', COPY.memoCap)
  const bars = Array.from({ length: 54 }, () => el('div', 'wave', root)), said = speech(root, COPY.idea), clock = el('div', 'timer', root, '0:00')
  const F = COPY.form, sheet = el('div', 'sheet', root), head = el('header', '', sheet); el('b', '', head, F.stamp); el('i', '', head, '0:02'); const body = el('p', '', sheet); COPY.idea.forEach(t => el('div', '', body, t))
  const to = el('small', '', sheet); to.innerHTML = `${F.to}<svg viewBox="0 0 24 24">${GLYPHS['circle-dot']}</svg>`; el('b', '', to, F.repo); const save = el('em', '', sheet, F.save), frame = el('div', 'frame ink', root)
  // 仓库页：名字、三个标签、issue 列表
  const G = COPY.repoPage, page = el('div', 'hub', root), bar = el('header', '', page); bar.innerHTML = `<svg viewBox="0 0 24 24">${GLYPHS['book-marked']}</svg><span>${G.name[0]}</span><s>/</s><b>${G.name[1]}</b>`
  const tabs = el('div', 'tabs', page), counts = []; G.tabs.forEach((t, i) => { const n = el('span', i === 1 ? 'on' : '', tabs, t); if (i) { const k = el('i', '', n, i === 1 ? '' : '3'); if (i === 1) { counts.push(el('u', '', k, '41'), el('u', '', k, '42')) } } })
  const issue = (parent, cls, t, note) => { const n = el('div', 'issue ' + cls, parent); n.innerHTML = `<svg viewBox="0 0 24 24">${GLYPHS['circle-dot']}</svg><b></b><small></small>`; n.children[1].textContent = t; n.children[2].textContent = note; return n }
  const olds = G.old.map(([t, note]) => issue(page, '', t, note)), fresh = issue(top, 'fresh', G.title, G.now), mark = marks(top, pad, TAPS, LABEL)

  const loud = t => t < REC || t > STOP ? 0 : SAID.reduce((v, s) => t > s - 0.05 && t < s + 0.2 ? Math.max(v, 1 - Math.abs(t - s - 0.05) / 0.16) : v, 0.08)
  function pose(c, { tall, vh, vw, now }) {
    const rest = tall ? { x: 0, y: vh * 0.24, w: 860, r: [0.34, 0.08, -0.05] } : { x: vw * 0.24, y: 110, w: 780, r: [0.36, -0.24, -0.06] }, work = tall ? { x: 0, y: vh * 0.3, w: 720, r: [0.36, 0, 0.02] } : { x: vw * 0.3, y: 110, w: 620, r: [0.42, -0.14, 0.02] }
    const p = nudge(blend(sway(rest, now), sway(work, now, 0.5), both(part(c, 0.45, 1)) * (1 - both(part(c, BYE, BYE + 0.8)))), TAPS, c), l = c - LAND, lit = held(TAPS, c); p.w *= 1 + 0.016 * loud(c); p.x += ring(l, 13, 8) * 16; p.r[2] += ring(l, 11, 8) * 0.05
    return { pose: p, lit, ground: null, kick: ring(l, 5, 7) + loud(c) * 0.25, lamp: c > REC && c < STOP ? mix('#5a6a10', ACID, 0.25 + 0.75 * loud(c)) : l > 0 && l < 1.4 ? '#7ae04a' : null }
  }

  function draw(c, v, P, ty, near) {
    root.style.display = top.style.display = near ? '' : 'none'; if (!near) return
    root.style.transform = top.style.transform = `translateY(${ty.toFixed(1)}px)`
    const { X, Y, tall, vw } = v, tx = tall ? -X + 60 : -X + 84, again = c - BYE - 0.4, big = fit(COPY.memo, tall ? 190 : 156, tall ? vw - 120 : 1300)
    rise(title, again > 0 ? again : 9, tx, -Y + (tall ? 130 : 96), big, 1, again > 0 ? 0 : part(c, 0.4, 0.85)); rise(cap, c - 0.85, tx, -Y + (tall ? 130 : 78), tall ? 60 : 62, 1, part(c, BYE - 0.1, BYE + 0.25))

    // 声波：从手柄那边一条条往左走；一停，压成一条线，线再张开成一张纸
    const w = tall ? 960 : 800, h = tall ? 500 : 440, x0 = tx, y0 = tall ? -Y + 300 : -Y + 196, mid = tall ? y0 + 470 : 190, squash = out(part(c, STOP, STOP + 0.16)), fold = both(part(c, STOP, FORM + 0.06)), gap = (tall ? 1080 : X * 1.62) / bars.length, x1 = tall ? X - 10 : P.x - P.w * 0.36
    bars.forEach((n, i) => { const t = c - i * 0.026, wide = gap * 0.56, on = t > REC && c < FORM + 0.08, hh = Math.max(wide, (tall ? 360 : 320) * loud(Math.min(t, STOP)) * (0.55 + 0.45 * Math.abs(Math.sin(i * 2.4 + 1))) * spring(t - REC, 10, 8)) * (1 - squash) + 10 * squash, bx = x1 - (i + 1) * gap
      n.style.width = lerp(wide, gap + 1, squash) + 'px'; n.style.height = hh + 'px'; put(n, lerp(bx, x0 + (1 - (i + 1) / bars.length) * w, fold), lerp(mid, y0 + h / 2, fold) - hh / 2, 1, 0, on && bx > -X - 40 ? 1 : 0) })
    const secs = Math.max(0, Math.min(STOP, c) - REC), text = '0:0' + Math.floor(secs); if (clock.textContent !== text) clock.textContent = text; put(clock, tx + w - 118, -Y + (tall ? 124 : 74), 0.4 + 0.6 * spring(c - REC, 9, 9), 0, c > REC && c < STOP ? 1 : 0)

    const size = Math.min(...COPY.idea.map(t => fit(t, tall ? 118 : 102, w))), at = pad.at('touch'), from = [at[0], at[1] - ty], em = tall ? 48 : 44, land = both(part(c, STOP + 0.04, FORM + 0.2)), fs = Math.min(...COPY.idea.map(t => fit(t, em * 1.62, w - em * 2)))
    said.forEach(({ n, r, x }, k) => { const t = c - SAID[k], s = swim(t, from, [tx + x * size, y0 + (tall ? 0 : -6) + (r * 1.28 + 0.5) * size], r ? -60 : 90 + 70 * pad.hash(k + 60), k), goal = [x0 + em * 0.95 + x * fs, y0 + em * 3 + (r * 1.32 + 0.66) * fs]
      n.style.fontSize = size + 'px'; n.style.color = mix(mix(ACID, '#ffffff', part(t, 0.3, 0.4)), INK, land); putGlyph(n, lerp(s.x, goal[0], land), lerp(s.y, goal[1], land), size, lerp(s.s, fs / size, land), s.turn, s.dir, s.stretch, t > 0 && land < 1) })

    // 那张表：✕ 保存以后缩成列表里的一行，飞进仓库
    const open = spring(c - FORM + 0.06, 9, 8), go = both(part(c, FLY - 0.12, FLY + 0.14)), pw = tall ? 960 : 840, ph = tall ? 760 : 600, px = tx, py = tall ? -Y + 270 : -Y + 196, rowH = tall ? 124 : 104, listY = tall ? 210 : 184
    sheet.style.width = w + 'px'; sheet.style.height = h + 'px'; sheet.style.fontSize = em + 'px'; put(sheet, x0, y0, 1, 0, c > FORM - 0.06 && c < FLY + 0.1 ? 1 : 0); sheet.style.transform += ` translate(${(go * 120).toFixed(1)}px,${(h / 2 * (1 - open) - go * 60).toFixed(1)}px) scale(${(1 - go * 0.25).toFixed(3)},${Math.max(0.01, open * (1 - go * 0.8)).toFixed(3)})`
    body.style.opacity = land < 1 ? 0 : 1; body.style.fontSize = fs + 'px'; body.style.left = em * 0.95 + 'px'; body.style.top = em * 3 + 'px'
    const fk = spring(c - FORM - 0.2, 9, 8), pad0 = 10 + (1 - fk) * 24 - (held(TAPS, c).cross ?? 0) * 8; frame.style.width = save.offsetWidth + pad0 * 2 + 'px'; frame.style.height = save.offsetHeight + pad0 * 2 + 'px'; put(frame, x0 + save.offsetLeft - pad0, y0 + save.offsetTop - pad0, 1, 0, c > FORM + 0.2 && c < FLY - 0.1 ? 1 : 0)

    // 仓库页从下面顶上来；新的一行落在最上面，原来的往下让，数字加一
    const pk = spring(c - FLY + 0.02, 6.5, 6.5), away = inn(part(c, BYE - 0.1, BYE + 0.35)), push = spring(c - LAND + 0.1, 8, 7), hit = c - LAND
    page.style.width = pw + 'px'; page.style.height = ph + 'px'; page.style.fontSize = (tall ? 38 : 33) + 'px'; put(page, px - away * 1500, py + (1 - pk) * 900 + ring(hit, 4, 9) * 10, 1, (1 - pk) * 5, pk > 0 && away < 1 ? 1 : 0)
    olds.forEach((n, i) => { n.style.width = pw + 'px'; n.style.height = rowH + 'px'; put(n, 0, listY + (i + push) * rowH, 1, 0, 1) })
    const up = spring(c - LAND - 0.02, 9, 8); counts.forEach((n, i) => { n.style.transform = `translateY(${((i - up) * 110).toFixed(1)}%)` })
    const fly = part(c, FLY, LAND), e = both(fly), sx = x0 + 120, sy = y0 + h * 0.4, gx = px, gy = py + listY, ny = lerp(sy, gy, e) - Math.sin(Math.PI * fly) * 150; fresh.style.width = pw + 'px'; fresh.style.height = rowH + 'px'; fresh.style.fontSize = (tall ? 38 : 33) + 'px'
    put(fresh, lerp(sx, gx, e) - away * 1500, ny + ring(hit, 4, 9) * 10, lerp(0.8, 1, e) + Math.sin(Math.PI * fly) * 0.06 + ring(hit, 5, 9) * 0.02, Math.sin(Math.PI * fly) * -9, c > FLY && away < 1 ? 1 : 0); fresh.style.background = mix(ACID, '#f0ffd0', part(c, LAND + 0.7, LAND + 1.4)); fresh.firstChild.style.transform = `translateY(-50%) scale(${(1 + ring(hit, 4, 5) * 0.5).toFixed(3)})`
    mark(c, ty, INK, X)
  }
  return { pose, draw }
}
