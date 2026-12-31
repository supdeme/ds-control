// 总谱：文案和时间。网页和视频读的是同一份。
//
// 整部片子是一条从上到下的长卷，手柄一路往下飞。状态只有两样：
//   pos   走到长卷的哪里。0 是首屏，1 是第一节；中间的小数是在路上。
//   clock 每一节自己的钟（秒）。网页停在一节就让它自己循环；视频按下面的 FILM 走。
// 画面只由 stage.draw(pos, clock, now) 画。
//
// 中英两份文案在 WORDS 里，键一一对应。网址带 ?lang=en 就是英文，动画和时间全都一样。
// 不翻译的词：DS Control、DualSense、Vibe Coding、Agent、Free Dive、AIDA、Hop、Reach、Snap Memo、Reminders、issue、Computer Use、命令行。
import { curve, DIVE, SURGE } from './flight.js'

const chosen = () => { if (typeof location === 'undefined') return null; const asked = new URLSearchParams(location.search).get('lang'); if (asked) return asked; try { return sessionStorage.getItem('lang') } catch { return null } }
export let LANG = chosen() === 'en' ? 'en' : 'zh' // 网址里写的优先，其次是右上角点过的
// 网页上换语言不重新载入：跟着文案走的东西都写在 worded 里，现在算一遍，换了语言再算一遍；然后舞台重新搭一个。
const followers = []
export const worded = act => { followers.push(act); act() }
export const speakIn = lang => { LANG = lang; followers.forEach(act => act()) }

const WORDS = {
  pain: { zh: ['我们伏案太久了。'], en: ['We’ve been hunched', 'over for too long.'] },
  painTall: { zh: ['我们伏案', '太久了。'], en: ['We’ve been', 'hunched over', 'for too long.'] },
  slogan: { zh: [['让键盘歇一歇。'], '你也是。'], en: [['Give your keyboard', 'a rest.'], 'Yourself too.'] },
  sub: { zh: 'DS Control：把 DualSense 手柄变成你的 Vibe Coding 搭档', en: 'DS Control: Turn your DualSense into a Vibe Coding companion' },
  wireless: { zh: '真无线。', en: 'Truly wireless.' }, wirelessSub: { zh: '语音、触感、自适应扳机，蓝牙全支持。', en: 'Voice, haptics and adaptive triggers, all over Bluetooth.' },

  talk: { zh: '开口，即输入。', en: 'Speak. It types.' }, talkSub: { zh: '按住触控板说话，松开即停。', en: 'Hold the touchpad to talk. Release to stop.' }, hold: { zh: '按住说话', en: 'Hold to talk' },
  said: { zh: ['把登录页改成深色，', '按钮也跟着换。'], en: ['Make the login page dark.', 'Match the button too.'] },
  shout: { zh: ['MAX TOKENS！', 'LOCK IN！', '加油！', '一次写对！'], en: ['MAX TOKENS!', 'LOCK IN!', 'LET’S GO!', 'NO MISTAKES!'] }, // 说着说着就喊起来了
  guard: { zh: [['L1', '按住'], ['↓', '武装'], ['R2', '压到底']], en: [['L1', 'Hold'], ['↓', 'Arm'], ['R2', 'Pull']] }, guardSub: { zh: '三段式回车保险，确认之后才发送。', en: 'Return Safety: three steps, zero accidental sends.' },
  login: { zh: ['欢迎回来', '用户名', '输入用户名', '密码', '输入密码', '登录'], en: ['Welcome back', 'Username', 'Your username', 'Password', 'Your password', 'Sign in'] },
  agentDone: { zh: '登录页现在是深色了，按钮也一起换了。', en: 'The login page is dark now, button included.' },

  pick: { zh: '一只手柄，就是完整的鼠标。', en: 'A full mouse, in your hands.' }, isMouse: { zh: '手柄即鼠标', en: 'It’s a mouse.' }, pickCap: { zh: ['摇杆移动光标', 'Reach 直达点击'], en: ['Glide with the stick', 'Reach any button'] },
  columns: { zh: ['待办', '进行中', '完成'], en: ['To do', 'Doing', 'Done'] }, cards: { zh: ['登录页', '首页动效', '发版说明', '支付接口', '深色主题'], en: ['Login', 'Motion', 'Release', 'Payments', 'Dark mode'] },
  pickTags: { zh: { stick: '左摇杆 移动', drag: '按住 ✕ 拖动', reach: '双击 L1', pad: '十字键 选择', open: '✕ 打开' }, en: { stick: 'Left stick: move', drag: 'Hold ✕ to drag', reach: 'Double-tap L1', pad: 'D-pad: jump', open: '✕ Open' } },

  dive: { zh: 'Free Dive', en: 'Free Dive' }, diveSub: { zh: ['手柄门禁的 Computer Use。', 'Agent 操作电脑，每一步由你授权。'], en: ['Computer Use, gated by your controller.', 'The Agent acts. You authorize every step.'] },
  diveCap: { zh: '每一步，经你授权', en: 'You authorize every step' }, knock: { zh: '噔', en: 'DUN' },
  task: { zh: { app: '报销', fields: ['项目', '金额', '发票'], values: ['上海出差', '¥ 1,286.00'], file: '发票.pdf', trash: '废纸篓', drop: '拖到这里', submit: '提交', sent: '已提交', steps: ['打开 “报销”', '拖动 “发票.pdf”', '点 按钮 “提交”', '删除 “发票.pdf”'] }, en: { app: 'Expenses', fields: ['Project', 'Amount', 'Receipt'], values: ['Shanghai trip', '$ 1,286.00'], file: 'receipt.pdf', trash: 'Trash', drop: 'Drop it here', submit: 'Submit', sent: 'Submitted', steps: ['Open “Expenses”', 'Drag “receipt.pdf”', 'Press button “Submit”', 'Delete “receipt.pdf”'] } },
  gate: { zh: ['授权', '拒绝'], en: ['Allow', 'Deny'] }, kept: { zh: '已拦截', en: 'Blocked' },

  aida: { zh: 'AIDA', en: 'AIDA' }, aidaSub: { zh: ['Artificial Intelligence', 'Digital Assistant'], en: ['Artificial Intelligence', 'Digital Assistant'] }, aidaCap: { zh: '一句话，改一切设置', en: 'One sentence changes any setting' }, aidaCall: { zh: 'L1 + R1 呼出', en: 'L1 + R1 to summon' },
  chat: { zh: ['扳机调硬，震感加强，L2 加 □ 新建标签页，换夜航主题，每 45 分钟提醒喝水，常用的放进装备栏', '把周报发给 BOSS', '帮我回一句：方案通过'], en: ['Firmer triggers, stronger haptics, L2 + □ opens a new tab, Night Flight theme, water every 45 min, favorites in my Loadout', 'Send the weekly report to BOSS', 'Draft a reply: plan approved'] },
  chatDone: { zh: ['已全部改好。', '已发送。'], en: ['All set.', 'Sent.'] }, im: { zh: ['BOSS', '新方案能定吗？'], en: ['BOSS', 'Can we go with the new plan?'] },
  mail: { zh: { app: '邮件', to: '收件人', name: 'BOSS', about: '主题', title: '周报', send: '发送', sent: '已发送' }, en: { app: 'Mail', to: 'To', name: 'BOSS', about: 'Subject', title: 'Weekly report', send: 'Send', sent: 'Sent' } }, thinking: { zh: '正在思考…', en: 'Thinking…' }, themes: { zh: ['酸雨', '红线', '光网', '雾岸', '夜航'], en: ['Acid Rain', 'Red Line', 'Grid', 'Fog Coast', 'Night Flight'] },
  chatName: { zh: '新会话', en: 'New chat' }, running: { zh: '正在使用 DS Control…', en: 'Using DS Control…' }, reply: { zh: '方案已通过，今天可以开始。有需要随时找我。', en: 'The plan is approved. You can start today. Ping me anytime.' }, water: { zh: '喝水', en: 'Water' },
  pull: { zh: ['登录页改成深色', '#43 · 可以合并'], en: ['Make the login page dark', '#43 · Ready to merge'] }, // 装备栏里点开的那条 PR，就是开头说的那件事
  aidaDive: { zh: { steps: ['打开 “邮件”', '填写 收件人', '点 按钮 “发送”'] }, en: { steps: ['Open “Mail”', 'Fill in To', 'Press button “Send”'] } },
  changes: { zh: ['把扳机调硬', '把震感加强', '改一个键位', '换一套主题', '设一个提醒', '配好装备栏', '按住 L2 + R2', '松手就打开', '替你发周报', '替你回消息'], en: ['Tighten triggers', 'Boost haptics', 'Remap a key', 'Switch theme', 'Set a reminder', 'Set up a Loadout', 'Hold L2 + R2', 'Let go to open', 'Send the report', 'Draft a reply'] },

  hop: { zh: 'Hop', en: 'Hop' }, hopSub: { zh: '多机跳转。一只手柄，操作你的每台电脑。', en: 'One controller. Every computer you own.' }, hopCap: { zh: 'Hop 多机跳转', en: 'Hop between computers' }, hopKey: { zh: '按住 L1，按 △', en: 'Hold L1, tap △' },
  orders: { zh: ['跑一遍测试', '写更新说明'], en: ['Run the tests', 'Write the changelog'] },

  remind: { zh: '手柄，会开口提醒你。', en: 'A controller that speaks up.' }, remindCap: { zh: 'Reminders 提醒', en: 'Reminders' },
  bells: { zh: [['10:45', '记得喝点水哦。'], ['12:00', '该吃午饭了。'], ['14:55', '五分钟后开会。'], ['16:30', '看看远处，歇歇眼睛。']], en: [['10:45', 'Remember to drink some water.'], ['12:00', 'Lunch is waiting.'], ['14:55', 'Meeting in five minutes.'], ['16:30', 'Look far. Rest your eyes.']] },

  memo: { zh: '灵感开口，立成记录。', en: 'Say it. It’s saved.' }, memoCap: { zh: 'Snap Memo 随手记', en: 'Snap Memo' }, idea: { zh: ['登录页的按钮，', '密码空着也能点。'], en: ['The login button works', 'with an empty password.'] },
  memoTags: { zh: { start: '双击 R1', stop: '再双击 R1', save: '✕ 保存' }, en: { start: 'Double-tap R1', stop: 'Double-tap R1', save: '✕ Save' } },
  form: { zh: { stamp: '12月23日 15:30', to: '去向', repo: '提 issue 到 you/app', save: '保存' }, en: { stamp: 'Dec 23, 15:30', to: 'To', repo: 'Issue in you/app', save: 'Save' } },
  repoPage: { zh: { name: ['you', 'app'], tabs: ['Code', 'Issues', 'Pull requests'], title: '登录页：密码为空时按钮仍可点击', now: '#42 · 刚刚由 Snap Memo 创建', old: [['首页加载时动画卡顿', '#41 · 昨天'], ['深色主题下链接对比度不足', '#38 · 3 天前'], ['导出文件缺少时间戳', '#35 · 上周']] }, en: { name: ['you', 'app'], tabs: ['Code', 'Issues', 'Pull requests'], title: 'Login button works with an empty password', now: '#42 · opened just now by Snap Memo', old: [['Home page animation stutters on load', '#41 · yesterday'], ['Links are hard to read in dark mode', '#38 · 3 days ago'], ['Exported files have no timestamp', '#35 · last week']] } },

  lab: { zh: '还有实验室。', en: 'And then, the Lab.' }, labs: { zh: ['空中绘画', '掷骰子'], en: ['Air drawing', 'Dice'] }, labHow: { zh: ['转动手柄瞄准，R2 落笔', '摇一摇，每次碰撞都有手感'], en: ['Aim with the controller, ink with R2', 'Shake it. Feel every hit'] },

  walk: { zh: '离开桌面，工作继续。', en: 'Leave the desk. Keep working.' }, stand: { zh: ['已经用了一阵子了，', '起来活动一下吧。'], en: ['You’ve been at it for a while.', 'How about a little stretch?'] }, stroll: { zh: ['顺手把首页', '也改了。'], en: ['Update the', 'home page too.'] }, spine: { zh: ['伏案', '舒展'], en: ['Hunched', 'Upright'] },

  closing: { zh: ['把健康的身体，', '留给更强的模型。'], en: ['Stay healthy.', 'Stronger models are coming.'] },
  all: { zh: ['一只 DualSense 手柄。', '操作你的每台电脑，指挥你的 Agent。', '开源，属于每个人。'], en: ['One DualSense controller.', 'Run your computers. Command your Agents.', 'Open source, for everyone.'] },
  repo: { zh: 'github.com/Lunar13737/ds-control', en: 'github.com/Lunar13737/ds-control' }, site: { zh: 'lunar13737.github.io/ds-control', en: 'lunar13737.github.io/ds-control' }, // repo 网页也拿去拼下载地址；site 只有片尾用，二维码在 qr.js
  credit: { zh: '手柄模型 AHarmlessPotato（CC BY 4.0）· 人物 Humaaans，Pablo Stanley · 图标 Lucide（ISC）· 与索尼无关联', en: 'Controller model by AHarmlessPotato (CC BY 4.0) · People: Humaaans by Pablo Stanley · Icons: Lucide (ISC) · Not affiliated with Sony' },
  tower: { zh: ['一版一版，', '叠出来的。'], en: ['Built up,', 'one version at a time.'] }, commits: { zh: '次提交', en: 'commits' },
  // 网页的页脚：仓库、友情链接、鸣谢，和 README 一致。片子里没有
  foot: { zh: { friends: '友情链接', links: [['吴泰霖实验室', '西湖大学', 'https://ai4s.lab.westlake.edu.cn'], ['BuildArena', '大模型能不能造出一座桥、一辆车、一枚火箭？', 'https://build-arena.github.io'], ['原力引擎', 'UniForce AI', 'https://www.uniforceai.com/']], thanks: '鸣谢', words: 'DS Control 最早在原力引擎内部试用，谢谢大家早期的测试和反馈。' }, en: { friends: 'Friends', links: [['Tailin Wu Lab', 'Westlake University', 'https://ai4s.lab.westlake.edu.cn'], ['BuildArena', 'Can language models build a bridge, a car, a rocket?', 'https://build-arena.github.io'], ['UniForce AI', '原力引擎', 'https://www.uniforceai.com/']], thanks: 'Thanks', words: 'DS Control was first used and tested inside UniForce AI. Thank you to everyone there for the early feedback.' } },
  nav: { zh: ['滚动浏览', '播放影片', 'EN'], en: ['Scroll', 'Play film', '中文'] },
}
export let COPY
worded(() => { COPY = Object.fromEntries(Object.entries(WORDS).map(([key, both]) => [key, both[LANG]])) })
// stand 和喝水那两句，中英文都是应用里手柄真的会说的（assets/reminders/lines.json）；其余三句是用户用 dsctl alarm add 自己加的那种。

// 真跑一次 Agent 的输出，原样；最后一句英文版是译文。[发出以后的钟（after）走到第几秒出来, 工具, 参数]
export let AGENT
worded(() => { AGENT = [
  [6.0, 'Glob', '**/*'], [6.25, 'Read', 'index.html'], [6.5, 'Read', 'styles/theme.css'], [6.75, 'Read', 'styles/button.css'], [7.0, 'Read', 'styles/login-old.css'],
  [7.5, 'Update', 'styles/theme.css'], [8.5, 'Update', 'styles/button.css'], [9.3, '', COPY.agentDone],
] })
// 说出来的命令行：都是 dsctl 真有的写法
export let CLI
worded(() => { CLI = ['dsctl trigger effect change my-wall firmer', 'dsctl cue change my-tap stronger', 'dsctl bind hold l2 then square keys cmd+t', 'dsctl theme use nightFlight', `dsctl alarm add every 45m --name ${COPY.water}`] })

/** 说话的节奏：每个字第几秒出口。words 是 [词, 第几秒]；词里紧、词间松，不是一下一下的节拍器 */
export const speak = (words, start, gap = LANG === 'en' ? 0.02 : 0.05) => words.flatMap(([word, t]) => [...word].map((_, i) => start + t + i * gap))
export let SPOKEN
worded(() => { SPOKEN = LANG === 'en'
  ? speak([['Make ', 0], ['the ', 0.1], ['login ', 0.18], ['page ', 0.32], ['dark.', 0.44], ['Match ', 0.76], ['the ', 0.88], ['button ', 0.95], ['too.', 1.1]], 1.25)
  : speak([['把', 0], ['登录页', 0.08], ['改成', 0.28], ['深色，', 0.43], ['按钮', 0.76], ['也', 0.89], ['跟着', 0.97], ['换。', 1.12]], 1.25) })
export const SHOUTED = [2.7, 3.08, 3.42, 3.72], FOLD = 4.28 // 喊出来的那几句第几秒蹦出来；松开触控板，它们也收成一行字

// 发送走应用默认的三段回车保险（docs/USAGE.md 第 6 条，Configuration+Input.swift 的 returnArmDefault）：
//   按住 L1，按 ↓ 武装（手柄轻震一下），R2 先压到墙上（只是预览），压穿到底才发一次回车。L1 全程不松。
export const GUARD = { l1: 4.85, down: 5.3, pull: 5.72, wall: 5.92, push: 6.42, sent: 6.52, free: 6.8 }
const WAIT = GUARD.sent - 5.0 // 下面 AGENT 和舞台里“发出去以后”的时刻都以“5.0 秒发出”来写，整体往后推这么多
export const after = c1 => c1 - WAIT

// 0 首屏 1 说话 2 光标 3 Free Dive 4 AIDA 5 Hop 6 提醒 7 随手记 8 实验室 9 起来走走 10 结尾
export const LENGTH = [6.8, 10.6 + WAIT, 7.9, 10.6, 23.4, 10.5, 9.7, 6.8, 6.9, 8.0, 12] // 视频里每一节的钟走多长
export const LOOP = [Infinity, 13.4, 10.4, 13.1, 25.2, 12.7, 11.8, 9, 8.6, 10, Infinity] // 网页里走到多长从头再来：比视频多留一段，让手柄飞回原位；落版只演一遍
export const GAP = [2.4, 1.4, 2, 1.4, 1.4, 1.4, 1.4, 1.4, 1.4, 1.4] // 从上一节到下一节隔几屏。网页上就是滚这么远，一比一
export const PAGES = GAP[0]
/** 长卷走到 pos 时，画面顶边在第几屏 */
export const pageAt = pos => GAP.reduce((sum, gap, i) => sum + gap * Math.min(1, Math.max(0, pos - i)), 0)

// 视频：飞的那段按表给快慢。先绷紧，断开时一下子掉下去，经过「真无线」时放慢让人读
const FLY = [[0, 0], [0.9, 0.17], [1.4, 0.236], [1.75, 0.3], [2.3, 0.45], [3.5, 0.55], [4.8, 1]], SKIP = [[0, 0], [0.4, 0.2], [0.7, 0.6], [1.0, 0.88], [1.4, 1]] // 后面普通的两节之间：1.4 秒
export const FLIGHTS = GAP.map((_, i) => ({ 0: FLY, 1: SURGE, 2: DIVE, 5: SURGE })[i] ?? SKIP) // 1、5 是潮水漫过来，2 是扎进水里
export const FILM = {
  fps: 30,
  duration: LENGTH.reduce((a, b) => a + b) + FLIGHTS.reduce((a, f) => a + f.at(-1)[0], 0),
  at(t) {
    const clock = LENGTH.map(() => 0); clock[0] = t
    for (let i = 0, start = 0; ; i++) {
      const end = start + LENGTH[i], next = end + (FLIGHTS[i]?.at(-1)[0] ?? 0)
      if (i) clock[i] = Math.min(LENGTH[i], t - start)
      if (t < end || !FLIGHTS[i]) return { pos: i, clock }
      if (t < next) return { pos: i + curve(FLIGHTS[i], t - end), clock }
      start = next
    }
  },
}
/** 第 i 节从视频的第几秒开始（查画面用） */
export const startOf = i => LENGTH.slice(0, i).reduce((a, b) => a + b, 0) + FLIGHTS.slice(0, i).reduce((a, f) => a + f.at(-1)[0], 0)

// 网页：滚到第几屏 → 长卷走到哪。每一节停 DWELL 屏，那段时间它自己演
export const DWELL = 1.2
export const TOTAL = GAP.reduce((a, b) => a + b + DWELL, 1)
export const posAt = page => { for (let i = 0; i < GAP.length; i++) { if (page < GAP[i]) return i + Math.max(0, page) / GAP[i]; page -= GAP[i] + DWELL; if (page < 0) return i + 1 } return GAP.length }
/** 反过来：第 i 节停在第几屏 */
export const pageOf = i => GAP.slice(0, i).reduce((a, b) => a + b + DWELL, 0) - (i ? DWELL * 0.6 : 0)
