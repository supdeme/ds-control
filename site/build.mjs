// 拼出整个网页：node site/build.mjs [输出文件夹，默认 site/dist]。那个文件夹是静态的，放到哪都能开（GitHub Pages、任何静态服务）。
//   先在 ui/ 里 npm ci：三维库 three 和拼脚本的 esbuild 从 ui/node_modules 拿。
//   改了字（words.js、guide.json、show/score.js）以后，先 node site/fonts.mjs，字体只带用到的字。
import { createHash } from 'node:crypto'
import { createRequire } from 'node:module'
import { gzipSync } from 'node:zlib'
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
const here = dirname(fileURLToPath(import.meta.url)), root = join(here, '..'), out = resolve(process.argv[2] ?? join(here, 'dist'))
const SHOW = join(here, 'show'), THREE = join(root, 'ui/node_modules/three')
rmSync(out, { recursive: true, force: true }); mkdirSync(join(out, 'show/lab'), { recursive: true })
const read = f => readFileSync(f, 'utf8'), swap = (text, from, to, file) => { if (!text.includes(from)) throw new Error(`${file} 变了，找不到：${from}`); return text.replace(from, () => to) }

for (const f of ['site.css', 'fonts.css']) cpSync(join(here, f), join(out, f))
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
const texts = `export const files = ${JSON.stringify(files)}\nexport const guide = ${read(join(here, 'guide.json'))}\nexport const asks = ${read(join(root, 'docs/agent-prompts.json'))}\n`

for (const f of ['fonts', 'pages']) cpSync(join(SHOW, f), join(out, 'show', f), { recursive: true })
for (const f of ['air.mp4', 'dice.mp4']) cpSync(join(SHOW, 'lab', f), join(out, 'show/lab', f))
cpSync(join(SHOW, 'show.css'), join(out, 'show/show.css'))

// 打开得快，靠三件事：脚本拼成一个，不用一层层地找下去；数据各自压好，开场只取用得到的；这两样和字体写进网页开头，一起先取。
//   数据压好了再写成脚本：有的静态服务不肯发 .bin，也不压它。网址后面带内容的指纹，换了新版不会和旧的混着用。
const mark = data => createHash('sha256').update(data).digest('hex').slice(0, 8), stamps = {}
mkdirSync(join(out, 'show/data'))
for (const f of ['pad.bin', 'pad-lite.bin', ...readdirSync(join(SHOW, 'tide')).map(f => 'tide/' + f)]) {
  const name = f.replace('tide/', '').replace('.bin', '.js'), text = `export default '${gzipSync(readFileSync(join(SHOW, f)), { level: 9 }).toString('base64')}'\n`
  writeFileSync(join(out, 'show/data', name), text); stamps[f] = `data/${name}?v=${mark(text)}`
}
const unpacked = `const AT = ${JSON.stringify(stamps)}
export const bytes = async f => {
  const { default: text } = await import(new URL('./' + AT[f], import.meta.url).href), raw = atob(text), data = new Uint8Array(raw.length); for (let i = 0; i < raw.length; i++) data[i] = raw.charCodeAt(i)
  return new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
}`
const { build } = createRequire(join(root, 'ui/node_modules/vite/package.json'))('esbuild') // vite 自己带的那个，不另外装
await build({ entryPoints: [join(here, 'site.js')], outfile: join(out, 'show/app.js'), bundle: true, minify: true, format: 'esm', target: 'es2022', charset: 'utf8', nodePaths: [join(root, 'ui/node_modules')], logLevel: 'warning', plugins: [{ name: 'packed', setup(b) {
  b.onLoad({ filter: /[\\/]show[\\/]bytes\.js$/ }, () => ({ contents: unpacked }))
  b.onLoad({ filter: /[\\/]site[\\/]texts\.js$/ }, () => ({ contents: texts }))
  b.onResolve({ filter: /^\.\/texts\.js$/ }, () => ({ path: join(here, 'texts.js') }))
} }] })
const app = 'show/app.js?v=' + mark(readFileSync(join(out, 'show/app.js'))), first = (href, more = '') => `<link rel="modulepreload" href="${href}"${more}>`, TALL = '(max-aspect-ratio: 20/21)' // 竖屏、横屏砸键盘的轨迹各一份，只先取用得到的
const early = [first(app), first('show/' + stamps['pad.bin']), first('show/' + stamps['tide/smash-v.bin'], ` media="${TALL}"`), first('show/' + stamps['tide/smash-h.bin'], ` media="not all and ${TALL}"`),
  ...['hei-900', 'hei-500', 'lat-900', 'lat-500', 'din-700', 'mono-700'].map(f => `<link rel="preload" href="show/fonts/${f}.woff2" as="font" type="font/woff2" crossorigin>`)].join('\n')
writeFileSync(join(out, 'index.html'), swap(swap(read(join(here, 'index.html')), '<!-- 开场要用的，一起先取：build.mjs 填在这里 -->', early, 'index.html'), 'src="show/app.js"', `src="${app}"`, 'index.html'))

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
