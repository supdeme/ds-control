// 潮水：成群的立体图形，轨迹是 tide.mjs 算好的多体动力学，这里只按时间摆出来，和主手柄同一个场景、同一套平涂。
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { GLYPHS } from './glyph-data.js'
import { bytes } from './bytes.js'
import { clamp } from './kit.js'
import { SPIN } from './smash.js'

const MOST = 90, clips = {}, coming = {} // 取过的轨迹留着，换语言又搭一次时不再取
/** 一段轨迹：砸键盘、下潜、潮水；h 横屏，v 竖屏 */
const clip = key => coming[key] ??= bytes(`tide/${key.slice(0, -1)}-${key.at(-1)}.bin`).then(buf => { const n = new DataView(buf).getUint32(0, true); clips[key] = { ...JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), data: new DataView(buf, 4 + n) } }).catch(error => { delete coming[key]; throw error })
const path = (pts, hole) => { const s = new THREE.Shape(pts.map(p => new THREE.Vector2(...p))); if (hole) s.holes.push(new THREE.Path(hole.map(p => new THREE.Vector2(...p)))); return s }
const round = (n, R, a = 0) => Array.from({ length: n }, (_, i) => [Math.cos(a + i / n * Math.PI * 2) * R, Math.sin(a + i / n * Math.PI * 2) * R])
const solid = (shape, depth = 0.5) => { const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 2, curveSegments: 1 }); g.translate(0, 0, -depth / 2); g.deleteAttribute('uv'); return g }
const FORMS = () => {
  const c = 0.27, a = 0.98, cross = [[a, a - 2 * c + 0.0], [a, a], [a - 2 * c, a], [0, 2 * c], [-a + 2 * c, a], [-a, a], [-a, a - 2 * c], [-2 * c, 0], [-a, -a + 2 * c], [-a, -a], [-a + 2 * c, -a], [0, -2 * c], [a - 2 * c, -a], [a, -a], [a, -a + 2 * c], [2 * c, 0]].map(([x, y]) => [x * 0.95, y * 0.95])
  return [solid(path(round(3, 1.26, Math.PI / 2), round(3, 0.44, Math.PI / 2))), solid(path(round(40, 1.0), round(40, 0.44))), solid(path(round(4, 1.36, Math.PI / 4), round(4, 0.62, Math.PI / 4))), solid(path(cross)), (() => { const g = new RoundedBoxGeometry(1.9, 1.9, 0.85, 4, 0.2); g.deleteAttribute('uv'); return g })()]
}
const TOON = `float d = dot(normalize(vN), normalize(vec3(-0.42, 0.72, 0.56))), w = fwidth(d) * 0.75 + 0.004;
  float hi = smoothstep(0.42 - w, 0.42 + w, d), mid = smoothstep(-0.02 - w, -0.02 + w, d);`

/** 开场只等砸键盘那一段（tall：先要哪个方向的）；别的接着取，都到齐了 rest 才算完 */
export async function createTide(scene, shared, tall) {
  const first = clip('smash' + (tall ? 'v' : 'h'))

  // 图标印在方块的两面：先画成一张 4×4 的图
  const cells = 4, sheet = document.createElement('canvas'), pen = sheet.getContext('2d'); sheet.width = sheet.height = 1024; const atlas = new THREE.CanvasTexture(sheet); atlas.flipY = false; atlas.anisotropy = 4; let printed = null
  const stamps = new Map(Object.entries(GLYPHS)), images = new Map()
  await Promise.all([...stamps].map(([name, art]) => new Promise(done => { const img = new Image(); img.onload = img.onerror = done; img.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="-4.5 -4.5 33 33" fill="none" stroke="#000" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round">${art}</svg>`); images.set(name, img) })))
  const print = names => { const key = names.join(); if (key === printed) return; printed = key; pen.clearRect(0, 0, 1024, 1024); for (let i = 0; i < cells * cells; i++) pen.drawImage(images.get(names[i % names.length]), i % cells * 256, Math.floor(i / cells) * 256, 256, 256); atlas.needsUpdate = true }

  const material = icon => new THREE.ShaderMaterial({
    uniforms: { ...shared, atlas: { value: atlas } },
    vertexShader: `attribute float cell; varying vec3 vN, vC, vO, vP; varying float vCell; void main() { vO = normal; vP = position; vCell = cell + 0.5; vC = instanceColor; vN = normalize(normalMatrix * mat3(instanceMatrix) * normal); gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform vec3 tint; uniform sampler2D atlas; varying vec3 vN, vC, vO, vP; varying float vCell; void main() { ${TOON}
      vec3 one = mix(vC * 0.82, tint, 0.14), two = mix(vC * 0.5, tint, 0.3), c = mix(two, mix(one, vC, hi), mid);
      ${icon ? `if (abs(vO.z) > 0.9) { vec2 q = vec2(vP.x * sign(vO.z), -vP.y) / 1.9 + 0.5; vec2 at = (vec2(mod(floor(vCell), 4.0), floor(vCell / 4.0)) + clamp(q, 0.02, 0.98)) / 4.0; float k = texture2D(atlas, at).a; float dark = step(0.5, dot(vC, vec3(0.3, 0.6, 0.1))); c = mix(c, mix(vec3(1.0), vec3(0.003, 0.005, 0.019), dark), k); }` : ''}
      gl_FragColor = vec4(c, 1.0);
      #include <colorspace_fragment>
    }`,
  })
  const kinds = FORMS().map((g, i) => { g.setAttribute('cell', new THREE.InstancedBufferAttribute(new Float32Array(MOST).map((_, n) => n % 16), 1)); const m = new THREE.InstancedMesh(g, material(i === 4), MOST); m.setColorAt(0, new THREE.Color(1, 1, 1)); m.frustumCulled = false; m.visible = false; scene.add(m); return m })

  let crowd = null; const lite = buf => { const view = new DataView(buf), nv = view.getUint32(0, true), nf = view.getUint32(4, true), P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), R = new Float32Array(nv), I = new Uint16Array(nf * 3)
  for (let i = 0; i < nv; i++) { const at = 8 + i * 12; for (let j = 0; j < 3; j++) { P[i * 3 + j] = view.getInt16(at + j * 2, true) / 32000; N[i * 3 + j] = view.getInt8(at + 6 + j) / 127 } R[i] = view.getUint8(at + 9) }
  for (let i = 0; i < nf * 3; i++) I[i] = view.getUint16(8 + nv * 12 + i * 2, true)
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('dsRole', new THREE.BufferAttribute(R, 1)); g.setIndex(new THREE.BufferAttribute(I, 1))
  crowd = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...shared, glow: { value: new THREE.Color('#4f9bff') } },
    vertexShader: `attribute float dsRole; varying vec3 vN; varying float vR; void main() { vN = normalize(normalMatrix * mat3(instanceMatrix) * normal); vR = dsRole; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform vec3 tint, ink, glow; varying vec3 vN; varying float vR; void main() { ${TOON}
      vec3 one = mix(vec3(0.80), tint, 0.16), two = mix(vec3(0.52), tint, 0.34), shell = mix(two, mix(one, vec3(1.0), hi), mid), dark = mix(ink * 0.55, mix(ink * 1.15, ink * 1.9 + tint * 0.05, hi), mid);
      gl_FragColor = vec4(vR < 0.5 ? shell : (vR < 1.5 ? dark : glow), 1.0);
      #include <colorspace_fragment>
    }` }), 8); crowd.frustumCulled = false; crowd.visible = false; scene.add(crowd) }
  await first; const rest = Promise.all([bytes('pad-lite.bin').then(lite), ...['smash', 'wave', 'dive'].flatMap(name => (tall ? ['v', 'h'] : ['h', 'v']).map(side => clip(name + side)))])

  const m = new THREE.Matrix4(), p = new THREE.Vector3(), p2 = new THREE.Vector3(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), s = new THREE.Vector3(), col = new THREE.Color()
  /** 第 i 个东西在第 t 秒：位置和转角（帧和帧之间补平） */
  const at = (clip, i, t) => {
    const n = clip.bodies.length, f = clamp(t * clip.fps, 0, clip.frames - 1.001), a = Math.floor(f), k = f - a, d = clip.data, get = (fr, P, Q) => { const o = (fr * n + i) * 10; P.set(d.getInt16(o, true) / 6, d.getInt16(o + 2, true) / 6, d.getInt16(o + 4, true) / 6); Q.set(d.getInt8(o + 6), d.getInt8(o + 7), d.getInt8(o + 8), d.getInt8(o + 9)).normalize() }
    get(a, p, q); get(a + 1, p2, q2); p.lerp(p2, k); q.slerp(q2, k)
  }
  return {
    rest,
    /** 砸散的键盘：第 i 个键在第 t 秒的位置和转角 */
    key(i, t, tall) {
      const clip = clips['smash' + (tall ? 'v' : 'h')] ?? clips.smashh ?? clips.smashv, n = clip.bodies, f = clamp(t * clip.fps, 0, clip.frames - 1.001), a = Math.floor(f), d = clip.data, get = (fr, P, Q) => { const o = (fr * n + i) * 14, v = j => d.getInt16(o + j * 2, true); P.set(v(0) / 6, v(1) / 6, v(2) / 6); Q.set(v(3), v(4), v(5), v(6)).normalize() }
      get(a, p, q); get(a + 1, p2, q2); q.slerp(q2, f - a); const more = t - (clip.frames - 1) / clip.fps; if (more > 0) { s.set(...SPIN(i)); const l = s.length(); q.premultiply(q2.setFromAxisAngle(s.divideScalar(l), l * more)) } // 算完的后面接着慢慢转
      return { p: p.lerp(p2, f - a), q }
    },
    clear() { kinds.forEach(k => { k.visible = false }); if (crowd) crowd.visible = false },
    /** 放一群图形。x、y 是整体挪多少（画面坐标，y 向下），k 是整体放大多少 */
    show(name, t, { tall, x = 0, y = 0, k = 1, colors, icons, drop }) {
      const clip = clips[name + (tall ? 'v' : 'h')], count = [0, 0, 0, 0, 0]; if (!clip || t * clip.fps >= clip.frames - 1) return; print(icons)
      clip.bodies.forEach(([kind, size, tint], i) => { at(clip, i, t); const z = k * size * (drop ? drop(p, i) : 1); m.compose(p.set(p.x * k + x, p.y * k - y, p.z * k), q, s.setScalar(z)); const mesh = kinds[kind], n = count[kind]++; mesh.setMatrixAt(n, m); mesh.setColorAt(n, col.set(colors[tint % colors.length])) })
      kinds.forEach((mesh, i) => { mesh.visible = true; mesh.count = count[i]; mesh.instanceMatrix.needsUpdate = true; mesh.instanceColor.needsUpdate = true })
    },
    /** 另外几只手柄：list 里每一项是和主手柄一样的姿势 */
    pads(list, glow) { if (!crowd) return; crowd.visible = true; crowd.count = list.length; crowd.material.uniforms.glow.value.set(glow); list.forEach(({ x, y, w, r }, i) => crowd.setMatrixAt(i, m.compose(p.set(x, -y, 0), q.setFromEuler(new THREE.Euler(...r)), s.setScalar(w)))); crowd.instanceMatrix.needsUpdate = true },
  }
}
