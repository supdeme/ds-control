// Hop 多机跳转：左边一台 macOS，右边一台 Windows。跟左边说一句，它干活；按住 L1 按 △，手柄跳到右边，再说一句，它也干活，左边没停。
// 然后镜头拉远：一整排电脑，手柄在它们之间蹦来蹦去，踩到哪台哪台亮。
import { worded, COPY, AGENT, speak, LANG } from './score.js'
import { ACID, INK, CYAN, VIOLET, BLUE, lerp, part, out, inn, both, ring, spring, mix, blend, clamp, el, put, putGlyph, svg, line, rise, fit, speech, swim, sway, held, nudge, marks } from './kit.js'

const TALK = [[1.75, 2.65], [4.1, 5.0]], HOP = 3.05, FAR = 5.95, BYE = 10.9, BOUNCE = [6.95, 7.8, 8.65, 9.5], ROUTE = [1, 2, 7, 5, 0], LEAP = 0.44 // 跳过去，停一下，再跳
const TAPS = [['L1', HOP - 0.42, 0.62], ['triangle', HOP - 0.08, 0.18]]
let LABEL, WORDS
worded(() => {
  LABEL = [[TALK[0][0], TALK[0][1], 'touch', COPY.hold], [HOP - 0.42, HOP + 0.3, 'L1', COPY.hopKey], [TALK[1][0], TALK[1][1], 'touch', COPY.hold]]
  WORDS = COPY.orders.map((t, i) => speak([[t, 0.06]], TALK[i][0], 0.72 / t.length))
})
const JOBS = [[['Run', 'npm test'], ['Pass', '128 / 128'], ['Read', 'src/login.tsx'], ['Update', 'src/login.tsx'], ['Run', 'npm test'], ['Pass', '131 / 131']], [['Read', 'CHANGELOG.md'], ['Read', 'git log'], ['Write', 'CHANGELOG.md'], ['Update', 'README.md'], ['Read', 'docs/USAGE.md'], ['Update', 'docs/USAGE.md']]]
const LOGO = { mac: '<svg viewBox="0 0 24 24" class="line-art"><path d="M15 6v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3"/></svg>', win: '<svg viewBox="0 0 24 24"><path d="M2 2h9.4v9.4H2zM12.6 2H22v9.4h-9.4zM2 12.6h9.4V22H2zM12.6 12.6H22V22h-9.4z"/></svg>' }
export const CUES = { TALK, WORDS, HOP, FAR, BOUNCE, LEAP, BYE } // 配乐照着这些时刻走（music/music.mjs）

/** 一台电脑：mac 是笔记本，win 是台式机的显示器 */
function machine(parent, kind) {
  const n = el('div', 'pc is-' + kind, parent), glass = el('div', 'glass', n), bar = el('div', 'bar', glass)
  if (kind === 'mac') bar.innerHTML = '<i></i><i></i><i></i>'; else bar.innerHTML = '<svg viewBox="0 0 90 20"><path d="M4 11h12M40 4h12v12H40zM74 4l12 12M86 4 74 16"/></svg>'
  const runs = el('div', 'jobs', glass), foot = kind === 'win' ? el('div', 'task', glass) : null; if (foot) foot.innerHTML = LOGO.win + '<i></i><i></i><i></i>'
  const badge = el('div', 'badge', n); badge.innerHTML = LOGO[kind] + `<b>${kind === 'mac' ? 'macOS' : 'Windows'}</b>`; el('div', 'foot-' + kind, n)
  return { n, glass, runs, badge, kind }
}

export function hop(back, front, pad, under) {
  const root = el('div', 'sec', back), top = el('div', 'sec', front), title = line(root, 'title', COPY.hop), sub = el('div', 'note ink', root, COPY.hopSub), cap = line(root, 'title', COPY.hopCap)
  const wall = Array.from({ length: 8 }, (_, i) => machine(root, i % 2 ? 'win' : 'mac'))
  const rows = wall.map((pc, i) => JOBS[i % 2].map(([tool, arg]) => { const n = el('div', '', pc.runs); el('b', tool === 'Pass' ? 'ok' : /Up|Wr/.test(tool) ? 'up' : '', n, tool); el('span', '', n, arg); return n }))
  const asks = COPY.orders.map((t, i) => { const n = el('div', 'order', wall[i].glass, t); return n }), said = COPY.orders.map(t => speech(top, [t])), link = svg(root, `<path fill="none" stroke="${INK}" stroke-width="12" stroke-dasharray="4 30" stroke-linecap="round"/>`).firstChild
  const waves = svg(top, Array.from({ length: 4 }, () => `<circle fill="none" stroke="${INK}"/>`).join(''), 'cue').querySelectorAll('circle'), mark = marks(top, pad, TAPS, LABEL)

  const W = 480, H = 300 // 一台电脑屏幕的原始尺寸
  /** 第 i 台在哪：先只有两台，拉远以后是两排四列 */
  const spot = (i, c, { X, Y, tall, vh }) => {
    const z = both(part(c, FAR, FAR + 0.8)) * (1 - both(part(c, BYE, BYE + 0.7))), near = tall ? { x: i ? 170 : -170, y: i ? vh * 0.085 : -vh * 0.235, s: 1.42 } : { x: i ? 385 : -385, y: -100, s: 1.4 }
    const col = i % 4, row = i >> 2, wide = tall ? { x: (i % 2 ? 1 : -1) * X * 0.5, y: -Y + 450 + (i >> 1) * 370, s: 0.94 } : { x: (col - 1.5) * X * 0.485, y: row ? 206 : -128, s: 0.74 }
    const k = i < 2 ? spring(c - 0.75 - i * 0.14, 7, 7) : spring(c - FAR - 0.2 - (i - 2) * 0.07, 8, 7), g = part(c, BYE, BYE + 0.4), home = i < 2 ? blend({ ...near, w: 0, r: [near.s, 0, 0] }, { ...wide, w: 0, r: [wide.s, 0, 0] }, z) : { ...wide, r: [wide.s, 0, 0] }
    return { x: home.x, y: home.y + (1 - k) * 700 + inn(g) * 1300, s: home.r[0], k }
  }
  /** 手柄站在第 i 台上面时在哪。在左边就朝右看，在右边就朝左看 */
  const perch = (i, c, v) => { const { x, y, s } = spot(i, c, v), far = part(c, FAR, FAR + 0.8), { tall } = v, px = x + (tall ? 330 * (1 - far) * (i ? -1 : 1) : 0); return { x: px, y: y + H * s * lerp(tall ? 0.72 : 0.86, 0.34, far), w: lerp(520, tall ? 300 : 250, far), r: [0.4, -px / v.X * lerp(1, 0.75, far), 0.03] } }
  const on = c => c < HOP + 0.28 ? 0 : c < BOUNCE[0] ? 1 : ROUTE[BOUNCE.findLastIndex(t => c > t + LEAP - 0.06) + 1]
  const jumps = [[HOP, 0, 1, 0.52], ...BOUNCE.map((t, i) => [t, ROUTE[i], ROUTE[i + 1], LEAP])]
  const talking = c => Math.max(...TALK.map(([a, b]) => Math.min(part(c, a, a + 0.1), 1 - part(c, b, b + 0.12)))), loud = c => WORDS.flat().reduce((v, t) => c > t - 0.04 && c < t + 0.2 ? Math.max(v, 1 - Math.abs(c - t - 0.05) / 0.15) : v, 0)

  function pose(c, v) {
    const { tall, vh, vw, now } = v, rest = tall ? { x: 0, y: vh * 0.22, w: 860, r: [0.34, 0, 0.05] } : { x: vw * 0.24, y: 100, w: 780, r: [0.36, -0.24, 0.06] }
    let work = perch(0, c, v), kick = 0
    for (const [t, a, b, long] of jumps) { const q = part(c, t, t + long); if (q <= 0) break; const from = perch(a, c, v), to = perch(b, c, v), high = tall ? 190 : 230, side = to.x > from.x ? 1 : -1; work = blend(from, to, both(q) * 0.4 + q * 0.6); work.y -= Math.sin(Math.PI * q) * high * (t === HOP ? 1.2 : 0.75); if (t === HOP) work.r[1] += Math.PI * 2 * both(q) * side // 两台之间转一圈；很多台的时候只跳，不转
      work.r[2] += Math.sin(Math.PI * q) * (t === HOP ? 0.3 : 0.12) * side; const land = c - t - long; if (land > 0) { work.y += ring(land, 2.4, 7) * 26; kick = ring(land, 4, 9) } }
    for (const t of BOUNCE) work.y += 26 * part(c, t - 0.16, t - 0.02) * (1 - part(c, t, t + 0.05)) // 起跳前蹲一下
    const k = both(part(c, 0.5, 1.15)) * (1 - both(part(c, BYE, BYE + 0.9))), p = blend(sway(rest, now), sway(work, now, 0.35), k), lit = held(TAPS, c), t = talking(c); if (t > 0) lit.touch = t
    p.y += t * 8; p.w *= 1 + 0.014 * loud(c) * t; const w = part(c, HOP - 0.14, HOP) * (1 - part(c, HOP, HOP + 0.05)); p.y += w * 34
    return { pose: p, lit, ground: null, kick, lamp: t > 0.1 ? mix('#5a6a10', ACID, 0.3 + 0.7 * loud(c)) : on(c) % 2 ? '#4f9bff' : '#ffffff' }
  }

  function draw(c, v, P, ty, near) {
    root.style.display = top.style.display = near ? '' : 'none'; if (!near) return
    root.style.transform = top.style.transform = `translateY(${ty.toFixed(1)}px)`
    const { X, Y, tall, vw } = v, tx = tall ? -X + 60 : -X + 84, again = c - BYE - 0.5, live = on(c), size = 300
    rise(title, again > 0 ? again : 9, tx - 6, -Y + (tall ? 130 : 90), size, 1, again > 0 ? 0 : part(c, 0.35, 0.8)); title.box.style.color = cap.box.style.color = INK
    const sk = again > 0 ? out(part(again, 0.2, 0.6)) : 1 - out(part(c, 0.4, 0.65)); sub.style.fontSize = fit(COPY.hopSub, 44, tall ? vw - 120 : 700, 500) + 'px'; put(sub, tx + 6, -Y + (tall ? 130 : 90) + size * 1.22, 1, 0, sk)
    rise(cap, c - FAR - 0.35, tx, -Y + (tall ? 130 : 30), tall ? 60 : 58, 1, part(c, BYE - 0.2, BYE + 0.2))
    const placed = wall.map((pc, i) => {
      const s = spot(i, c, v), hit = i === live ? ring(c - (jumps.findLast(([t, , b, long]) => b === i && c > t + long)?.[0] ?? -9) - 0.4, 5, 9) : 0, z = s.s * (0.5 + 0.5 * s.k) * (1 + hit * 0.03), lx = s.x - W * z / 2, ly = s.y - H * z / 2
      put(pc.n, lx, ly, z, (1 - s.k) * (i % 2 ? 9 : -9), s.k > 0 && c < BYE + 0.5 ? 1 : 0); pc.n.classList.toggle('live', i === live); return { lx, ly, z }
    })
    // 屏幕里：说的那句是一条命令，下面一行行往上滚。没被管着的那台照样在跑
    rows.forEach((list, i) => {
      const from = i < 2 ? TALK[i][1] + 0.25 : FAR + 0.3 + i * 0.09, speed = i < 2 ? 0.44 : 0.8, step = Math.max(0, (c - from) / speed), seen = Math.floor(step) + out(clamp(step % 1 * 3)), lines = i < 2 ? 3 : 4, rowH = 44
      list.forEach((n, k) => { const loop = Math.floor(Math.max(0, seen - k - 1) / list.length) * list.length + k, y = (lines - (seen - loop)) * rowH; n.style.transform = `translateY(${(seen < lines ? loop * rowH : y).toFixed(1)}px)`; n.style.visibility = c > from && seen > loop && y > -rowH && (seen < lines ? loop < seen : true) && (seen < lines ? loop : lines - (seen - loop)) < lines + 0.01 ? 'visible' : 'hidden' })
      wall[i].runs.style.height = lines * rowH + 'px'; wall[i].runs.style.top = (i < 2 ? 112 : 58) + 'px'
    })
    asks.forEach((n, i) => { const k = spring(c - TALK[i][1] - 0.02, 9, 8); n.style.transform = `scale(${k.toFixed(3)})`; n.style.visibility = k > 0.02 ? 'visible' : 'hidden' })
    // 说话：字从触控板里游出来，松开就钻进那台电脑
    const at = pad.at('touch'), from = [at[0], at[1] - ty]
    said.forEach((list, w) => { const fs = tall ? 96 : 84, { lx, ly, z } = placed[w], goal = 30, wide = list.at(-1).end, x0 = clamp(P.x - wide * fs / 2, -X + 60, X - 60 - wide * fs), y0 = P.y - ty - P.w * 0.62; list.forEach(({ n, x }, k) => {
      const t = c - WORDS[w][k], s = swim(t, from, [x0 + x * fs, y0], 60, k), go = both(part(c, TALK[w][1] - 0.02 + k * 0.012, TALK[w][1] + 0.26 + k * 0.012)); n.style.fontSize = fs + 'px'; n.style.color = mix('#ffffff', ACID, part(t, 0.2, 0.32)); putGlyph(n, lerp(s.x, lx + (34 + x * goal) * z, go), lerp(s.y, ly + 78 * z, go) - Math.sin(Math.PI * go) * 60, fs, lerp(s.s, goal * z / fs, go), s.turn, s.dir, s.stretch, t > 0 && go < 1) }) })
    const t = talking(c); waves.forEach((n, i) => { const b = (Math.max(0, c - TALK[0][0]) * 1.2 + i / 4) % 1; n.setAttribute('cx', from[0]); n.setAttribute('cy', from[1]); n.setAttribute('r', (P.w * (0.2 + 0.6 * b)).toFixed(1)); n.setAttribute('stroke-width', (t * Math.sin(b * Math.PI) * (6 + 16 * loud(c))).toFixed(1)); n.style.display = t > 0.01 ? '' : 'none' })
    // 跳的那道弧
    const j = jumps.findLast(([t]) => c > t), q = j ? part(c, j[0], j[0] + j[3] + 0.22) : 1; link.style.display = q > 0 && q < 1 && c < BYE ? '' : 'none'; if (q > 0 && q < 1) { const a = perch(j[1], c, v), b = perch(j[2], c, v), m = [(a.x + b.x) / 2, Math.min(a.y, b.y) - (tall ? 380 : 440)]; link.setAttribute('d', `M${a.x} ${a.y}Q${m[0]} ${m[1]} ${b.x} ${b.y}`); link.setAttribute('stroke-opacity', (Math.sin(Math.PI * q) * 0.9).toFixed(2)) }
    mark(c, ty, INK, X)
  }
  return { pose, draw }
}
