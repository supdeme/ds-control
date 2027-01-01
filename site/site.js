// 网页：宣传片的舞台照原样放在上面滚着看，旁边加上给第一次来的人的东西。
//   底下那条栏（#hud）一直在：左边的小问号打开这一节的说明，右边复制这一节的提示词，中间能直接跳到别的功能。
//   说明打开以后动画缩到一边接着演，两样对着看；滚到下一节，说明跟着换。
import { createStage } from './show/stage.js'
import { createTower } from './show/tower.js'
import { FILM, LENGTH, LOOP, TOTAL, COPY, LANG, speakIn, posAt, pageOf } from './show/score.js'
import { WORDS } from './words.js'
import { guide, asks, files } from './texts.js' // build.mjs 从 guide.json、docs/agent-prompts.json 和最新的 Release 生成

const REPO = 'https://' + COPY.repo, RELEASE = REPO + '/releases/latest'
const TOPICS = guide.topics
let T, PROMPT, NAME // 当前语言的字，dress 里换
const $ = id => document.getElementById(id), still = matchMedia('(prefers-reduced-motion: reduce)').matches
const make = (tag, props = {}, ...kids) => { const n = document.createElement(tag); for (const [k, v] of Object.entries(props)) k in n && k !== 'list' ? n[k] = v : n.setAttribute(k, v); n.append(...kids.flat().filter(k => k != null && k !== false)); return n }
const icon = name => { const n = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); n.setAttribute('viewBox', '0 0 24 24'); n.setAttribute('aria-hidden', 'true'); n.innerHTML = { copy: '<rect x="8" y="8" width="13" height="13" rx="1.5"/><path d="M16 8V4.5A1.5 1.5 0 0 0 14.5 3h-10A1.5 1.5 0 0 0 3 4.5v10A1.5 1.5 0 0 0 4.5 16H8"/>', check: '<path d="m4 12.5 5 5L20 6.5"/>', x: '<path d="M5 5l14 14M19 5 5 19"/>', down: '<path d="M12 4v15M5 12.5l7 7 7-7"/>', out: '<path d="M7 17 17 7M8.5 7H17v8.5"/>', triangle: '<path d="M12 4.5 21 19.5H3z"/>', circle: '<circle cx="12" cy="12" r="8.5"/>', square: '<rect x="4" y="4" width="16" height="16"/>', windows: '<rect x="3.5" y="3.5" width="17" height="17" rx="1.5"/><path d="M12 3.5v17M3.5 12h17"/>', mac: '<path d="M15 6v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3"/>', chevron: '<path d="m6 9.5 6 6 6-6"/>', up: '<path d="M12 20V5M5 11.5l7-7 7 7"/>' }[name]; return n }

// ── 哪个系统 ──
// 安装提示词、自行安装的步骤都跟着它。先按浏览器猜，选过就记住；一处换了，别处一起换。
const SYSTEMS = { windows: 'Windows', mac: 'macOS' }, followers = []
let worn // 现在这一身字的监听；换语言时一起撤掉
let system = /Macintosh/.test(navigator.userAgent) ? 'mac' : 'windows'
try { const kept = localStorage.getItem('system'); if (Object.hasOwn(SYSTEMS, kept)) system = kept } catch {}
const follow = act => { followers.push(act); act() }
const choose = next => { system = next; try { localStorage.setItem('system', next) } catch {} followers.forEach(act => act()) }
const promptId = id => id === 'install' ? 'install-' + system : id
/** 点开选系统：图标、名字。原生的下拉放不了图标 */
const picker = () => {
  const now = make('summary', { 'aria-label': T.system }), rows = Object.entries(SYSTEMS).map(([to, name]) => { const b = make('button', { type: 'button' }, icon(to), name); b.addEventListener('click', () => { choose(to); box.open = false; now.focus() }); follow(() => b.setAttribute('aria-pressed', String(to === system))); return b })
  const box = make('details', { className: 'picker' }, now, make('div', {}, rows)); follow(() => { now.replaceChildren(icon(system), SYSTEMS[system], icon('chevron')); now.setAttribute('aria-label', T.system + ': ' + SYSTEMS[system]) })
  addEventListener('click', e => { if (!box.contains(e.target)) box.open = false }, { signal: worn.signal })
  box.addEventListener('keydown', e => { if (e.key === 'Escape' && box.open) { e.stopPropagation(); box.open = false; now.focus() } })
  return box
}
/** 直接下载最新版的那个文件，不经过发布页 */
const download = to => { const a = make('a', { className: 'get', href: files[to] }, icon(to), make('span', {}, make('b', {}, T.get[to]), make('small', {}, T.runs[to]))); a.addEventListener('click', () => { choose(to); toast(T.got, [T.blocked, '#hand']) }); return a }

// ── 复制 ──
let hush
const toast = (words, link) => { const box = $('toast'); box.replaceChildren(make('p', {}, make('b', {}, words[0]), ' ' + words[1])); if (link) box.append(make('a', { href: link[1] }, link[0])); box.classList.add('on'); clearTimeout(hush); hush = setTimeout(() => box.classList.remove('on'), 7000) }
$('toast').addEventListener('click', () => $('toast').classList.remove('on'))
async function copy(text, button, source) {
  let ok = false
  try { await navigator.clipboard.writeText(text); ok = true } catch { const t = make('textarea', { value: text, readOnly: true }); t.style.cssText = 'position:fixed;left:0;top:0;opacity:0'; document.body.append(t); t.select(); try { ok = document.execCommand('copy') } catch {} t.remove(); button.focus({ preventScroll: true }) }
  if (!ok && source) { source.closest('details').open = true; getSelection().selectAllChildren(source) }
  toast(ok ? T.toast : T.sorry, ok && [T.noAgent, '#agent']); const label = button.querySelector('span'), was = button.dataset.was ??= label.textContent
  button.style.minWidth = button.offsetWidth + 'px'; button.classList.toggle('done', ok); button.querySelector('svg').replaceWith(icon(ok ? 'check' : 'copy')); label.textContent = ok ? T.copied : T.failed
  clearTimeout(button.timer); button.timer = setTimeout(() => { button.classList.remove('done'); button.querySelector('svg').replaceWith(icon('copy')); label.textContent = button.dataset.was; delete button.dataset.was; button.style.minWidth = '' }, 2600)
}
const copier = (id, words = T.copy, source = null) => { const b = make('button', { type: 'button', className: 'copy' }, icon('copy'), make('span', {}, words)); b.addEventListener('click', () => copy(PROMPT[promptId(id)], b, source)); return b }
/** 一条提示词：名称，旁边一个复制按钮；全文收着，想看再展开 */
const prompt = id => { const text = make('p', { className: 'text' }), fill = () => { text.textContent = PROMPT[promptId(id)] }; id === 'install' ? follow(fill) : fill(); return make('div', { className: 'prompt' }, make('div', { className: 'one' }, make('b', {}, NAME[promptId(id)]), id === 'install' && picker(), copier(id, T.copy, text)), make('details', {}, make('summary', {}, T.whole), text)) }

// ── 一个功能的详细说明：网页里两处用它，动画旁边和下面的清单 ──
const SHAPE = { '✕': 'x', '○': 'circle', '△': 'triangle', '□': 'square', '↓': 'down', '↑': 'up' }
const caps = keys => keys.split(/( \+ | → | )/).reduce((out, bit) => { if (/^ [+→] $/.test(bit)) out.push(make('i', {}, bit.trim())); else if (bit.trim()) out.push(make('kbd', {}, SHAPE[bit] ? icon(SHAPE[bit]) : bit)); return out }, [])
const whole = keys => /[A-Za-z]{3}|[\u4e00-\u9fff]/.test(keys) && !/[+→]/.test(keys) ? [make('kbd', {}, keys)] : caps(keys) // “左摇杆”“Left stick”是一个键名，不拆
function explain(topic) {
  const { what, keys, ask, none, also, prompt: id } = topic, out = [make('p', { className: 'what' }, what[LANG])]
  if (keys) out.push(make('h4', {}, T.keys), make('dl', { className: 'keys' }, keys[LANG].map(([k, say]) => make('div', {}, make('dt', {}, whole(k)), make('dd', {}, say)))))
  if (id) out.push(make('h4', {}, id === 'install' ? T.tryInstall : T.try), prompt(id), id !== 'install' && make('p', { className: 'small' }, T.needs)); else if (none) out.push(make('p', { className: 'none' }, none[LANG]))
  if (also) out.push(make('h4', {}, also[LANG]), prompt(also.prompt))
  if (ask) out.push(make('h4', {}, T.ask), make('dl', { className: 'ask' }, ask[LANG].map(([q, a]) => make('div', {}, make('dt', {}, q), make('dd', {}, a)))))
  return out.filter(Boolean)
}

// ── 顶栏、首屏的安装提示词 ──
const pressed = (id, words, act) => { const b = make('button', { type: 'button', id }, words); b.addEventListener('click', act); return b }
function dressTop() {
  const other = pressed('lang', T.other, () => translate(LANG === 'en' ? 'zh' : 'en')); other.setAttribute('aria-label', T.otherLabel)
  $('menu').replaceChildren(pressed('play', T.play, () => film(!playing)), make('a', { href: '#install' }, T.install), make('a', { href: '#all', className: 'wide' }, T.all), make('a', { href: REPO, target: '_blank', rel: 'noopener', className: 'wide' }, 'GitHub'), other)
  $('hello').replaceChildren(make('h1', { className: 'sr' }, COPY.sub), make('div', { className: 'install' }, copier('install', T.demoInstall), picker()), ...Object.keys(SYSTEMS).map(download), make('p', { className: 'lead' }, T.hello))
  $('wait').textContent = document.body.classList.contains('flat') ? T.flat : T.wait
}

// ── 底下那条栏 ──
const TABS = TOPICS.filter(t => !['about', 'wireless', 'loadout', 'end'].includes(t.id))
let what, demo, next, tabs
function dressBar() {
  what = make('button', { type: 'button', id: 'what', 'aria-expanded': 'false', 'aria-controls': 'guide' }, make('i', {}, '?'), make('span', {}, make('b'), make('small'))); demo = make('button', { type: 'button', id: 'demo', className: 'copy' }, icon('copy'), make('span')); next = make('button', { type: 'button', id: 'next' }, make('span', {}, T.more), icon('down'))
  tabs = make('div', { id: 'tabs', role: 'navigation', 'aria-label': T.sections }, TABS.map(t => { const b = make('button', { type: 'button' }, make('span', {}, short(t))); b.addEventListener('click', () => go(Math.round((t.at[0] + t.at[1]) / 2))); return b }))
  $('hud').replaceChildren(what, tabs, next, demo)
  what.addEventListener('click', () => toggle(!open)); demo.addEventListener('click', () => copy(PROMPT[promptId(topic.prompt)], demo)); next.addEventListener('click', () => go(1))
}
function short(t) { return { talk: { zh: '语音输入', en: 'Voice input' }, reach: { zh: '鼠标', en: 'Mouse' }, hop: { zh: '多机跳转', en: 'Switch computers' }, remind: { zh: '提醒', en: 'Reminders' }, memo: { zh: '随手记', en: 'Memo' }, stretch: { zh: '起身', en: 'Stretch' }, lab: { zh: '实验室', en: 'Lab' } }[t.id]?.[LANG] ?? t.name[LANG] }
let topic = null, open = false
const siblings = t => TOPICS.filter(o => o.at[0] === t.at[0])
function show(t) {
  if (t === topic) return; topic = t
  what.querySelector('b').textContent = t.name[LANG]; what.querySelector('small').textContent = t.line[LANG]
  demo.hidden = !t.prompt || t.id === 'about'; next.hidden = t.id !== 'about'; clearTimeout(demo.timer); delete demo.dataset.was; demo.style.minWidth = ''; demo.classList.remove('done'); demo.querySelector('svg').replaceWith(icon('copy')); demo.querySelector('span').textContent = t.prompt === 'install' ? T.demoInstall : T.demo
  const at = TABS.findIndex(o => o.at[0] === t.at[0]); [...tabs.children].forEach((b, i) => i === at ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'))
  if (open) fill()
}
function fill() {
  const box = $('guide'), both = siblings(topic), close = make('button', { type: 'button', className: 'close', 'aria-label': T.close }, icon('x')); close.addEventListener('click', () => toggle(false))
  const pick = both.length > 1 && make('div', { className: 'pair' }, both.map(t => { const b = make('button', { type: 'button', 'aria-pressed': String(t === topic) }, t.name[LANG]); b.addEventListener('click', () => { held = t; show(t) }); return b }))
  box.replaceChildren(make('header', {}, make('h2', { tabIndex: -1 }, topic.name[LANG]), make('p', {}, topic.line[LANG]), close), make('div', { className: 'body' }, [pick, ...explain(topic)].filter(Boolean)))
}
let held = null // 说明里点过“装备栏”，就别被动画带回 AIDA
function toggle(on, focus = true) {
  open = on; $('guide').hidden = !on; document.body.classList.toggle('guiding', on); what.setAttribute('aria-expanded', on); if (on) { fill(); if (focus) $('guide').querySelector('h2').focus({ preventScroll: true }) } else { held = null; if (focus) what.focus({ preventScroll: true }) }
  size()
}
addEventListener('keydown', e => { if (e.key === 'Escape') { if (playing) film(false); else if (open) toggle(false) } else if (e.key === '?' && scrollY < stageEnd()) toggle(!open) })

// ── 下面几块 ──
function dressRest() {
  const [head, ...need] = T.need, [who, say, agents] = T.getAgent, own = T.byHand, way = make('div')
  follow(() => way.replaceChildren(
    make('ol', {}, own.steps[system].map(t => make('li', {}, [t].flat().map((part, i) => part.href ? [' ', make('a', { href: part.href, target: '_blank', rel: 'noopener' }, part.words)] : i ? make('code', {}, part) : part).flat()))),
    make('p', { className: 'gets' }, download(system), make('a', { href: RELEASE, target: '_blank', rel: 'noopener' }, own.older, icon('out')))))
  const pair = make('div', { className: 'pair' }, Object.entries(SYSTEMS).map(([to, name]) => { const b = make('button', { type: 'button' }, icon(to), name); b.addEventListener('click', () => choose(to)); follow(() => b.setAttribute('aria-pressed', String(to === system))); return b }))
  $('install').replaceChildren(make('div', { className: 'in' },
    make('h2', {}, T.setup),
    make('ol', { className: 'steps' }, T.steps.map(([a, b]) => make('li', {}, make('b', {}, a), make('p', {}, b)))),
    make('div', { className: 'sendbox' }, prompt('install'), make('div', { className: 'need' }, make('b', {}, head), need.map(t => make('span', {}, Array.isArray(t) ? [icon(t[0]), t[1]] : t)))),
    make('div', { className: 'ways' },
      make('section', { id: 'agent' }, make('h3', {}, who), make('p', {}, say), make('ul', {}, agents.map(([name, note, href]) => make('li', {}, make('a', { href, target: '_blank', rel: 'noopener' }, name, icon('out')), make('span', {}, note))))),
      make('section', { id: 'hand' }, make('h3', {}, own.title), pair, way, make('p', { className: 'whyblock' }, own.why[0], ' ', make('a', { href: REPO, target: '_blank', rel: 'noopener' }, own.why[1]))))))
  const rows = TOPICS.filter(t => !['about', 'end'].includes(t.id)).map(t => {
    const body = make('div', { className: 'body', id: 'more-' + t.id, hidden: true }), more = make('button', { type: 'button', className: 'ask-it', 'aria-expanded': 'false', 'aria-controls': body.id }, make('i', {}, '?'), make('span', {}, make('b', {}, t.name[LANG]), make('small', {}, t.line[LANG])))
    more.addEventListener('click', () => { const on = body.hidden; if (on && !body.firstChild) body.append(...explain(t)); body.hidden = !on; more.setAttribute('aria-expanded', on) })
    return make('li', {}, make('div', { className: 'row' }, more, t.prompt && copier(t.prompt, T.demo)), body)
  })
  $('all').replaceChildren(make('div', { className: 'in' }, make('h2', {}, T.list), make('p', { className: 'sub' }, T.listSub), make('ul', { className: 'rows' }, rows)))
  $('worry').replaceChildren(make('div', { className: 'in' }, make('h2', {}, T.worry), make('dl', {}, T.worries.map(([q, a, more]) => make('div', {}, make('dt', {}, q), make('dd', {}, a, more && ' ', more && make('a', { href: `${REPO}/blob/main/docs/PRIVACY.${more[1]}`, target: '_blank', rel: 'noopener' }, more[0])))))))
  // 斜着切开的一屏：两半一样大、叠在一起，各露一边，横跨切口的标题就跟着换色。右半那份标题只是给眼睛看的
  $('why').replaceChildren(...T.whys.map(([word, game, say], i) => make('div', { className: 'half ' + ['fog', 'concrete'][i] }, make('div', { className: 'in' }, make(i ? 'p' : 'h2', { className: 'big', 'aria-hidden': String(!!i) }, T.why), make('p', { className: 'sub', 'aria-hidden': String(!!i) }, T.whySub), make('section', {}, make('b', { 'aria-hidden': 'true' }, word), make('h3', {}, game), make('p', {}, say))))))
  // 页脚：仓库、友情链接、鸣谢，和宣传片的样片一样
  const F = COPY.foot, link = (words, href) => make('a', { href, target: '_blank', rel: 'noopener' }, words)
  $('foot').replaceChildren(make('div', {}, make('strong', {}, 'DS Control'), link(COPY.repo, REPO)), make('div', {}, make('h2', {}, F.friends), F.links.map(([name, note, href]) => { const a = link(name, href); a.append(make('span', {}, note)); return a })), make('div', {}, make('h2', {}, F.thanks), make('p', {}, F.words)), make('p', { className: 'credit' }, T.credit.map(part => Array.isArray(part) ? link(...part) : part)))
}

// ── 穿上一种语言、换一种语言 ──
/** 网页上所有的字，按现在的语言重新写一遍 */
function dress() {
  worn?.abort(); worn = new AbortController(); followers.length = 0
  T = Object.fromEntries(Object.entries(WORDS).map(([k, both]) => [k, both[LANG]])); PROMPT = Object.fromEntries(asks.prompts.map(p => [p.id, p.text[LANG]])); NAME = Object.fromEntries(asks.prompts.map(p => [p.id, p.name[LANG]]))
  document.documentElement.lang = LANG === 'en' ? 'en' : 'zh-Hans'; document.title = T.title
  dressTop(); dressBar(); dressRest()
}
/** 点右上角：不重新载入。字当场换掉，舞台在后面按新的语言搭好再换上；看到哪、展开了什么都留着 */
function translate(lang) {
  if (playing != null) film(false)
  sound = null; $('toast').classList.remove('on')
  try { sessionStorage.setItem('lang', lang); localStorage.setItem('lang', lang) } catch {}
  const url = new URL(location.href); url.searchParams.set('lang', lang); url.hash = ''; history.replaceState(null, '', url) // 网址里写的最优先，不改它，刷新就又回去了
  const seen = scrollY > P() * (TOTAL - 0.5) && ['install', 'all', 'worry', 'why', 'tower', 'foot'].map($).findLast(n => n.getBoundingClientRect().top < innerHeight / 2), top = seen && seen.getBoundingClientRect(), into = seen && Math.max(0, -top.top) / top.height
  const opened = [...document.querySelectorAll('#all [aria-expanded=true]')].map(b => b.getAttribute('aria-controls')), now = topic, back = open
  speakIn(lang); dress(); topic = null; show(now); if (back) toggle(true, false)
  for (const id of opened) document.querySelector(`[aria-controls="${id}"]`)?.click()
  if (seen) { const box = seen.getBoundingClientRect(); scrollBy({ top: box.top + into * box.height - Math.max(0, top.top), behavior: 'instant' }) }
  $('lang').focus({ preventScroll: true }); tower?.say()
  if (!document.body.classList.contains('flat') && document.body.dataset.ready) { stage = null; setTimeout(() => setStage().catch(() => location.reload()), 30) } // 先让新的字画出来
}

// ── 舞台 ──
let turn = 0, landed; const later = new Promise(done => { landed = done }) // 开场演完，或者往下滚了：这时才取后面的视频、搭最底下那座塔，不和开场抢
const watch = new ResizeObserver(() => size())
/** 搭一个舞台，搭好了再换下原来的；中间又换了语言，这一个就不要了 */
async function setStage() {
  const mine = ++turn, old = $('stage'), fresh = old.cloneNode(false); fresh.style.visibility = 'hidden'; old.after(fresh)
  const made = await createStage(fresh, { later, foot: () => document.body.classList.contains('guiding') || playing != null ? 0 : foot.offsetHeight + 34 }).catch(error => { fresh.remove(); throw error })
  if (mine !== turn) { made.close(); fresh.remove(); return }
  worked?.close(); watch.unobserve(old); old.remove(); fresh.style.visibility = ''; stage = worked = made; watch.observe(fresh); size()
}
const pin = $('pin'), box = $('scroll'), foot = $('hello'); let stage = null, worked = null /* 台上摆着的那个；stage 空着时它停在最后一帧 */, tower = null, playing = null, sound = null
const P = () => pin.clientHeight, stageEnd = () => P() * (TOTAL - 0.4)
const go = i => scrollTo({ top: pageOf(i) * P(), behavior: still || Math.abs(pageOf(i) - scrollY / P()) > 5 ? 'instant' : 'smooth' })
const size = () => stage?.resize()
box.style.height = `calc(${TOTAL} * 100svh)`
/** 播放影片：同一个舞台按时间走，配乐是成片那一条。放完、滚动或再点一下就回到网页 */
function film(on) {
  if (!stage) return
  if (on) { landed(); toggle(false, false); scrollTo({ top: 0, behavior: 'instant' }); sound ??= new Audio(`./film-${LANG}.mp3`); sound.currentTime = 0; sound.play().catch(() => {}); playing = performance.now() } else { playing = null; sound?.pause(); last = performance.now(); clock[0] = LENGTH[0] }
  document.body.classList.toggle('playing', on); $('play').textContent = on ? T.stop : T.play; size()
}
const clock = LENGTH.map((n, i) => still && !i ? n : 0), age = LENGTH.map(() => 0), poster = [0, 3.8, 3.6, 5.9, 7.7, 8.4, 2.8, 6, 6.2, 2.4, 9.5]; let last = performance.now(), spin = 0
function frame(n) {
  requestAnimationFrame(frame)
  const dt = Math.min(0.05, (n - last) / 1000); last = n
  if (playing != null) {
    if (sound && !sound.paused) { const off = (n - playing) / 1000 - sound.currentTime; if (Math.abs(off) > 0.05) playing += off * 1000 * (Math.abs(off) > 0.5 ? 1 : 0.1) } // 画面跟着声音
    const t = (n - playing) / 1000
    if (scrollY > 40) return film(false)
    if (t >= FILM.duration) { film(false); return scrollTo({ top: P() * (TOTAL - 1), behavior: 'instant' }) }
    const s = FILM.at(Math.max(0, t)); stage.draw(s.pos, s.clock, n / 1000); return
  }
  const page = scrollY / P(), pos = posAt(page), under = scrollY - P() * (TOTAL - 1)
  if (!still) clock[0] += dt * (pos > 0.02 && clock[0] < 5 ? 4 : 1) // 没看完开头就往下滚：把开头快进完
  for (let i = 1; i < clock.length; i++) { const far = Math.abs(pos - i); clock[i] = far < 0.03 ? still ? poster[i] : (clock[i] + dt) % LOOP[i] : far < 0.6 ? clock[i] : 0; age[i] = far < 0.03 ? age[i] + dt : far < 0.6 ? age[i] : 0 }
  if (under < P()) {
    const all = TOPICS.filter(t => pos >= t.at[0] && pos < t.at[1]); if (held && !all.includes(held)) held = null
    show(held ?? (all.length > 1 && !open && clock[4] > LOADED[0] && clock[4] < LOADED[1] ? all[1] : open && all.includes(topic) ? topic : all[0]))
    document.body.classList.toggle('landed', clock[0] > 4.6 && pos < 0.16); if (clock[0] > 5 || pos > 0.1) landed()
    stage?.draw(pos, clock, still ? 0 : n / 1000, still ? age.map(() => 9) : age)
  }
  const top = $('tower').getBoundingClientRect().top; if (tower && top < innerHeight && top > -innerHeight) { spin = still ? tower.still : (spin + dt) % tower.LOOP; tower.draw(spin) } else spin = 0
}
const LOADED = [14.2, 17.2] // AIDA 那一节的钟走到这一段，演的是装备栏
dress(); show(TOPICS[0])
try { if (new URLSearchParams(location.search).has('open')) toggle(true, false) } catch {}
try {
  await Promise.all(['900 40px Lat', '500 40px Lat', '900 40px Hei', '500 40px Hei', '700 40px Din', '700 40px Code'].map(f => document.fonts.load(f, '让A')))
  let said; do { said = LANG; await setStage() } while (said !== LANG) // 还没搭好就换了语言：再搭一次
  watch.observe(foot)
  if (scrollY > innerHeight * 0.3) clock[0] = LENGTH[0]
  requestAnimationFrame(frame)
  document.body.dataset.ready = '1'
  later.then(() => createTower($('tower'), { pages: './show/pages/' })).then(t => { tower = t; t.say() }).catch(error => console.error(error))
} catch (error) { // 没有三维也要能装、能看懂
  console.error(error); document.body.classList.add('flat', 'landed'); toggle(false, false); $('wait').textContent = T.flat; document.body.dataset.ready = '1'
}
window.site = { go, clock, toggle, get stage() { return stage } } // 检查脚本用
