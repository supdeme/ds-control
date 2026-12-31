// 版本迭代：放在网页最底下，自己循环，不进宣传片。每个版本一块板，真截图砸下来往上叠，越来越快，左边的版本号跟着往上走；
// 叠完，手柄从天上正着砸下来，一路把整座塔击碎，再浮起来飘一会儿；然后它飞走，第一块板又落下来。
// 画面只由 draw(t) 决定，t 是循环里的第几秒；0 和 LOOP 是同一帧。
import { COPY } from './score.js'
import { PAGES, NOW } from './pages.js'
import { createPad } from './pad.js'
import { createGlyphs, TOWER, CLEAR } from './glyphs.js'
import { INK, ACID, ALERT, clamp, lerp, part, out, inn, both, ring, spring, blend, el, put, line, rise } from './kit.js'

const N = PAGES.length, W = 800, H = 500, THICK = 15, LOOSE = 62, TIGHT = 24 // 板的大小、厚度；叠的时候每层隔多远，拉远看整座塔的时候隔多远
const AX = [0.66, 0.25], AY = [-0.6, 0.27] // 平放以后，截图的横边和竖边在画面上往哪走
const drops = []; for (let k = 0, t = 0.8, gap = 0.78; k < N; k++) { drops.push(t); gap = Math.max(0.085, gap * 0.87); t += gap }
const LAST = drops[N - 1], HIT = LAST + 1.05, FALL = 0.34, THROUGH = 0.2, GO = HIT + 4.1 // HIT 碰到塔顶，THROUGH 秒穿到底，GO 飞走
export const LOOP = GO + 1.2
const STEPS = [[-9, '0.0.0', 0], ...PAGES.map((p, k) => [drops[k], p.version, p.count]), [HIT, NOW.version, NOW.count], [GO + 0.35, '0.0.0', 0]] // 左边的数字：第几秒，变成哪个版本、多少次提交
const hash = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s) }
// 一块板碎成四大片：从中间的裂点裂到四条边上
const SHARDS = Array.from({ length: N * 4 }, (_, n) => {
  const k = n >> 2, i = n % 4, h = j => (hash(k * 13 + j) - 0.5), edge = [[h(1) * 420, -H / 2], [W / 2, h(2) * 260], [h(3) * 420, H / 2], [-W / 2, h(4) * 260]], corner = [[-W / 2, -H / 2], [W / 2, -H / 2], [W / 2, H / 2], [-W / 2, H / 2]]
  const pts = [[h(5) * 200, h(6) * 130], edge[(i + 3) % 4], corner[i], edge[i]]
  return { k, pts, heart: [0, 1].map(j => pts.reduce((a, p) => a + p[j], 0) / 4), front: hash(n + 300) > 0.8, r: j => hash(n * 7 + j) }
})

export async function createTower(root, { pages = './pages/', model = './pad.glb' } = {}) {
  root.classList.add('stage')
  const behind = el('div', 'layer', root), field = createGlyphs(behind, () => 0, TOWER, CLEAR)
  const canvas = el('canvas', '', root), middle = el('canvas', '', root), over = el('canvas', '', root), layer = el('div', 'layer', root), pad = await createPad(middle, model), pens = [canvas, over].map(c => c.getContext('2d'))
  const load = src => new Promise((ok, no) => { const m = new Image(); m.onload = () => ok(m); m.onerror = no; m.src = src })
  const sheet = (w, h, paint) => { const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d')); return c }
  const small = m => { const a = sheet(400, 250, g => { g.imageSmoothingQuality = 'high'; g.drawImage(m, 0, 0, 400, 250) }); return [m, a, sheet(200, 125, g => { g.imageSmoothingQuality = 'high'; g.drawImage(a, 0, 0, 200, 125) })] } // 缩小了看不闪
  const terminal = p => sheet(W, H, g => { g.fillStyle = INK; g.fillRect(0, 0, W, H); g.textBaseline = 'middle'; g.font = '700 30px Code'; g.fillStyle = ACID; g.fillText('$ ' + p.run, 34, 50); g.font = '700 18px Code, Hei'; g.fillStyle = '#c9d3f2'; p.out.forEach((l, i) => g.fillText(l.trim(), 34, 102 + i * 30)) })
  const art = (await Promise.all(PAGES.map(p => p.file ? load(pages + p.file) : terminal(p)))).map(small), skins = art.map(a => pens.map(g => { const q = g.createPattern(a[1], 'repeat'); q.setTransform(new DOMMatrix([2, 0, 0, 2, -W / 2, -H / 2])); return q })) // 碎片身上还是那张截图
  const night = art.map(a => { const d = a[2].getContext('2d').getImageData(0, 0, 200, 125).data; let sum = 0; for (let i = 0; i < d.length; i += 40) sum += d[i] + d[i + 1] + d[i + 2]; return sum / (d.length / 40) < 240 }) // 深色的版本，板边也用深色
  let words = []; const say = () => { words.forEach(l => l.box.remove()); words = COPY.tower.map(t => line(layer, 'title ink', t)) }; say() // 换了语言，网页再叫一次 say
  const wheel = el('div', 'count', layer), unit = el('div', 'unit', layer), digits = Array.from({ length: 5 }, () => { const n = el('i', '', wheel); return { n, was: el('s', '', n), is: el('s', '', n) } })
  let vw, vh, u, dpr, tall
  const resize = () => { const w = root.clientWidth, h = root.clientHeight; dpr = Math.min(2, devicePixelRatio || 1); tall = h > w * 1.05; u = tall ? w / 1080 : Math.min(w / 1600, h / 900); vw = w / u; vh = h / u; for (const c of [canvas, over]) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr) } for (const l of [behind, layer]) l.style.transform = `translate(${w / 2}px,${h / 2}px) scale(${u})`; pad.resize(vw, vh, u * dpr) }

  function draw(t) {
    if (!vw) return
    const X = vw / 2, Y = vh / 2, slam = t - HIT, up = t < HIT + 1, landed = up ? drops.reduce((n, d) => n + (t >= d ? 1 : 0), 0) : 0, soft = up ? drops.reduce((n, d) => n + both(part(t, d - 0.16, d + 0.34)), 0) : 0 // 镜头跟的是磨圆了的层数
    const far = both(part(t, LAST + 0.1, LAST + 0.75)) * (1 - both(part(t, GO + 0.2, LOOP - 0.1))), step = lerp(LOOSE, TIGHT, far), shake = ring(slam, 4, 5)
    const cx = tall ? 0 : X * 0.47, near = tall ? 0.98 : 0.86, wide = Math.min((tall ? vh * 0.52 : vh - 190) / (N * TIGHT + 560), 1)
    const zoom = lerp(lerp(near, near * 0.86, up ? part(landed, 4, 20) : 0), wide, far), topAt = lerp(tall ? Y * 0.46 : 120, 0, far)
    // 世界坐标：第一块板的中心是原点，往上是负。topAt 是最上面那块板在画面里的高度
    const follow = -(Math.max(1, soft) - 1) * step, floorAt = tall ? Y - 210 : Y - 130, base = lerp(topAt - follow * zoom, floorAt, far) + shake * 26, k0 = u * dpr
    for (const g of pens) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, canvas.width, canvas.height) }
    const ctx = pens[0], set = (g, a, b, c, d, e, f) => g.setTransform(a * k0, b * k0, c * k0, d * k0, (e + X) * k0, (f + Y) * k0)
    // 地面：一大块斜的影子
    const ground = (x, y) => [cx + zoom * (x * AX[0] + y * AY[0]), base + zoom * (THICK + x * AX[1] + y * AY[1])], shade = part(t, drops[0] - 0.1, drops[0] + 0.05) * (1 - part(slam, 0.1, 0.5))
    if (shade > 0) { const grow = out(shade); set(ctx, 1, 0, 0, 1, 0, 0); ctx.fillStyle = '#d93412'; ctx.beginPath(); [[-W / 2, -H / 2], [lerp(W / 2, W * 3, grow), -H / 2], [lerp(W / 2, W * 3, grow), H / 2], [-W / 2, H / 2]].forEach((p, i) => ctx[i ? 'lineTo' : 'moveTo'](...ground(...p))); ctx.fill() }
    const burst = k => HIT + (N - 1 - k) / N * THROUGH // 手柄从上往下穿，第 k 块什么时候碎
    for (let k = 0; k < N; k++) {
      const d = drops[k], wait = k ? d - drops[k - 1] : 1, slow = part(wait, 0.25, 0.6), air = Math.min(0.62, 0.2 + wait * 0.62), f = part(t, d - air, d); if (f <= 0) break
      if (t >= burst(k)) continue
      let y = -k * step
      for (let j = Math.max(k + 1, landed - 3); j < landed; j++) y += ring(t - drops[j], 4.5, 9) * 26 * Math.exp(-(j - k) * 0.34) // 上面砸下来一块，下面跟着沉一下
      // 掉下来：先正对着你，让你看清是哪一版，再翻平砸下去
      const flat = inn(f), lay = both(part(f, lerp(0.3, 0.55, slow), 1)), sky = tall ? 380 : 760, hover = lerp(1060, tall ? 310 : 390, out(part(f, 0, 0.4))) * (1 - inn(part(f, 0.52, 1))), high = lerp((1 - flat) * sky, hover, slow), px = (1 - flat) * lerp(tall ? 1000 : k % 2 ? 90 : -70, k % 2 ? 90 : 40, slow), face = 0.98
      const m = [lerp(face, AX[0], lay), lerp(k % 2 ? 0.05 : -0.05, AX[1], lay), lerp(0, AY[0], lay), lerp(face, AY[1], lay)].map(v => v * zoom), ox = cx + px * zoom, oy = base + (y - high) * zoom
      if (oy < -Y - 520 * zoom || oy > Y + 520 * zoom) continue
      const at = (x, yy, z = 0) => [ox + m[0] * x + m[2] * yy, oy + m[1] * x + m[3] * yy + z * zoom],  face4 = (pts, c) => { set(ctx, 1, 0, 0, 1, 0, 0); ctx.fillStyle = c; ctx.beginPath(); pts.forEach((p, i) => ctx[i ? 'lineTo' : 'moveTo'](...p)); ctx.fill() }
      const th = THICK * lay
      face4([at(-W / 2, H / 2), at(W / 2, H / 2), at(W / 2, H / 2, th), at(-W / 2, H / 2, th)], night[k] ? '#39457a' : '#ffffff'); face4([at(W / 2, H / 2), at(W / 2, -H / 2), at(W / 2, -H / 2, th), at(W / 2, H / 2, th)], night[k] ? '#1c2650' : '#a9b8e6')
      const size = Math.hypot(m[0], m[1]) * k0, img = art[k][size > 0.62 ? 0 : size > 0.3 ? 1 : 2]
      set(ctx, m[0], m[1], m[2], m[3], ox, oy); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(img, -W / 2, -H / 2, W, H)
      if (k < landed - 1 && t < HIT) { ctx.fillStyle = 'rgba(11,16,38,.16)'; ctx.fillRect(-W / 2, -H / 2, W, H) } // 被盖住的那些压暗一点，最上面那块最亮
    }
    // 击碎：每块板裂成四片，翻着往外飞，有几片从手柄前面飞过去
    if (slam > 0 && slam < 2.4) for (const { k, pts, heart, front, r } of SHARDS) {
      const a = t - burst(k); if (a <= 0) continue
      const push = 1 - Math.exp(-2.6 * a), face = (1 - Math.exp(-5 * a)) * 0.75, m = [lerp(AX[0], 0.9, face), lerp(AX[1], 0, face), lerp(AY[0], 0, face), lerp(AY[1], 0.9, face)].map(v => v * zoom * (1 + (front ? 1.1 : 0.25) * push)) // 飞起来的同时转过来对着你
      const dx = zoom * (AX[0] * heart[0] + AY[0] * heart[1]), dy = zoom * (AX[1] * heart[0] + AY[1] * heart[1]), side = dx * 6 + (r(1) - 0.5) * 1100
      const x = cx + dx + side * (side < 0 && !tall ? 0.6 : 1) * push, y = base - k * step * zoom + dy + (dy * 4 - 240 - 640 * r(2)) * push + 950 * a * a; if (y > Y + 400) continue
      const g = pens[+front], spin = (r(3) - 0.5) * 7 * a, fold = 0.68 + 0.32 * Math.cos(r(4) * 9 * a), c = Math.cos(spin), q = Math.sin(spin)
      set(g, c * m[0] - q * m[1], q * m[0] + c * m[1], (c * m[2] - q * m[3]) * fold, (q * m[2] + c * m[3]) * fold, x, y); g.translate(-heart[0], -heart[1]); g.fillStyle = skins[k][+front]; g.beginPath(); pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p)); g.fill()
    }
    // 手柄：正着砸下来，穿到底，弹起来浮着；蹲一下，往上飞走
    const topY = floorAt - (N - 1) * TIGHT * wide, float = { x: cx, y: (tall ? vh * 0.12 : -10) + Math.sin(slam * 1.5) * 16, w: tall ? 760 : 640, r: [0.42 + Math.sin(slam * 0.9) * 0.05, -0.18 + Math.sin(slam * 1.1) * 0.16, 0.06 + Math.sin(slam * 0.7) * 0.04] }, dive = { x: cx, y: lerp(-Y - 500, topY - 130, inn(part(slam, -FALL, 0))), w: float.w * 0.9, r: [0.3, -0.1, 0] }
    let P = { ...dive, w: slam > -FALL ? dive.w : 0 }; if (slam > 0) { P = { ...dive, y: lerp(topY - 130, floorAt - 170, part(slam, 0, THROUGH)) }; const rest = slam - THROUGH; if (rest > 0) { P = blend(P, float, rest > 1.6 ? 1 : spring(rest, 4.4, 3.6)); P.w *= 1 + ring(rest, 2.6, 6) * 0.08 } }
    const crouch = both(part(t, GO - 0.28, GO)), away = t - GO; if (crouch > 0) { P.y += crouch * 46; P.r[0] += crouch * 0.16 } if (away > 0) { P.y -= 3200 * away * away + 260 * away; P.r[0] -= away * 0.7; if (P.y < -Y - 700) P.w = 0 }
    const beat = Math.max(0, ring(slam, 3, 5)); pad.caps({ show: false }); pad.look({ tint: ALERT, lamp: slam > 0 ? ACID : '#4f9bff' }); pad.pad(P); pad.render({ x: 30 * P.w / 900, y: 34 * P.w / 900, color: '#b32a0e' })
    field({ cam: 0, X, Y, vh, tall, now: LOOP * 0.3 * (1 - Math.cos(t / LOOP * Math.PI * 2)), ground: () => ALERT, kick: beat, P: { ...P, y: P.w ? P.y : 0 } }) // 来回各走一遍，首尾接得上

    // 版本号和提交次数
    const now = STEPS.findLastIndex(([at]) => t >= at), [since, , total] = STEPS[now], from = STEPS[now - 1]?.[2] ?? 0, tx = tall ? -X + 60 : -X + 84, big = tall ? 330 : 330, ny = tall ? -Y + 300 : -40, cell = big * 0.47, dot = big * 0.24
    let x = 0; digits.forEach(({ n, was, is }, i) => { let e = now; while (e > 0 && STEPS[e][1][i] === STEPS[e - 1][1][i]) e--; const [t0, v] = STEPS[e], old = STEPS[e - 1]?.[1][i] ?? v[i], k = e ? spring(t - t0, 12, 8) : 1, w = i % 2 ? dot : cell; if (is.textContent !== v[i]) is.textContent = v[i]; if (was.textContent !== old) was.textContent = old; n.style.width = w + 'px'; n.style.left = x + 'px'; x += w; is.style.transform = `translateY(${((1 - k) * 100).toFixed(2)}%)`; was.style.transform = `translateY(${(-k * 100).toFixed(2)}%)`; was.style.visibility = k < 0.999 && old !== v[i] ? 'visible' : 'hidden' }) // 哪一位变了，哪一位往上翻一格
    wheel.style.fontSize = big + 'px'; wheel.style.width = x + 'px'; wheel.style.height = big + 'px'; put(wheel, tx - 10, ny + ring(t - since, 4, 10) * 12 + beat * 30, 1)
    const shown = Math.round(lerp(from, total, out(part(t - since, 0, now === STEPS.length - 1 ? 0.8 : 0.45)))).toLocaleString('en-US') + ' ' + COPY.commits; if (unit.textContent !== shown) unit.textContent = shown; unit.style.fontSize = (tall ? 64 : 60) + 'px'; put(unit, tx, ny + big * 1.04, 1)
    const ws = tall ? (COPY.tower.join('').length > 14 ? 72 : 88) : 84; words.forEach((l, i) => rise(l, 9, tx, tall ? -Y + 120 : -Y + 96 + i * ws * 1.2, ws)); if (tall) put(words[1].box, tx + words[0].box.offsetWidth, -Y + 120, 1)
  }
  new ResizeObserver(resize).observe(root); resize()
  return { draw, resize, say, LOOP, still: HIT + 2.5 }
}
