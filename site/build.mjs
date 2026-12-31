// 拼出整个网页：node site/build.mjs [输出文件夹，默认 site/dist]。那个文件夹是静态的，放到哪都能开（GitHub Pages、任何静态服务）。
//   先在 ui/ 里 npm ci：三维库 three 从 ui/node_modules 拿。
//   改了字（words.js、guide.json、show/score.js）以后，先 node site/fonts.mjs，字体只带用到的字。
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
const here = dirname(fileURLToPath(import.meta.url)), root = join(here, '..'), out = resolve(process.argv[2] ?? join(here, 'dist'))
const SHOW = join(here, 'show'), THREE = join(root, 'ui/node_modules/three')
rmSync(out, { recursive: true, force: true }); mkdirSync(join(out, 'show/lab'), { recursive: true })
const read = f => readFileSync(f, 'utf8'), swap = (text, from, to, file) => { if (!text.includes(from)) throw new Error(`${file} 变了，找不到：${from}`); return text.replace(from, () => to) }

for (const f of ['index.html', 'site.css', 'site.js', 'words.js', 'fonts.css']) cpSync(join(here, f), join(out, f))
cpSync(join(here, 'icons'), join(out, 'icons'), { recursive: true }) // node site/icons.mjs 生成
for (const f of ['fonts', 'sound']) for (const n of readdirSync(join(here, f))) cpSync(join(here, f, n), join(out, f === 'sound' ? n : join(f, n)))
// 下载按钮直接指向最新版的文件。文件名带版本号，所以生成网页时去问一次；发了新版，site.yml 会重新生成。
//   在 GitHub Actions 里问不到就不出新网页，旧的留着；在自己电脑上问不到，按钮先去发布页。
const REPO = 'Lunar13737/ds-control', files = { windows: `https://github.com/${REPO}/releases/latest`, mac: `https://github.com/${REPO}/releases/latest` }
try {
  const token = process.env.GITHUB_TOKEN, answer = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, { headers: token ? { authorization: `Bearer ${token}` } : {}, signal: AbortSignal.timeout(20000) })
  if (!answer.ok) throw new Error(`GitHub 回了 ${answer.status}`)
  const { assets } = await answer.json()
  for (const [system, ending] of [['windows', '-windows-x64.exe'], ['mac', '.dmg']]) files[system] = assets.find(a => a.name.endsWith(ending))?.browser_download_url ?? (() => { throw new Error('最新版里没有 ' + ending) })()
} catch (error) { if (process.env.GITHUB_ACTIONS) throw error; console.error('没拿到最新版的下载地址，下载按钮先去发布页：', error.message) }
writeFileSync(join(out, 'texts.js'), `export const files = ${JSON.stringify(files)}\nexport const guide = ${read(join(here, 'guide.json'))}\nexport const asks = ${read(join(root, 'docs/agent-prompts.json'))}\n`)

for (const f of readdirSync(SHOW)) if (/\.(js|css)$/.test(f)) cpSync(join(SHOW, f), join(out, 'show', f))
for (const f of ['fonts', 'pages']) cpSync(join(SHOW, f), join(out, 'show', f), { recursive: true })
for (const f of ['air.mp4', 'dice.mp4', 'hits.js']) cpSync(join(SHOW, 'lab', f), join(out, 'show/lab', f))
// 模型和轨迹收进一个脚本：有的静态服务不肯发 .glb、.bin
const bins = Object.fromEntries(['pad.glb', 'pad-lite.bin', ...readdirSync(join(SHOW, 'tide')).map(f => 'tide/' + f)].map(f => [f, readFileSync(join(SHOW, f)).toString('base64')]))
writeFileSync(join(out, 'show/bins.js'), `const BINS = ${JSON.stringify(bins, null, 1)}\nexport const bytes = f => Uint8Array.from(atob(BINS[f]), c => c.charCodeAt(0)).buffer\n`)
let pad = read(join(SHOW, 'pad.js')), tide = read(join(SHOW, 'tide.js'))
pad = `import { bytes } from './bins.js'\n` + swap(pad, 'loadAsync(modelURL)', `parseAsync(bytes('pad.glb'), '')`, 'pad.js')
tide = `import { bytes as packed } from './bins.js'\n` + swap(tide, 'fetch(url(f)).then(a => a.arrayBuffer())', 'Promise.resolve(packed(f))', 'tide.js')
writeFileSync(join(out, 'show/pad.js'), pad); writeFileSync(join(out, 'show/tide.js'), tide)

for (const [from, to] of [['build/three.module.min.js', 'three.module.min.js'], ['build/three.core.min.js', 'three.core.min.js'], ...['loaders/GLTFLoader.js', 'geometries/RoundedBoxGeometry.js', 'utils/BufferGeometryUtils.js', 'utils/SkeletonUtils.js'].map(f => ['examples/jsm/' + f, f])]) { mkdirSync(dirname(join(out, 'three', to)), { recursive: true }); cpSync(join(THREE, from), join(out, 'three', to)) }
cpSync(join(THREE, 'LICENSE'), join(out, 'three/LICENSE.txt'))

// 素材与许可：页脚链到这里。许可证原文都从仓库和装好的包里读，不另抄一份
const html = text => text.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c])
const notices = read(join(root, 'THIRD_PARTY_NOTICES.md')), ofl = notices.match(/SIL OPEN FONT LICENSE Version 1\.1[\s\S]*?OTHER DEALINGS IN THE FONT SOFTWARE\./)?.[0]
const owners = notices.match(/^- (?:Noto Sans SC|Barlow|JetBrains Mono).*: Copyright.*$/gm)?.join('\n')
if (!ofl || !owners) throw new Error('THIRD_PARTY_NOTICES.md 里找不到 SIL Open Font License')
const link = (words, href) => `<a href="${href}">${words}</a>`
const parts = [
  ['手柄模型 · Controller model', `${link('Playstation 5 Dualsense', 'https://sketchfab.com/3d-models/playstation-5-dualsense-878c1f882808477ab81c2fe86d5a3936')}，AHarmlessPotato，${link('CC BY 4.0', 'https://creativecommons.org/licenses/by/4.0/')}。去掉了原来的贴图，换成纯色，拆成了能动的部件。 / Original textures removed, recoloured in flat colours, and split into moving parts.`],
  ['人物 · People', `${link('Humaaans', 'https://www.humaaans.com')}，Pablo Stanley。重新组合并换了颜色。 / Rearranged and recoloured.`],
  ['图标 · Icons', `${link('Lucide', 'https://lucide.dev')}`, read(join(root, 'ui/node_modules/lucide-react/LICENSE'))],
  ['字体 · Fonts', `Noto Sans SC、Barlow、Barlow Condensed、JetBrains Mono，来自 ${link('Google Fonts', 'https://fonts.google.com')}，只留了用到的字。 / From Google Fonts, cut down to the characters used.`, `${owners}\n\n${ofl}`],
  ['三维库 · 3D library', link('Three.js', 'https://threejs.org'), read(join(THREE, 'LICENSE'))],
  ['DS Control', `${link('源代码 · Source code', 'https://github.com/Lunar13737/ds-control')}。音乐和音效由本项目的脚本合成。 / The music and sounds are made by this project's own scripts.`, read(join(root, 'LICENSE'))],
]
writeFileSync(join(out, 'licenses.html'), `<!doctype html>
<html lang="zh-Hans">
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>素材与许可 · Assets and licenses</title>
<link rel="icon" href="icons/icon-96.png" type="image/png" sizes="96x96"><link rel="icon" href="icons/icon.svg" type="image/svg+xml" sizes="any">
<style>body { max-width: 760px; margin: 0 auto; padding: 48px 20px 80px; font: 17px/1.7 system-ui, sans-serif; color: #0b1026; background: #fff; } h1 { font-size: 32px; line-height: 1.2; } h2 { margin: 40px 0 4px; font-size: 21px; } p { margin: 0; } a { color: #0062f2; } summary { cursor: pointer; margin-top: 8px; } pre { white-space: pre-wrap; overflow-wrap: anywhere; font-size: 13px; line-height: 1.5; background: #f2f4f8; padding: 16px; }</style>
<p>${link('← DS Control', './')}</p>
<h1>素材与许可<br>Assets and licenses</h1>
<p>这个网页用到的别人的作品。应用本身的完整名单在 ${link('THIRD_PARTY_NOTICES.md', 'https://github.com/Lunar13737/ds-control/blob/main/THIRD_PARTY_NOTICES.md')}。<br>Other people's work used on this website. That file has the full list for the app.</p>
${parts.map(([name, words, text]) => `<h2>${name}</h2>\n<p>${words}</p>${text ? `\n<details><summary>许可证原文 · License text</summary><pre>${html(text.trim())}</pre></details>` : ''}`).join('\n')}
<p style="margin-top: 48px">与索尼无关联。PlayStation 和 DualSense 是 Sony Interactive Entertainment 的商标。<br>Not affiliated with Sony. PlayStation and DualSense are trademarks of Sony Interactive Entertainment.</p>
</html>
`)
console.log('网页在', out)
