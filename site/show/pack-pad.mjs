// 把手柄模型先拆好、压小：网页一打开就要它，拆零件这种慢活不该让每个人的浏览器做一遍。
//   node pack-pad.mjs [three 所在的 node_modules]   pad.glb（2.1 MB）→ pad.bin
// 里面是拆好的零件（哪块属于哪个键、在哪）、点、法线、角色和面；怎么写的，pad-parts.js 就怎么读回来。改了 pad.glb 或 dualsense-parts.js 就重跑。
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { registerHooks } from 'node:module'
import { gzipSync } from 'node:zlib'
const here = dirname(fileURLToPath(import.meta.url)), modules = resolve(process.argv[2] ?? join(here, '../../ui/node_modules'))
registerHooks({ resolve: (name, context, next) => name === 'three' ? { url: pathToFileURL(join(modules, 'three/build/three.module.js')).href, shortCircuit: true } : name.startsWith('three/addons/') ? { url: pathToFileURL(join(modules, 'three/examples/jsm', name.slice(13))).href, shortCircuit: true } : next(name, context) })
const THREE = await import('three'), { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js'), { applyRoles, splitDualSenseIntoParts } = await import('./dualsense-parts.js'), { FINE, TURN, EDGES, RECENT, unpack } = await import('./pad-parts.js')

const file = readFileSync(join(here, 'pad.glb')), { scene } = await new GLTFLoader().parseAsync(file.buffer.slice(file.byteOffset, file.byteOffset + file.length), ''), sources = []
scene.traverse(o => { if (o.isMesh) sources.push(o) }); applyRoles(sources.map(m => m.geometry))
const { parts } = splitDualSenseIntoParts(scene); scene.updateMatrixWorld(true)
const box = new THREE.Box3().setFromObject(scene), frame = sources[0].matrixWorld
if (sources.some(m => !m.matrixWorld.equals(frame))) throw new Error('几块外壳不在同一个坐标里，合不到一起')

/** 一堆三角形：同样的点并成一个，按挨着的顺序排，写成一个个小数 */
const streams = { face: [], far: [], place: [], turn: [], role: [] }
const oct = n => { const s = Math.abs(n[0]) + Math.abs(n[1]) + Math.abs(n[2]) || 1; let x = n[0] / s, y = n[1] / s; if (n[2] < 0) [x, y] = [(1 - Math.abs(y)) * (x < 0 ? -1 : 1), (1 - Math.abs(x)) * (y < 0 ? -1 : 1)]; return [Math.round(x * TURN), Math.round(y * TURN)] }
function write(list) { // list：[几何体, …]
  const ids = new Map(), points = [], faces = []
  for (const g of list) {
    const p = g.getAttribute('position'), n = g.getAttribute('normal'), r = g.getAttribute('dsRole'), index = g.index?.array ?? Array.from({ length: p.count }, (_, i) => i)
    const point = i => { const v = [p.getX(i), p.getY(i), p.getZ(i)].map(c => Math.round(c / FINE)).concat(oct([n.getX(i), n.getY(i), n.getZ(i)]), r ? r.getX(i) : 1), key = v.join(); let id = ids.get(key); if (id == null) { ids.set(key, id = points.length); points.push(v) } return id }
    for (let i = 0; i < index.length; i += 3) { const f = [point(index[i]), point(index[i + 1]), point(index[i + 2])]; if (new Set(f).size === 3) faces.push(f) }
  }
  const beside = new Map(), edge = (a, b) => a * 65536 + b; faces.forEach((f, i) => f.forEach((a, k) => { const e = edge(f[(k + 1) % 3], a); if (!beside.has(e)) beside.set(e, []); beside.get(e).push(i) })) // 从对面那块看过来的边 → 哪块
  const done = new Uint8Array(faces.length), order = new Map(), edges = [], recent = []; let count = 0, first = 0, last = null
  const zig = v => v < 0 ? -v * 2 - 1 : v * 2
  const fresh = (id, guess) => { const v = points[id]; order.set(id, count++); for (let j = 0; j < 3; j++) streams.place.push(zig(v[j] - guess[j])); for (let j = 3; j < 5; j++) streams.turn.push(zig(v[j] - guess[j])); streams.role.push(v[5]); last = v }
  const touch = id => { recent.unshift(id); if (recent.length > RECENT) recent.pop() }
  const code = (id, guess) => { if (!order.has(id)) { fresh(id, guess()); touch(id); return 0 } const k = recent.indexOf(id); if (k >= 0) return k + 1; streams.far.push(count - 1 - order.get(id)); touch(id); return RECENT + 1 }
  for (let left = faces.length; left; left--) {
    let pick = -1, at = -1
    for (let k = 0; k < edges.length && pick < 0; k++) { const [a, b] = edges[k]; for (const i of beside.get(edge(a, b)) ?? []) if (!done[i]) { pick = i; at = k; break } }
    if (pick >= 0) {
      const [a, b, c] = edges[at], third = faces[pick].find(v => v !== a && v !== b), A = points[a], B = points[b], C = points[c]; done[pick] = 1
      streams.face.push(at * 16 + code(third, () => [0, 1, 2].map(j => A[j] + B[j] - C[j]).concat([3, 4].map(j => (A[j] + B[j]) >> 1))))
      edges.unshift([a, third, b], [third, b, a])
    } else {
      while (done[first]) first++; const f = faces[first]; done[first] = 1
      f.forEach((id, k) => streams.face.push((k ? 0 : EDGES * 16) + code(id, () => last ?? [0, 0, 0, 0, 0])))
      const [a, b, c] = f; edges.unshift([a, b, c], [b, c, a], [c, a, b])
    }
    edges.length = Math.min(edges.length, EDGES)
  }
  return { points: count, faces: faces.length }
}
const meshes = [write(sources.map(m => m.geometry))]
for (const [input, records] of parts) for (const { mesh } of records) meshes.push({ input, at: mesh.position.toArray(), ...write([mesh.geometry]), lines: mesh.children.flatMap(c => c.isLineSegments ? [[...c.geometry.getAttribute('position').array].map(v => +v.toFixed(5))] : []) .at(0) })
const plane = (list, bytes) => Buffer.concat(Array.from({ length: bytes }, (_, b) => Buffer.from(list.map(v => (v >> (b * 8)) & 255)))), apart = (list, n, bytes) => Buffer.concat(Array.from({ length: n }, (_, j) => plane(list.filter((_, i) => i % n === j), bytes)))
if (Math.max(...['place', 'turn', 'far'].map(k => streams[k].reduce((a, b) => Math.max(a, b), 0))) > 65535) throw new Error('有的数两个字节装不下')
const blocks = [Buffer.from(streams.face), plane(streams.far, 2), apart(streams.place, 3, 2), apart(streams.turn, 2, 2), Buffer.from(streams.role)]
const head = Buffer.from(JSON.stringify({ frame: frame.toArray(), size: box.getSize(new THREE.Vector3()).toArray(), mid: box.getCenter(new THREE.Vector3()).toArray(), blocks: blocks.map(b => b.length), meshes })), size = Buffer.alloc(4); size.writeUInt32LE(head.length)
const out = Buffer.concat([size, head, ...blocks]); writeFileSync(join(here, 'pad.bin'), out)
const back = unpack(out.buffer.slice(out.byteOffset, out.byteOffset + out.length)) // 读回来数一遍
if (back.meshes.reduce((n, m) => n + m.index.length / 3, 0) !== meshes.reduce((n, m) => n + m.faces, 0)) throw new Error('读回来不一样')
console.log('点', streams.role.length, '面', meshes.reduce((n, m) => n + m.faces, 0), '字节', out.length, '压缩后', gzipSync(out, { level: 9 }).length, blocks.map(b => gzipSync(b, { level: 9 }).length).join(' '))
