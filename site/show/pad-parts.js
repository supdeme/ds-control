// 把 pad.bin 读回一个个零件。写它的是 pack-pad.mjs，两边的规矩是一套：
//   面按挨着的顺序排，每块面只说"接在最近哪条边上、第三个点是新的还是刚用过的"；点和法线只写和猜的差多少。
import { bytes } from './bytes.js'
export const FINE = 1e-4, TURN = 2047 // 位置最小一格（整只手柄大约两万格宽），法线最小一格
export const EDGES = 15, RECENT = 14 // 记住最近几条边、几个点

export function unpack(buffer) {
  const size = new DataView(buffer).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, size))); let from = 4 + size
  const [face, far, place, turn, role] = head.blocks.map(n => { const b = new Uint8Array(buffer, from, n); from += n; return b }), all = role.length, zag = v => v & 1 ? -(v + 1) / 2 : v / 2
  const two = (b, n, i) => b[i] | b[i + n] << 8; let f = 0, l = 0, v = 0
  const meshes = head.meshes.map(({ points, faces, ...rest }) => {
    const P = new Int32Array(points * 3), O = new Int32Array(points * 2), position = new Float32Array(points * 3), normal = new Float32Array(points * 3), roles = new Float32Array(points), index = new Uint16Array(faces * 3)
    const edges = new Int32Array(EDGES * 3), recent = new Int32Array(RECENT); let count = 0, top = 0, late = 0 // 两个圈：最近的在前
    const edge = (a, b, c) => { top = (top + EDGES - 1) % EDGES; edges[top * 3] = a; edges[top * 3 + 1] = b; edges[top * 3 + 2] = c }, touch = id => { late = (late + RECENT - 1) % RECENT; recent[late] = id; return id }
    const third = (code, a, b, c) => { // a b 是边，c 是边那头的点；a < 0：没有边，照着上一个点猜
      if (code > RECENT) return touch(count - 1 - two(far, far.length / 2, l++))
      if (code) return recent[(late + code - 1) % RECENT]
      const id = count++, was = id - 1
      for (let j = 0; j < 3; j++) { const q = P[id * 3 + j] = (a < 0 ? id ? P[was * 3 + j] : 0 : P[a * 3 + j] + P[b * 3 + j] - P[c * 3 + j]) + zag(two(place, all, v + j * all * 2)); position[id * 3 + j] = q * FINE }
      for (let j = 0; j < 2; j++) O[id * 2 + j] = (a < 0 ? id ? O[was * 2 + j] : 0 : (O[a * 2 + j] + O[b * 2 + j]) >> 1) + zag(two(turn, all, v + j * all * 2))
      let x = O[id * 2] / TURN, y = O[id * 2 + 1] / TURN; const z = 1 - Math.abs(x) - Math.abs(y); if (z < 0) [x, y] = [(1 - Math.abs(y)) * (x < 0 ? -1 : 1), (1 - Math.abs(x)) * (y < 0 ? -1 : 1)]
      const long = Math.hypot(x, y, z); normal[id * 3] = x / long; normal[id * 3 + 1] = y / long; normal[id * 3 + 2] = z / long; roles[id] = role[v++]; return touch(id)
    }
    for (let i = 0; i < faces; i++) {
      const code = face[f++], at = code >> 4; let a, b, c
      if (at < EDGES) { const e = (top + at) % EDGES * 3; a = edges[e]; b = edges[e + 1]; const o = edges[e + 2]; c = third(code & 15, a, b, o); edge(c, b, a); edge(a, c, b); index.set([b, a, c], i * 3) }
      else { a = third(code & 15, -1); b = third(face[f++], -1); c = third(face[f++], -1); edge(c, a, b); edge(b, c, a); edge(a, b, c); index.set([a, b, c], i * 3) }
    }
    return { ...rest, position, normal, roles, index }
  })
  return { frame: head.frame, size: head.size, mid: head.mid, meshes }
}
let pad = null
/** 只取一次、只读一次：舞台和最底下那座塔各有一只手柄，换语言又搭一次 */
export const padParts = () => pad ??= bytes('pad.bin').then(unpack).catch(error => { pad = null; throw error })
