// 舞台：唯一的一套动画。draw(pos, clock, now) 给同样的三个数，永远画出同一帧；它不知道自己在网页里还是在视频里。
//   pos 走到长卷的哪里，clock 每一节自己的秒数，now 只管"飘着"那点轻微的起伏。
// 画布以中心为原点，横屏按 1600×900 的安全区缩放，竖屏按 1080 宽缩放；所以同一套东西也能出竖版。
import { createPad } from './pad.js'
import { createTide } from './tide.js'
import { createGlyphs, SETS, CLIPS } from './glyphs.js'
import { HIT, TILT, ROLL, FREE, END, boardOf, unitOf, floaters, land, takeoff, afloat } from './smash.js'
import { worded, COPY, AGENT, GAP, PAGES, LENGTH, SPOKEN, SHOUTED, FOLD, GUARD, FLIGHTS, after, pageAt } from './score.js'
import { surf, plunge, when, SURFACE } from './flight.js'
import { BLUE, INK, ACID, VIOLET, GREY, ALERT, PAPER, PINK, AMBER, CYAN, LEAN, pale, clamp, lerp, part, out, inn, both, pop, ring, spring, knock, mix, blend, track, el, put, putGlyph, poly, clip, svg, line, rise, wide, ems, fit, speech, sway as floating } from './kit.js'
import { pick } from './pick.js'
import { dive } from './dive.js'
import { aida } from './aida.js'
import { hop } from './hop.js'
import { remind } from './remind.js'
import { memo } from './memo.js'
import { lab } from './lab.js'
import { walk } from './walk.js'
import { finale } from './finale.js'

const BASE = [, , PAPER, BLUE, ALERT, CYAN, PAPER, PINK, INK, PAPER, BLUE] // 第二节往后，每一节一开始的底色
const WAVES = { 1: { colors: ['#ffffff', ACID, INK, '#ffffff', BLUE, PINK], icons: ['mouse-pointer-2', 'mic', 'terminal', 'hand', 'code-xml', 'keyboard', 'message-circle', 'move'] }, 5: { colors: ['#ffffff', INK, AMBER, PINK, '#ffffff', VIOLET], icons: ['bell', 'droplet', 'utensils', 'calendar-days', 'eye', 'clock', 'coffee', 'volume-2'] } } // 两次潮水各带什么来
const POOL = { colors: ['#ffffff', '#8db9ff', ACID, '#ffffff', INK, '#5c9bff'], icons: ['check', 'shield-check', 'mouse-pointer-2', 'file-text', 'anchor', 'fish', 'waves', 'hand'] }

let LOGIN
worded(() => { const [HI, USER, USER0, PASS, PASS0, GO] = COPY.login; LOGIN = `<header></header><section><h3>${HI}</h3><label>${USER}</label><p>${USER0}</p><label>${PASS}</label><p>${PASS0}</p><button>${GO}</button></section>` })

export async function createStage(root, { foot = () => 0, code = false, later } = {}) { // later：开场演完就兑现的一个承诺，后面才用到的画面等它兑现再取；不给就全部到齐才算搭好（导出的片子要）。 foot：首屏底下要让出多少像素（网页在那里放安装提示词）；code：片尾放二维码（只有导出的片子要，网页上人已经在这了）
  root.classList.add('stage')
  const back = el('div', 'layer', root), canvas = el('canvas', '', root), front = el('div', 'layer', root)
  const paint = svg(back, `<rect id="f0"/><polygon id="slash"/><polygon id="f1" fill="${ACID}"/><polygon id="f2" fill="${VIOLET}"/>${BASE.map((c, n) => `<polygon id="f${n + 1}" fill="${c}"/>`).join('')}`), $ = id => paint.querySelector('#' + id)
  const unders = BASE.map(() => el('div', 'sec', back)), field = createGlyphs(back, pageAt, SETS, CLIPS) // unders：各节自己换底色的地方，压在背景图形下面，只在自己那一段长卷里露出来
  const wire = svg(back, `<path id="cable" fill="none" stroke="${INK}" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/><path id="spark" fill="none" stroke="#fff" stroke-width="14"/><g id="plug"><rect x="-22" y="-74" width="44" height="60" rx="8" fill="${INK}"/><rect x="-13" y="-16" width="26" height="24" rx="5" fill="#8d95a8"/></g>`)
  const pains = [COPY.pain, COPY.painTall].map(rows => speech(back, rows)), slogan1 = COPY.slogan[0].map(t => line(back, 'huge', t)); pains.flat().forEach(({ n }) => { n.className = 'pain' })
  const arcs = svg(back, Array.from({ length: 6 }, () => `<path fill="none" stroke="#fff" stroke-width="26" stroke-linecap="butt"/>`).join('')), arcPaths = [...arcs.querySelectorAll('path')]
  const wireless = el('div', 'giant', back, COPY.wireless), wirelessSub = el('div', 'note ink', back, COPY.wirelessSub)
  const talk = line(back, 'title', COPY.talk), talkSub = el('div', 'note', back, COPY.talkSub)
  const slab = el('div', 'slab', back), light = el('div', 'login light', slab), dark = el('div', 'login dark', slab); light.innerHTML = dark.innerHTML = LOGIN
  const log = el('div', 'log', front), logRows = AGENT.map(([, tool, arg]) => { const n = el('div', tool ? '' : 'done', log); if (tool) el('b', tool === 'Update' ? 'up' : '', n, tool); el('span', '', n, arg); return n })
  const slogan2 = line(front, 'huge acid', COPY.slogan[1]), sub = el('div', 'note white', back, COPY.sub)
  const bar = el('div', 'sent', front), said = speech(front, COPY.said), joint = wide(' '), flat = ems(COPY.said.join(joint > 0.1 && /[a-z]/.test(COPY.said[0]) ? ' ' : '')), spots = said.map(({ r }, k) => flat[k + (flat.length > said.length ? r : 0)]), barWide = wide(COPY.said.join(flat.length > said.length ? ' ' : ''))
  const shouts = COPY.shout.map((t, i) => { const n = el('div', 'shout', front, t); [n.style.background, n.style.color] = [[ACID, INK], ['#ffffff', VIOLET], [PINK, '#ffffff'], [INK, ACID]][i]; return n }), shoutWide = COPY.shout.map(t => wide(t) + 0.7) // 喊出来的话：一块块贴上来
  const voice = svg(back, Array.from({ length: 5 }, () => `<circle fill="none" stroke="${ACID}"/>`).join(''), 'cue'), rings = [...voice.querySelectorAll('circle')]; back.insertBefore(voice, talk.box)
  const buzz = svg(front, Array.from({ length: 4 }, () => `<path fill="none" stroke="${ACID}" stroke-width="16"/>`).join(''), 'cue'), buzzPaths = [...buzz.querySelectorAll('path')], pulse = svg(front, `<circle fill="none" stroke="${VIOLET}"/>`, 'cue').firstChild
  const guards = COPY.guard.map(([key, verb], i) => { const n = el('div', 'guard', front), face = cls => { const f = el('div', cls, n); el('b', '', f, key); el('span', '', f, verb); return f }; face('idle'); const over = face('full'); return { n, over, notch: i === 2 ? el('i', '', n) : null } }), guardSub = el('div', 'note', front, COPY.guardSub)
  const tag = el('div', 'tag cue', front)
  const pad = await createPad(canvas), tide = await createTide(pad.scene, pad.shared, root.clientHeight > root.clientWidth * 1.05), sections = [pick, dive, aida, hop, remind, memo, lab, walk, finale].map((make, i) => make(back, front, pad, unders[i + 2], tide, code, later)) // 第二节往后，一节一个文件
  if (later) tide.rest.catch(error => console.error(error)); else await tide.rest
  await Promise.all(sections.map(sec => sec.ready))

  let vw = 1920, vh = 1080, lift = 0, tall = false, drifting = new Map(), canon = {}
  // 开头打字的节奏：越敲越密，一下一个字；字打完了手还停不下来
  const strokes = []; for (let t = 0.15, gap = 0.24; t < 2.36; t += gap, gap = Math.max(0.045, gap * 0.9)) strokes.push([t, 14 + Math.floor(pad.hash(strokes.length + 3) * 36)])

  function resize() {
    const w = root.clientWidth, h = root.clientHeight; tall = h > w * 1.05
    const u = tall ? w / 1080 : Math.min(w / 1600, h / 900); vw = w / u; vh = h / u; lift = foot() / u
    for (const l of [back, front]) l.style.transform = `translate(${w / 2}px,${h / 2}px) scale(${u})`
    pad.resize(vw, vh, u * Math.min(2, window.devicePixelRatio || 1))
    root.classList.toggle('tall', tall)
    drifting = new Map(floaters({ tall, vw, vh }).map(f => [f.key, f])); canon = tall ? { tall, vw: 1080, vh: 1920 } : { tall, vw: 1600, vh: 900 }; floaters(canon).forEach(f => { drifting.get(f.key).was = f }) // was：算轨迹的时候按标准画面摆的位置
  }

  const HERO = () => tall ? { x: 0, y: vh * 0.1, w: 960, r: [0.42, 0.0, -0.12] } : { x: 330, y: 150, w: 940, r: [0.42, -0.12, -0.12] }
  const TALK = () => tall ? { x: 0, y: vh * 0.25, w: 860, r: [0.32, 0, 0.05] } : { x: vw * 0.27, y: 40, w: 770, r: [0.34, -0.3, 0.06] }

  function draw(pos, clock, now, age = clock) { // age：到了这一节多久，网页里循环的时候它不归零
    const X = vw / 2, Y = vh / 2, cam = pageAt(pos) * vh, [c0, c1] = clock, f = clamp(pos)
    const away = Math.abs(pos - Math.round(pos)) > 0.04; root.classList.toggle('away', away) // 离开这一节，长在手柄上的键名、声圈就收起来
    const sway = (p, k = 1) => floating(p, now, k)
    const lit = {}, hit = c0 - HIT

    // ── 底色：长卷上三块颜色，分界是斜的 ──
    const edge = (page, dir) => { const y = page * vh - cam - Y; return [[-X - 9, y + dir * LEAN * X * 0.6], [X + 9, y - dir * LEAN * X * 0.6]] }
    const a = edge(0.98 + 0.4 * (1 - out(part(hit, 1.7, 2.7))) * (cam > 1 ? 0 : 1), 1), b = edge(2.2, -1) // 开头藏着，首屏站稳了才从右下角露出一角：下面还有
    const f0 = $('f0'); f0.setAttribute('x', -X - 9); f0.setAttribute('y', -Y - 9); f0.setAttribute('width', vw + 18); f0.setAttribute('height', vh + 18); f0.setAttribute('fill', hit > 0.42 ? BLUE : GREY)
    const spread = hit <= 0 ? 0 : out(part(hit, 0, 0.42)) * (X + LEAN * Y + 200), slash = $('slash') // 砸下去那一刀：蓝色从手柄底下往两边劈开
    slash.setAttribute('fill', BLUE); slash.setAttribute('points', spread && hit <= 0.42 ? poly([[-spread + LEAN * Y, -Y - 9], [spread + LEAN * Y, -Y - 9], [spread - LEAN * Y, Y + 9], [-spread - LEAN * Y, Y + 9]]) : '')
    $('f1').setAttribute('points', poly([...a, [X + 9, b[1][1] + 2], [-X - 9, b[0][1] + 2]])); $('f2').setAttribute('points', poly([...b, [X + 9, b[1][1] + 6 * vh], [-X - 9, b[0][1] + 6 * vh]]))
    const tops = []; BASE.forEach((_, n) => { const sea = (pageAt(n) - SURFACE) * vh - cam - Y, e = n === 3 ? Array.from({ length: 25 }, (_, i) => { const x = lerp(-X - 9, X + 9, i / 24); return [x, sea + Math.sin(x / 170 + now * 1.7) * 13 + Math.sin(x / 90 - now * 1.1) * 7] }) : edge(pageAt(n) - 0.2, n % 2 ? -1 : 1), end = e.at(-1); tops[n] = e; $('f' + (n + 1)).setAttribute('points', poly([...e, [X + 9, end[1] + 9 * vh], [-X - 9, e[0][1] + 9 * vh]])) }) // Free Dive 的上沿是水面
    unders.forEach((n, i) => { if (tops[i]) clip(n, [...tops[i], ...(tops[i + 1] ?? [[-X - 9, 9 * vh], [X + 9, 9 * vh]]).slice().reverse()]) })

    // ── 首屏 ──
    const heroUp = -cam, onHero = heroUp > -vh * 1.3
    pains.forEach((glyphs, which) => glyphs.forEach(({ n, r, x }, i) => { const rows = which ? COPY.painTall : COPY.pain, size = Math.min(...rows.map(t => fit(t, tall ? 190 : 170, vw - 190))), s = strokes[Math.floor(i * Math.min(1, (strokes.length - 3) / glyphs.length))], shown = !!which === tall && c0 >= s[0] && hit < 0.02, k = spring(c0 - s[0] + 0.03, 13, 15)
      n.style.fontSize = size + 'px'; putGlyph(n, (x - wide(rows[r]) / 2) * size, (tall ? -Y * 0.72 : -Y + 84) + (r * 1.12 + 0.5) * size + (1 - k) * 46 + heroUp, size, 0.55 + 0.45 * k, (1 - k) * (i % 2 ? -0.25 : 0.2), 0, 1, shown) }))
    const x1 = tall ? -X + 60 : -X + 76, wide1 = Math.min(...COPY.slogan[0].map(t => fit(t, 236, vw - 150))), wide2 = fit(COPY.slogan[1], tall ? 230 : 236, tall ? vw - 120 : vw * 0.62), squeeze = !lift ? 1 : tall ? Math.min(1, (vh * 0.23 - 100) / (wide1 * (0.42 + 1.08 * COPY.slogan[0].length) + wide2 * 1.45)) : Math.min(1 - Math.min(0.4, lift / vh * 1.15), fit(COPY.slogan[1], 236, vw * 0.355) / wide2), size1 = squeeze * wide1, size2 = squeeze * wide2, top1 = tall ? -Y + vh * 0.13 : -Y + 92
    slogan1.forEach((l, i) => rise(l, hit - 0.72 - i * 0.12, x1, top1 + i * size1 * 1.08 + heroUp, size1)); rise(slogan2, hit - 1.45, x1, (lift && tall ? top1 + size1 * (0.42 + 1.08 * COPY.slogan[0].length) : (tall ? Y - vh * 0.26 : Y - 150 - size2 * 1.2) - lift) + heroUp * 1.12, size2)
    const subK = out(part(hit, 2.0, 2.6)); const two = lift > 0; sub.style.whiteSpace = two ? 'pre' : ''; sub.textContent = two ? COPY.sub.replace(/ ?(变成|into )/, '\n$1') : COPY.sub; sub.style.fontSize = fit(COPY.sub, 36, vw - 140, 500) + 'px'; put(sub, x1 + 6, (lift && tall ? top1 + size1 * (0.42 + 1.08 * COPY.slogan[0].length) + size2 * 1.45 : (tall ? Y - vh * 0.1 : Y - (two ? 120 : 92)) - lift) + (1 - subK) * 30 + heroUp, 1, 0, onHero ? subK : 0)
    ;[...slogan1, slogan2].forEach(l => { if (!onHero) l.box.style.visibility = 'hidden' })
    const v0 = { tall, vw, vh }, unit = unitOf(v0), board = { ...boardOf(v0), tilt: TILT + 0.06 * Math.sin(c0 * 1.3) * (1 - part(c0, 1.6, HIT - 0.05)), roll: ROLL }
    if (hit < 0 && c0 > 0.1) board.y += Math.sin(c0 * 60) * 1.6 * part(c0, 1, 2.4) * (1 - part(hit, -0.1, 0))
    pad.caps({ show: heroUp > -vh * 1.9, unit, board, loose: hit,
      fly: i => { // 照算好的轨迹散开；留下的几个飘到自己的地方，慢慢转着。窗口不是标准比例的，跟着放大、挪过去
        const { p, q } = tide.key(i, hit, tall), f = drifting.get(i), b1 = boardOf(canon), k = unit / unitOf(canon); p.x *= k; p.y = (p.y + b1.y) * k - board.y; p.z = (p.z - b1.z) * k + board.z
        if (!f) return { p, q, size: hit > END - 0.2 ? 0 : unit }
        const on = afloat(hit), { was } = f; p.x += (f.x - was.x * k) * on; p.y -= (f.y - (was.y - b1.y) * k - board.y) * on - Math.sin(hit * 0.7 + i) * 14 * on + heroUp * 1.15 * f.near; p.z += (f.z - (was.z - b1.z) * k - board.z) * on
        return { p, q, size: lerp(unit, f.size, on) }
      },
      glow: i => { let v = 0; for (const [t, key] of strokes) if (key === i && c0 >= t) v = Math.max(v, 1 - part(c0, t + 0.12, t + 0.5)); return v }, // 敲到哪个键，哪个键亮起主题色，慢慢退下去
      down: i => { let v = 0; for (const [t, key] of strokes) if (key === i) v = Math.max(v, c0 < t ? 0 : 1 - part(c0, t + 0.03, t + 0.16)); return v } })

    // ── 手柄在哪 ──
    const hero = HERO(), rest = TALK()
    const falling = hit > -0.42, down = falling ? land(Math.min(hit, FREE), v0) : { ...hero, w: 0 }, up = takeoff(hit); let P = up > 0 ? blend(down, sway(hero), up) : down // 砸下来，晃两下，离开桌面
    // 第一节里的姿势
    const press = Math.min(part(c1, 1.05, 1.17), 1 - part(c1, 4.3, 4.45)), near = both(part(c1, 0.55, 1.1)) * (1 - both(part(c1, 4.4, 4.85)))
    const c2 = after(c1), G = GUARD // c2：发出去以后的钟
    const ready = both(part(c1, 4.45, 4.95)) * (1 - both(part(c2, 5.25, 5.8))), aim = both(part(c1, G.down + 0.15, G.pull + 0.1)) * (1 - both(part(c2, 5.25, 5.8))), lazy = both(part(c2, 5.5, 6.4)) * (1 - both(part(c2, 10.6, 11.5)))
    const talking = said.reduce((v, _, i) => { const t = c1 - SPOKEN[i] + 0.05; return t > 0 && t < 0.3 ? Math.max(v, 1 - t / 0.3) : v }, 0)
    const yell = SHOUTED.reduce((v, t) => v + ring(c1 - t, 2.6, 6.5), 0), loud = SHOUTED.reduce((v, t) => c1 > t ? Math.max(v, 1 - part(c1, t, t + 0.42)) : v, 0) // 喊一声，手柄顿一下
    let Q = sway(rest, 1 - near * 0.75)
    Q = blend(Q, tall ? { ...Q, w: 960, y: vh * 0.24, r: [0.2, 0, 0] } : { ...Q, x: vw * 0.28, y: 70, w: 900, r: [0.24, -0.2, 0.02] }, near)
    Q = blend(Q, { ...Q, w: Q.w * 1.08, y: Q.y - 10, x: Q.x + (tall ? 0 : 30), r: [0.62, tall ? 0.1 : 0.12, -0.03] }, ready) // 先看得见 L1 和十字键
    Q = blend(Q, { ...Q, r: [0.92, tall ? -0.05 : -0.3, 0.07] }, aim) // 再低头，露出 R2
    Q = blend(Q, tall ? { ...sway(rest, 2.2), y: vh * 0.31, w: 700, r: [-0.12 + Math.sin(now * 0.9) * 0.12, Math.sin(now * 0.7) * 0.3, 0.16] } : { ...sway(rest, 2.4), x: vw * 0.32, y: 30, w: 640, r: [-0.1 + Math.sin(now * 0.9) * 0.12, -0.35 + Math.sin(now * 0.7) * 0.3, 0.2 + Math.sin(now * 0.55) * 0.06] }, lazy)
    Q.w *= 1 + 0.012 * talking * press + 0.05 * loud * press; Q.y += press * 8 - yell * 24; Q.r[0] += yell * 0.1
    const holdL1 = Math.min(part(c1, G.l1, G.l1 + 0.1), 1 - part(c1, G.free, G.free + 0.12)), tapDown = Math.min(part(c1, G.down, G.down + 0.07), 1 - part(c1, G.down + 0.28, G.down + 0.4))
    const strain = part(c1, G.wall, G.push), pull = c1 < G.free ? 0.5 * out(part(c1, G.pull, G.wall)) + 0.2 * strain + 0.3 * inn(part(c1, G.push, G.sent)) : 1 - part(c1, G.free, G.free + 0.14)
    const click = c1 - G.down - 0.05, fired = c1 - G.sent // 武装那一下轻震；发出去那一下
    if (click > 0 && click < 0.4) Q.x += ring(click, 6, 9) * 10
    if (strain > 0 && fired < 0) Q.x += Math.sin(c1 * 36) * 3 * strain // 顶在墙上，越压越吃力
    Q.r[0] += pull * 0.07; if (fired > 0 && fired < 0.6) { Q.y -= ring(fired, 3.2, 8) * 26; Q.r[0] += ring(fired, 3.2, 8) * 0.09 }
    const ding = c2 - 9.35; if (ding > 0 && ding < 0.7) { Q.x += ring(ding, 6, 6) * 16; Q.r[2] += ring(ding, 5, 6) * 0.05 }
    if (press > 0) lit.touch = press; if (holdL1 > 0) lit.L1 = holdL1; if (tapDown > 0) lit.down = tapDown; if (pull > 0) lit.R2 = pull

    // ── 往下飞：线先绷紧，断了，手柄翻一个跟头，经过「真无线」，停到第一节 ──
    const SNAP = 0.235, taut = part(f, 0, SNAP), gone = f - SNAP
    if (f > 0 && f < 1) {
      const pulled = { ...sway(hero, 1 - taut), x: hero.x + 20, y: hero.y - (tall ? 60 : 70), r: [0.12, hero.r[1], 0.06] }
      const mid = tall ? { x: 60, y: vh * 0.24, w: 800, r: [0.4 - Math.PI * 2, 0.1, 0.16] } : { x: 570, y: 335, w: 740, r: [0.4 - Math.PI * 2, -0.25, 0.14] }
      const full = p => ({ ...p, r: [p.r[0] - Math.PI * 2, p.r[1], p.r[2]] })
      if (gone < 0) P = blend(P, pulled, taut ** 1.6)
      else P = track([[SNAP, pulled], [0.33, { x: hero.x + 90, y: hero.y + (tall ? 200 : 190), w: hero.w * 0.94, r: [-1.5, 0.3, 0.35] }], [0.5, mid], [0.62, { ...mid, y: mid.y + 26, r: [mid.r[0] + 0.05, 0.15, 0.08] }], [1, full(sway(rest))]], f)
      if (f > 0.9) P = blend(P, full(Q), part(f, 0.9, 1))
      if (gone < 0 && taut > 0.7) P.x += Math.sin(now * 38) * 3 * part(taut, 0.7, 1) // 快断了，抖
    } else if (f >= 1) P = Q
    // 第二节往后：每节报自己的姿势，两节之间转一圈飞过去；有两段特别的：潮水托着走、一头扎进水里
    const v = { vw, vh, X, Y, tall, now }, here = sections.map((sec, i) => sec.pose(clock[i + 2] ?? 0, v)), n = Math.floor(pos), g = pos - n, nearest = Math.round(pos), mine = nearest > 1 ? here[nearest - 2] : null
    let keys = lit, push = {}, style = null
    if (pos > 1) {
      const from = n === 1 ? Q : here[n - 2].pose, to = here[n - 1]?.pose ?? from
      if (g > 0 && WAVES[n]) P = surf(when(FLIGHTS[n], g), from, to, v)
      else if (g > 0 && n === 2) P = plunge(when(FLIGHTS[n], g), from, to, v)
      else if (g > 0) {
        const turn = n % 2 ? [0, Math.PI * 2, 0] : [-Math.PI * 2, 0, 0], full = { ...to, r: to.r.map((a, i) => a + turn[i]) }
        P = track([[0, from], [0.5, { x: (from.x + to.x) / 2, y: (tall ? 0.1 : 0.04) * vh, w: Math.min(from.w, to.w) * 0.86, r: from.r.map((a, i) => (a + full.r[i]) / 2 + (i === 2 ? 0.35 * (n % 2 ? 1 : -1) : 0)) }], [1, full]], g)
      } else P = from
      if (mine) { keys = mine.lit ?? {}; push = away ? {} : mine.push ?? {}; style = away ? null : mine.style ?? null }
    }
    const groundOf = at => at < 0.3 ? BLUE : at < 0.8 ? ACID : at < 2 ? VIOLET : here[at - 2].ground ?? BASE[at]

    const colY = P.y + cam + Y
    let world = mix(mix(hit > 0.1 ? BLUE : GREY, ACID, part(colY / vh, 0.92, 1.1)), VIOLET, part(colY / vh, 2.12, 2.3))
    BASE.forEach((c, n) => { const at = pageAt(n) - (n === 3 ? SURFACE - 0.06 : 0.19), k = part(colY / vh, at - 0.09, at + 0.09); if (k > 0) world = mix(world, groundOf(n), k) })
    const paper = pale(world) && world !== ACID
    const breathe = 0.55 + 0.45 * Math.sin(now * 2), lamp = pos > 1.5 ? mine?.lamp ?? mix('#1b3fae', '#4f9bff', breathe) : f > 0.9 ? mix('#1b3fae', c1 > 1 && c1 < 4.45 ? ACID : '#4f9bff', c1 > 1 && c1 < 4.45 ? 0.25 + 0.75 * talking : breathe) : hit > 0 ? ACID : '#5a6070'
    pad.look({ tint: world === ACID ? '#a9d400' : paper ? '#6f86c9' : world === INK ? '#3b4c9c' : world, lamp, style }); pad.pad(P, keys, push)
    const deep = hit > -0.42

    // ── 潮水 ──
    tide.clear()
    const wash = WAVES[n] && g > 0 ? [n, when(FLIGHTS[n], g)] : WAVES[n - 1] && g === 0 && (age[n] ?? 9) < 1 ? [n - 1, FLIGHTS[n - 1].at(-1)[0] + age[n]] : null // 到了以后浪尾还没走完
    canvas.style.zIndex = wash || n === 2 && g > 0 ? 1 : '' // 潮水盖住一切，字也盖住
    if (wash) tide.show('wave', wash[1], { tall, k: Math.max(vw / (tall ? 1080 : 1600), vh / (tall ? 1920 : 900)), ...WAVES[wash[0]] })
    if (n === 2 && g > 0 || n === 3 && g === 0 && (age[3] ?? 0) < 1.6) { const t = (n === 2 ? when(FLIGHTS[2], g) : FLIGHTS[2].at(-1)[0] + (age[3] ?? 0)) - 0.6, sea = (pageAt(3) - SURFACE) * vh - cam - Y; tide.show('dive', Math.max(0, t), { tall, y: sea, k: vh / (tall ? 1920 : 900), ...POOL, drop: (_, i) => 1 - inn(part(t, 2.65 + i % 6 * 0.06, 2.9 + i % 6 * 0.06)) }) }
    sections.forEach((sec, i) => { if (i + 2 === nearest && sec.crowd) sec.crowd(clock[i + 2] ?? 0, v, P, pageAt(i + 2) * vh - cam) })
    pad.render(deep ? { x: 30 * P.w / 900, y: 34 * P.w / 900, color: style?.shadow ?? (paper ? mix(world, '#5a5f7a', 0.28) : world === INK ? '#03050f' : mix(world, '#02040c', world === ACID ? 0.92 : 0.5)) } : null)
    const kick = nearest > 1 ? mine.kick ?? 0 : nearest === 1 && f >= 1 ? ring(c1 - GUARD.sent, 3, 6) + ring(after(c1) - 9.35, 9, 7) * 0.7 : ring(hit - 0.02, 2.4, 4)
    field({ cam, X, Y, vh, tall, now, ground: groundOf, kick, P, hide: hit < 0.3 })

    // ── 线 ──
    const cable = wire.querySelector('#cable'), plug = wire.querySelector('#plug'), showWire = c0 > HIT - 0.3 && f < 0.6; wire.style.display = showWire ? '' : 'none'
    if (showWire) {
      const from = [hero.x + (tall ? 120 : 210), -Y - vh * 0.2 - cam * 0.72], [px, py] = pad.at('port'), k = gone <= 0 ? 0 : both(part(gone, -0.03, 0.2)) ** 1.2, end = [lerp(px, from[0] - 60, k), lerp(py, from[1] - 60, k)]
      const slack = gone <= 0 ? (1 - taut) ** 1.4 * 150 * Math.min(1, part(hit, -0.3, 0.6)) + 4 : 60 * Math.sin(k * 9) * (1 - k), n = 40, pts = []
      for (let i = 0; i <= n; i++) { const s = i / n, env = Math.sin(s * Math.PI); pts.push([lerp(from[0], end[0], s) + env * Math.sin(s * Math.PI * 2 + 0.5 + Math.sin(now * 0.9) * 0.25) * slack + (gone > 0 ? env * Math.sin(s * 14 + k * 20) * 46 * (1 - k) : 0), lerp(from[1], end[1], s)]) }
      cable.setAttribute('d', 'M' + pts.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L')); cable.setAttribute('stroke', hit > 0.1 ? '#06122e' : '#5a6070'); cable.setAttribute('stroke-width', 22 - 6 * taut * (gone < 0 ? 1 : 0))
      const burst = part(gone, 0, 0.075), spark = wire.querySelector('#spark'); spark.style.display = burst > 0 && burst < 1 ? '' : 'none' // 断开那一下
      spark.setAttribute('d', Array.from({ length: 7 }, (_, i) => { const t = -Math.PI * (0.08 + 0.14 * i), r0 = 60 + 150 * out(burst), r1 = r0 + 90 * (1 - burst); return `M${px + Math.cos(t) * r0} ${py + Math.sin(t) * r0}L${px + Math.cos(t) * r1} ${py + Math.sin(t) * r1}` }).join(''))
      const [q0, q1] = [pts[n - 2], pts[n]]; plug.setAttribute('transform', `translate(${q1[0].toFixed(1)} ${q1[1].toFixed(1)}) rotate(${(Math.atan2(q1[1] - q0[1], q1[0] - q0[0]) * 180 / Math.PI - 90).toFixed(1)})`); plug.style.display = gone > 0 ? '' : 'none'
    }

    // ── 真无线 ──
    const wy = 1.27 * vh - vh * (tall ? 0.2 : 0.3) - cam, seen = f > 0.05 && f < 0.98, giant = fit(COPY.wireless, 420, vw - (tall ? 80 : 130)); wireless.style.fontSize = giant + 'px'; wirelessSub.style.fontSize = fit(COPY.wirelessSub, 40, vw - 140, 500) + 'px'
    put(wireless, tall ? -X + 40 : -X + 60, wy - 0.0 * vh, 1, 0, seen ? 1 : 0); put(wirelessSub, tall ? -X + 60 : -X + 92, wy + giant * 1.2, 1, 0, seen ? 1 : 0)
    arcPaths.forEach((p, i) => { // 没有线了，中间是一圈圈往外走的弧
      const side = i < 3 ? -1 : 1, n = i % 3, k = part(f, SNAP + 0.1, SNAP + 0.2) * (1 - part(f, 0.68, 0.8)), beat = (now * 0.9 + n / 3) % 1, r = P.w * (0.6 + 0.3 * beat), half = 0.34
      p.setAttribute('d', `M${P.x + side * r * Math.cos(half)} ${P.y - r * Math.sin(half)}A${r} ${r} 0 0 ${side > 0 ? 1 : 0} ${P.x + side * r * Math.cos(half)} ${P.y + r * Math.sin(half)}`); p.setAttribute('stroke-width', (30 * k * Math.sin(beat * Math.PI)).toFixed(1)); p.style.display = k > 0.01 ? '' : 'none'
    })

    // ── 第一节：开口就好 ──
    const ty = PAGES * vh - cam, onTalk = f > 0.6 && pos < 1.98, big = fit(COPY.talk, tall ? 196 : 172, tall ? vw - 130 : 1180), small = tall ? 60 : 62, shrink = both(part(c1, 0.75, 1.2)), leave = part(c2, 4.95, 5.35), again = c2 - 11, tx = tall ? -X + 60 : -X + 84
    const size = again > 0 ? big : lerp(big, small, shrink)
    rise(talk, again > 0 ? again : 9, tx, -Y + (tall ? 130 : 96) + ty, size, onTalk ? 1 : 0, again > 0 ? 0 : leave)
    put(talkSub, tx + 6, -Y + (tall ? 170 : 130) + big * 1.2 + ty, 1, 0, onTalk ? Math.max(1 - part(c1, 0.5, 0.75), part(c2, 11.4, 11.7)) : 0)

    const at = pad.at('touch'), charSize = Math.min(...COPY.said.map(t => fit(t, tall ? 104 : 102, tall ? vw - 130 : X * 0.95))), sx = tx, sy = -Y + (tall ? 290 : 262) + ty, barY = -Y + (tall ? 90 : 70) + ty
    const rowEms = shoutWide.reduce((a, b) => a + b + 0.3, 0), room = vw - 2 * (tall ? 60 : 84) - 62, barSize = tall ? Math.min(40, room / Math.max(barWide, rowEms)) : Math.min(38, room / (barWide + 0.6 + rowEms)), barH = tall ? 142 : 72, total = said.length, gone1 = inn(part(c2, 10.5, 10.9)), flown = c2 < 11
    said.forEach(({ n, r, i, x: ax }, k) => { // 字从触控板里游出来：起步轻，中间甩出一道弧，落下时晃一晃，还会碰一下旁边的字；发出去时一个接一个蹿进那一条
      const t = c1 - SPOKEN[k], home = [sx + ax * charSize, sy + (r * 1.32 + 0.5) * charSize], from = [at[0] + (pad.hash(k + 20) - 0.5) * P.w * 0.22, at[1] + (pad.hash(k + 40) - 0.5) * P.w * 0.05]
      const high = r ? -(60 + 90 * pad.hash(k + 60)) : (tall ? 90 : 150) + 130 * pad.hash(k + 60) // 第一行从上面绕，第二行从下面绕，不从写好的字上压过去
      const path = t => { const e = spring(t, 8.6, 5.2), up = Math.sin(Math.PI * clamp(e)); return [lerp(from[0], home[0], e) + up * 60 * (pad.hash(k + 80) - 0.3), lerp(from[1], home[1], e) - up * high] }
      let [x, y] = path(t), s = 0.12 + 0.88 * spring(t, 8, 8), turn = (k % 2 ? -1 : 1) * (0.35 + 0.35 * pad.hash(k + 9)) * Math.exp(-5.4 * Math.max(0, t)) * Math.cos(9 * t)
      const [bx, by] = path(t - 0.02), speed = t > 0.02 ? Math.hypot(x - bx, y - by) / 0.02 : 0; let dir = Math.atan2(y - by, x - bx), stretch = 1 + Math.min(0.2, speed / 16000)
      const next = said[k + 1]; if (next && next.r === r) { const bump = knock(c1 - SPOKEN[k + 1] - 0.4); x -= bump * 6; turn -= bump * 0.09 } // 右边落下来一个，挤我一下
      if (c1 > SPOKEN[k] + 0.45) y += Math.sin(c1 * 5.2 - k * 0.55) * 5 * talking * press // 还在说，已经落好的跟着声音起伏
      if (strain > 0 && fired < 0) { x -= strain * (10 + ax * 3.4); turn -= strain * 0.05; dir = 0; stretch = 1 - 0.07 * strain } // R2 顶着墙，字往后缩，蓄着
      const q = fired - k * 0.15 / total, go = spring(q, 9, 5.5), tox = tx + 31 + spots[k] * barSize, toy = barY + 36 // 压穿了才放出去
      if (q > 0) { x = lerp(x, tox, go); y = lerp(y, toy, go) - Math.sin(Math.PI * clamp(go)) * 60; s = lerp(s, barSize / charSize, go); turn = 0.3 * Math.sin(Math.PI * clamp(go)); dir = -Math.PI / 2; stretch = 1 + 0.35 * Math.sin(Math.PI * clamp(go)) }
      n.style.fontSize = charSize + 'px'; n.style.color = mix(ACID, '#ffffff', part(t, 0.3, 0.7))
      putGlyph(n, x, y - gone1 * 260, charSize, s, turn, dir, stretch, t > 0 && flown)
    })
    // 说到兴头上喊出来的：从触控板里砸出来，歪着贴在各处；一松手，它们缩成一行跟在后面，发送时一起蹿进那一条
    const spotsAt = tall ? [[20, -0.155, 122, -5], [-300, -0.068, 116, 4], [300, -0.052, 132, -7], [60, 0.02, 108, 3]] : [[vw * 0.255, -0.37, 122, -5], [-X * 0.5, 0.17, 124, 4], [X * 0.1, 0.33, 142, -7], [-X * 0.56, 0.385, 92, -3]], foldSize = Math.min(tall ? 44 : 40, (tall ? vw - 130 : X * 0.98) / rowEms)
    if (tall) for (const i of [1, 2]) spotsAt[i][2] = Math.min(spotsAt[i][2], (vw - 40) / (shoutWide[1] + shoutWide[2])) // 竖屏这两句并排
    const foldY = sy + 2.64 * charSize + 34; let ex = 0
    shouts.forEach((n, i) => {
      const t = c1 - SHOUTED[i], [px0, py, big, tilt] = spotsAt[i], w = shoutWide[i], edge = X - w * big / 2 - 16, px = tall ? clamp(px0, -edge, edge) : px0, q = spring(c1 - FOLD - i * 0.06, 9, 7), go = spring(fired - 0.1 - i * 0.04, 9, 5.5), x0 = ex; ex += w + 0.3
      const grow = t < 0 ? 0 : 1 + 0.9 * (1 - out(part(t, 0, 0.13))) + ring(t - 0.12, 4.5, 8) * 0.09, fly = out(part(t, 0, 0.13)), later = SHOUTED[i + 1] ? knock(c1 - SHOUTED[i + 1]) : 0 // 后一句砸下来，前一句跟着一跳
      let x = lerp(at[0], px, fly), y = lerp(at[1], py * vh + ty, fly) - later * 16, size = big * grow, turn = tilt + ring(t - 0.12, 3.4, 6) * 5 + later * 3
      x = lerp(x, tx + (x0 + w / 2) * foldSize, q); y = lerp(y, foldY, q) - Math.sin(Math.PI * clamp(q)) * 40; size = lerp(size, foldSize, q); turn *= 1 - q
      if (strain > 0 && fired < 0) x -= strain * (10 + (x0 + w / 2) * foldSize * 0.034)
      if (go > 0) { x = lerp(x, tx + 31 + ((tall ? 0 : barWide + 0.6) + x0 + w / 2) * barSize, go); y = lerp(y, barY + (tall ? 102 : 36), go) - Math.sin(Math.PI * clamp(go)) * 50; size = lerp(size, barSize, go) }
      n.style.width = w * 100 + 'px'; put(n, x - w * 50, y - 72 - gone1 * 260, size / 100, turn, t > 0 && flown && onTalk ? 1 : 0)
    })
    bar.style.height = barH + 'px'; bar.style.width = (tall ? Math.max(barWide, rowEms) : barWide + 0.6 + rowEms - 0.3) * barSize + 62 + 'px'; put(bar, tx, barY - gone1 * 260, 1, 0, fired > 0.26 && flown ? 1 : 0); bar.style.clipPath = `inset(0 ${(100 - 100 * out(part(fired, 0.26, 0.6))).toFixed(1)}% 0 0)`

    // 三段回车保险：三块板，和手柄上亮起来的键一一对应。第三块跟着 R2 的深度走，走到中间那道墙会停住
    const gw = tall ? 300 : Math.min(226, (X * 0.94) / 3.2), gh = tall ? 128 : 112, gy = foldY + foldSize * 0.72 + (tall ? 44 : 36), lean = LEAN * gh
    const filled = [holdL1, c1 > G.down ? out(part(c1, G.down, G.down + 0.16)) : 0, pull].map(v => fired > 0 ? 1 : v)
    guards.forEach(({ n, over, notch }, i) => {
      const t = c1 - 4.5 - i * 0.07, k = spring(t, 7, 7), f1 = fired - i * 0.05, w = gw + lean, push = i === 1 ? ring(click, 9, 9) * 10 : 0, bulge = i === 2 && fired < 0 ? strain : 0
      n.style.width = w + 'px'; n.style.height = gh + 'px'; n.style.fontSize = (tall ? 50 : 42) + 'px'
      put(n, tx + i * (gw + 12) + bulge * (6 + Math.sin(c1 * 36) * 3) + (f1 > 0 ? f1 * (60 + i * 90) : 0), gy + (1 - k) * 90 + push + (f1 > 0 ? -620 * f1 + 2900 * f1 * f1 : 0), 0.7 + 0.3 * k, (1 - k) * 10 + (f1 > 0 ? f1 * (150 + i * 70) : 0), t > 0 && f1 < 0.95 && onTalk ? 1 : 0) // 发出去，三块板像弹壳一样抛掉
      clip(n, [[lean, 0], [w, 0], [w - lean, gh], [0, gh]]); const fx = filled[i] * w; clip(over, [[0, 0], [fx + lean * (1 - filled[i]) * 1, 0], [fx - lean * filled[i] * 0, gh], [0, gh]])
      if (notch) { notch.style.opacity = fired > 0 ? 0 : 1; notch.style.left = (w / 2 - 5) + 'px' }
    })
    put(guardSub, tx + 6, gy + gh + 26, 1, 0, onTalk ? Math.min(part(c1, 4.8, 5.05), 1 - part(fired, 0, 0.12)) : 0)
    rings.forEach((n, i) => { const beat = (Math.max(0, c1 - 1.1) * 1.1 + i / 5) % 1, k = c1 > 1.1 ? press : 0; n.setAttribute('cx', at[0]); n.setAttribute('cy', at[1]); n.setAttribute('r', (P.w * (0.2 + 0.95 * beat)).toFixed(1)); n.setAttribute('stroke-width', (k * Math.sin(Math.min(1, beat * 1.15) * Math.PI) * (16 + 34 * talking + 60 * loud)).toFixed(1)); n.style.display = k > 0.01 && onTalk ? '' : 'none' })

    // 登录页就是半个世界：Agent 改到哪，它变到哪
    const inK = out(part(c2, 5.35, 5.95)), offK = inn(part(c2, 10.45, 10.95)), sw = tall ? vw + 40 : vw * 0.66, sh = tall ? vh * 0.6 : vh, slide = (1 - inK + offK) * -(sw + LEAN * vh + 60)
    slab.style.display = c2 > 5.3 && c2 < 11 && onTalk ? '' : 'none'; slab.style.width = sw + 'px'; slab.style.height = sh + 'px'
    if (tall) { put(slab, -X - 20 + slide, -Y + ty); clip(slab, [[0, 0], [sw, 0], [sw, sh - LEAN * sw * 0.5], [0, sh]]) } else { put(slab, -X + slide, -Y + ty); clip(slab, [[0, 0], [sw, 0], [sw - LEAN * sh, sh], [0, sh]]) }
    const wipe = both(part(c2, 7.6, 8.25)), wx = wipe * (sw + LEAN * sh); clip(dark, [[0, 0], [wx, 0], [wx - LEAN * sh, sh], [0, sh]])
    const newButton = c2 > 8.6, bk = part(c2, 8.6, 9.0), btn = dark.querySelector('button'); btn.style.background = newButton ? '#5b8cff' : '#3b6ff5'; btn.style.color = newButton ? '#0f1117' : '#fff'; btn.style.transform = `scale(${(1 + 0.09 * Math.sin(bk * Math.PI) * (newButton ? 1 : 0)).toFixed(3)})`
    // Agent 的输出：一行顶一行
    const rowH = tall ? 62 : 58, step = AGENT.reduce((v, [t]) => v + out(part(c2, t, t + 0.18)), 0), logY = tall ? -Y + sh - 330 : Y - 60 - rowH * 3
    log.style.height = rowH * 3 + 'px'; put(log, tx + slide * 0.9 - (1 - out(part(c2, 5.98, 6.34))) * 1100, logY + ty, 1, 0, c2 > 5.98 && c2 < 11 && onTalk ? 1 : 0); log.style.width = (tall ? 900 : Math.min(860, sw - LEAN * vh - 160)) + 'px'
    logRows.forEach((n, i) => { const y = (2 - (step - 1 - i)) * rowH; put(n, 0, y, 1, 0, y > -rowH && y < rowH * 3 - 1 ? 1 : 0) })

    // 手柄轻轻震一下：武装好了一次，改好了一次
    const [dx, dy] = pad.at('down'), tick = part(click, 0, 0.42); pulse.style.display = tick > 0 && tick < 1 ? '' : 'none'; pulse.setAttribute('cx', dx); pulse.setAttribute('cy', dy); pulse.setAttribute('r', (30 + 130 * out(tick)).toFixed(1)); pulse.setAttribute('stroke-width', (22 * (1 - tick)).toFixed(1))
    buzzPaths.forEach((p, i) => { const side = i % 2 ? 1 : -1, n = i >> 1, k = ding > 0 ? Math.sin(part(ding, n * 0.09, 0.5 + n * 0.09) * Math.PI) : 0, r = P.w * (0.6 + 0.09 * n + 0.05 * part(ding, 0, 0.6)), h = 0.26
      p.setAttribute('d', `M${P.x + side * r * Math.cos(h)} ${P.y - r * Math.sin(h)}A${r} ${r} 0 0 ${side > 0 ? 1 : 0} ${P.x + side * r * Math.cos(h)} ${P.y + r * Math.sin(h)}`); p.setAttribute('stroke-width', (16 * k).toFixed(1)); p.style.display = k > 0.01 ? '' : 'none' })

    // 键名：按哪个键，标签就长在哪个键上
    const showing = press > 0.02 && c1 < SHOUTED[0] - 0.06 ? [COPY.hold, at, press, -P.w * 0.21] : null
    if (showing && onTalk) { const [text, [kx, ky], k, dy] = showing; if (tag.textContent !== text) tag.textContent = text; const tw = tag.offsetWidth; put(tag, kx - tw / 2, ky + dy - 34, 0.6 + 0.4 * pop(k), 0, 1) } else tag.style.visibility = 'hidden'

    sections.forEach((sec, i) => { const y = pageAt(i + 2) * vh - cam; sec.draw(clock[i + 2] ?? 0, v, P, y, y < vh * 1.25 && y > -vh * Math.max(1.25, (GAP[i + 2] ?? 0) - 0.1)) }) // 隔得远的那一节，底色要留到下一节盖住它为止
    return P
  }
  addEventListener('resize', resize); resize()
  return { draw, resize, LENGTH, close() { removeEventListener('resize', resize); pad.close() } }
}
