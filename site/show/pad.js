// 三维的东西：手柄和键帽。全是平涂：三个台阶的明暗，暗面带一点身后那块颜色，影子是一块硬的色块。
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mix, lerp } from './kit.js'
import { KEYS } from './smash.js'
import { padParts } from './pad-parts.js'

const DEPTH = 2600 // 镜头离画面多远（和画面同一个单位）。z = 0 的平面上，一个单位正好是一个单位
const PART = { up: 'dpadUp', down: 'dpadDown', left: 'dpadLeft', right: 'dpadRight', triangle: 'buttonY', circle: 'buttonB', cross: 'buttonA', square: 'buttonX', touch: 'touchpad',
  L1: 'leftShoulder', R1: 'rightShoulder', L2: 'leftTrigger', R2: 'rightTrigger', create: 'view', options: 'menu', L3: 'leftStickClick', R3: 'rightStickClick', ps: 'home' }
const VERT = `attribute float dsRole; varying vec3 vN; varying float vR;
  void main() { vN = normalize(normalMatrix * normal); vR = dsRole; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`
const BANDS = `float d = dot(normalize(vN), normalize(vec3(-0.42, 0.72, 0.56))), w = fwidth(d) * 0.75 + 0.002;
  float hi = smoothstep(0.42 - w, 0.42 + w, d), mid = smoothstep(-0.02 - w, -0.02 + w, d);`
const color = c => new THREE.Color(c)
const hash = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s) }

export async function createPad(canvas) {
  const gl = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true })
  gl.setClearColor(0, 0); gl.autoClear = false
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, 100, 8000); camera.position.z = DEPTH
  const shared = { tint: { value: color('#0062f2') }, ink: { value: color('#0b1026') }, acid: { value: color('#d4ff2a') }, lamp: { value: color('#0062f2') }, mode: { value: 0 }, slab: { value: color('#0062f2') }, paper: { value: color('#ffffff') }, cell: { value: 12 } } // mode：0 平涂，1 网点，2 全息，3 线框
  const padMaterial = () => new THREE.ShaderMaterial({
    side: THREE.DoubleSide, uniforms: { ...shared, lit: { value: 0 } }, vertexShader: VERT,
    fragmentShader: `uniform vec3 tint, ink, acid, lamp, slab, paper; uniform float lit, mode, cell; varying vec3 vN; varying float vR;
      void main() { ${BANDS}
        vec3 white = vec3(1.0), one = mix(vec3(0.80), tint, 0.16), two = mix(vec3(0.52), tint, 0.34);
        vec3 shell = mix(two, mix(one, white, hi), mid), dark = mix(ink * 0.55, mix(ink * 1.15, ink * 1.9 + tint * 0.05, hi), mid);
        vec3 c = vR < 0.5 ? shell : (vR < 1.5 ? dark : lamp);
        if (mode > 0.5 && mode < 1.5) { // 美漫：亮面留白，暗面是一颗颗网点，越暗越大
          vec2 g = mat2(0.7071, -0.7071, 0.7071, 0.7071) * gl_FragCoord.xy / cell; float tone = clamp(0.62 - d * 0.62, 0.0, 0.72), dist = length(fract(g) - 0.5), a = fwidth(length(g)) + 0.02;
          float dot0 = 1.0 - smoothstep(tone - a, tone + a, dist); c = vR < 0.5 ? mix(vec3(1.0), slab, dot0) : (vR < 1.5 ? mix(ink * 1.6, ink * 0.5, dot0) : lamp);
          float rim = smoothstep(0.34, 0.2, abs(normalize(vN).z)); c = mix(c, ink, rim);
        } else if (mode > 1.5) { // 全息、线框：只剩轮廓发光
          vec3 n = normalize(vN); float rim = pow(1.0 - abs(n.z), 1.6), crease = clamp(length(fwidth(n)) * (mode > 2.5 ? 2.6 : 1.2), 0.0, 1.0), scan = 0.5 + 0.5 * sin(gl_FragCoord.y / cell * 6.2832);
          if (mode < 2.5) c = mix(paper, slab, clamp(0.16 + rim * 0.9 + crease * 0.7 + (vR < 0.5 ? 0.16 : 0.0) + scan * 0.1, 0.0, 1.0));
          else c = mix(mix(paper, slab, vR < 0.5 ? 0.13 : 0.03), slab, clamp(smoothstep(0.35, 0.8, rim) + smoothstep(0.25, 0.7, crease), 0.0, 1.0));
          if (vR > 1.5) c = lamp;
        }
        c = mix(c, mix(acid * 0.62, mix(acid * 0.86, acid, hi), mid), lit);
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  })
  const capMaterial = new THREE.ShaderMaterial({
    uniforms: { ...shared, base: { value: color('#fff') } }, vertexShader: VERT.replace('attribute float dsRole;', '').replace('vR = dsRole;', 'vR = 0.0;'),
    fragmentShader: `uniform vec3 tint, base; varying vec3 vN; varying float vR;
      void main() { ${BANDS} float t = 0.2 + 0.8 * base.r; vec3 c = mix(mix(base * 0.5, tint, 0.38 * t), mix(mix(base * 0.8, tint, 0.18 * t), base, hi), mid); gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  })
  // 像素和 ASCII：先画得很小，再一格一格放大
  const chars = document.createElement('canvas'), small = document.createElement('canvas'), pen = chars.getContext('2d'), few = small.getContext('2d', { willReadFrequently: true })
  chars.className = 'glyphs'; canvas.after(chars); let full = [1, 1, 1], grain = 0
  const fit = () => { const k = grain ? 1 / grain : full[2]; gl.setSize(Math.max(1, Math.round(full[0] * k)), Math.max(1, Math.round(full[1] * k)), false); canvas.style.imageRendering = grain ? 'pixelated' : '' }
  const silhouette = new THREE.MeshBasicMaterial({ color: '#000' })

  // ── 手柄 ──
  const { frame, size: [wide, high], mid, meshes } = await padParts(), body = new THREE.Group(), inner = new THREE.Group(), byInput = {} // 哪块是白壳、黑芯、灯条，怎么拆成一个个键：pack-pad.mjs 事先用应用自己的代码算好了
  inner.matrixAutoUpdate = false; inner.matrix.fromArray(frame); body.add(inner); body.position.set(...mid).negate()
  for (const { input, at, lines, position, normal, roles, index } of meshes) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(position, 3)); g.setAttribute('normal', new THREE.BufferAttribute(normal, 3)); g.setAttribute('dsRole', new THREE.BufferAttribute(roles, 1)); g.setIndex(new THREE.BufferAttribute(index, 1))
    const mesh = new THREE.Mesh(g, padMaterial()); inner.add(mesh); if (!input) continue
    mesh.position.set(...at); (byInput[input] ??= []).push(mesh)
    if (lines) { const l = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(lines), 3)), new THREE.LineBasicMaterial({ color: '#464b55', transparent: true, opacity: 0.96 })); l.renderOrder = 85; mesh.add(l) } // 键上印的 △○×□
  }
  const model = new THREE.Group(), pad = new THREE.Group(); model.add(body); model.scale.setScalar(1 / wide); model.rotation.y = Math.PI; pad.add(model); scene.add(pad)
  const keys = {}; for (const k in PART) keys[k] = (byInput[PART[k]] ?? []).map(mesh => ({ mesh, z: mesh.position.z }))
  const port = new THREE.Object3D(); port.position.set(0, high / wide * 0.36, -0.04); pad.add(port) // 插线的口：手柄上沿正中

  // ── 键盘：61 个键帽 ──
  const shapes = new Map(), capShape = w => {
    if (!shapes.has(w)) {
      const g = new RoundedBoxGeometry(w - 0.1, 0.9, 0.62, 5, 0.13), p = g.getAttribute('position')
      for (let i = 0; i < p.count; i++) { const k = 1 - 0.2 * Math.max(0, p.getZ(i) / 0.62 + 0.5); p.setX(i, Math.sign(p.getX(i)) * (Math.abs(p.getX(i)) - (1 - k) * 0.45)); p.setY(i, p.getY(i) * k + 0.03) }
      g.computeVertexNormals(); shapes.set(w, new RoundedBoxGeometry(w - 0.1, 0.9, 0.62, 5, 0.13).copy(g))
    }
    return shapes.get(w)
  }
  const caps = []
  KEYS.forEach(({ w, x, y }, i) => { const mesh = new THREE.Mesh(capShape(w), capMaterial.clone()); for (const k in shared) mesh.material.uniforms[k] = shared[k]; caps.push({ mesh, home: new THREE.Vector3(x, y, 0), enter: w === 2.25 && y === 0 }); scene.add(mesh) })

  // 摇杆：两根各自绕自己的根部歪
  const sticks = ['L3', 'R3'].map(k => keys[k].map(({ mesh }) => mesh))
  let W = 1, H = 1, letters = null
  const place = new THREE.Vector3(), turn = new THREE.Quaternion(), e = new THREE.Euler(), extra = new THREE.Quaternion(), axis = new THREE.Vector3()
  const screen = o => { o.getWorldPosition(place).project(camera); return [place.x * W / 2, -place.y * H / 2] }
  return {
    count: caps.length, hash, scene, shared,
    resize(width, height, scale) { W = width; H = height; gl.setPixelRatio(1); full = [W, H, scale]; shared.cell.value = 15 * scale; fit(); chars.width = Math.round(W * scale); chars.height = Math.round(H * scale); camera.aspect = W / H; camera.fov = 2 * Math.atan(H / 2 / DEPTH) * 180 / Math.PI; camera.updateProjectionMatrix() },
    /** 键盘。unit 一个键多宽；board 键盘的位置和俯角；down(i) 第 i 个键按下去多少，glow(i) 它亮多少；loose 砸散了几秒（没砸是负的），散了以后 fly(i) 说它在哪 */
    caps({ show, unit, board, down, glow, loose, fly }) {
      caps.forEach((c, i) => {
        const m = c.mesh; m.visible = show; if (!show) return
        const rest = mix('#eceef2', '#d4ff2a', glow(i)); m.material.uniforms.base.value.set(loose <= 0 ? rest : mix(rest, c.enter ? '#d4ff2a' : i % 9 === 4 ? '#16204a' : '#ffffff', loose / 0.3))
        if (loose > 0) { const { p, q, size } = fly(i); m.visible = size > 0; m.position.copy(p); m.quaternion.copy(q); m.scale.setScalar(size); return }
        e.set(board.tilt, 0, board.roll); m.quaternion.setFromEuler(e); m.position.copy(c.home); m.position.z -= down(i) * 0.3; m.position.multiplyScalar(unit).applyQuaternion(m.quaternion); m.position.x += board.x; m.position.y -= board.y; m.position.z += board.z; m.scale.setScalar(unit)
      })
    },
    /** pose: x y z 位置，w 多宽，r 三个转角；lit: 键 → 0…1；push: 摇杆 → [x, y] */
    pad(pose, lit = {}, push = {}) {
      pad.visible = pose.w > 1; pad.position.set(pose.x, -pose.y, pose.z ?? 0); pad.scale.setScalar(pose.w); pad.rotation.set(...pose.r)
      for (const k in keys) for (const p of keys[k]) { const v = lit[k] ?? 0; p.mesh.material.uniforms.lit.value = v; p.mesh.position.z = p.z - v * (k === 'R2' || k === 'L2' ? 0.03 : 0.016) }
      sticks.forEach((list, i) => { const [sx, sy] = push[i ? 'R' : 'L'] ?? [0, 0]; for (const mesh of list) { mesh.rotation.x = -sy * 0.34; mesh.rotation.y = -sx * 0.34; } })
      pad.updateMatrixWorld(true)
    },
    /** style：换一种画法。mode 是 flat / dots / holo / line / pixel / ascii，其余是那套主题的颜色 */
    look({ tint, lamp, style }) {
      shared.tint.value.set(tint); shared.lamp.value.set(style?.lamp ?? lamp); shared.ink.value.set(style?.shell ?? '#0b1026'); shared.acid.value.set(style?.acid ?? '#d4ff2a')
      shared.mode.value = { dots: 1, holo: 2, line: 3 }[style?.mode] ?? 0; if (style) { shared.slab.value.set(style.slab); shared.paper.value.set(style.under ?? style.paper) }
      const g = { pixel: 15, ascii: 15 }[style?.mode] ?? 0; if (g !== grain) { grain = g; fit() }
      letters = style?.mode === 'ascii' ? style : null; canvas.style.visibility = letters ? 'hidden' : ''; chars.style.display = letters ? 'block' : 'none'
      canvas.style.filter = style?.glow ? `drop-shadow(0 0 ${14 * full[2]}px ${style.glow})` : ''
    },
    render(shadow) {
      gl.clear()
      if (shadow && pad.visible) { // 硬影子：同一个轮廓，整块平移，一个颜色
        const seen = caps.map(c => c.mesh.visible); caps.forEach(c => { c.mesh.visible = false })
        silhouette.color.set(shadow.color); scene.overrideMaterial = silhouette; pad.position.x += shadow.x; pad.position.y -= shadow.y; gl.render(scene, camera)
        scene.overrideMaterial = null; pad.position.x -= shadow.x; pad.position.y += shadow.y; gl.clearDepth(); caps.forEach((c, i) => { c.mesh.visible = seen[i] })
      }
      gl.render(scene, camera); pad.updateMatrixWorld(true)
      if (letters) { // 每一格按明暗换成一个字符
        const cw = canvas.width, ch = canvas.height, step = chars.width / cw, ramp = ' .:-=+*#%@'; small.width = cw; small.height = ch; few.drawImage(canvas, 0, 0); const px = few.getImageData(0, 0, cw, ch).data
        pen.clearRect(0, 0, chars.width, chars.height); pen.font = `700 ${step * 1.7}px Code, monospace`; pen.textAlign = 'center'; pen.textBaseline = 'middle'
        for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) { const i = (y * cw + x) * 4; if (px[i + 3] < 128) continue; const l = (px[i] * 0.3 + px[i + 1] * 0.59 + px[i + 2] * 0.11) / 255, hot = px[i] - px[i + 2] > 90; pen.fillStyle = hot ? letters.acid : l > 0.3 ? letters.letter : '#77736a'; pen.fillText(ramp[l > 0.3 ? Math.min(9, 4 + Math.floor(l * 5.5)) : 3], (x + 0.5) * step, (y + 0.5) * step) }
      }
    },
    /** 不要了：把显卡那一份还回去 */
    close() { gl.dispose(); gl.forceContextLoss() },
    at: k => k === 'port' ? screen(port) : screen(keys[k][0].mesh),
  }
}
