// 网页自己的字，中英一对。宣传片里已经有的（标语、每节标题、页脚）在 show/score.js；每个功能的详细说明在 guide.json；提示词在 docs/agent-prompts.json。
/** Takes the download's mark off this one app and opens it (docs/INSTALL.md). */
const MAC_LET = 'xattr -dr com.apple.quarantine "/Applications/DS Control.app" && open "/Applications/DS Control.app"'
const FAQ = 'https://support.microsoft.com/en-us/windows/security/threat-malware-protection/smart-app-control-frequently-asked-questions'
export const WORDS = {
  title: { zh: 'DS Control：用 PS5 手柄操作电脑', en: 'DS Control: run your computer with a PS5 controller' },
  play: { zh: '播放影片', en: 'Play film' }, stop: { zh: '停止播放', en: 'Stop' }, install: { zh: '安装', en: 'Install' }, all: { zh: '全部提示词', en: 'All prompts' }, other: { zh: 'EN', en: '中文' }, otherLabel: { zh: 'Switch to English', en: '切换到中文' },
  wait: { zh: '正在加载动画', en: 'Loading the animation' },
  hello: { zh: '把提示词发送给你的 Agent，或下载后自行安装', en: 'Paste the prompt to your Agent, or download and install it yourself' },
  copy: { zh: '复制', en: 'Copy' }, copied: { zh: '已复制', en: 'Copied' }, failed: { zh: '请手动复制', en: 'Copy it by hand' },
  toast: { zh: ['提示词已复制。', '粘贴到你的 Agent 并发送。'], en: ['Copied.', 'Open your Agent, paste, send.'] }, noAgent: { zh: '还没有 Agent？', en: 'No Agent yet?' },
  sorry: { zh: ['浏览器未允许自动复制。', '文字已选中，请手动复制。'], en: ['Your browser blocked the copy.', 'The text is selected. Copy it yourself.'] },
  system: { zh: '电脑系统', en: 'Your computer' }, get: { zh: { windows: '下载 Windows 版', mac: '下载 macOS 版' }, en: { windows: 'Download for Windows', mac: 'Download for macOS' } }, runs: { zh: { windows: '64 位 Windows 11', mac: 'Apple Silicon，macOS 14 起' }, en: { windows: '64-bit Windows 11', mac: 'Apple silicon, macOS 14+' } },
  got: { zh: ['正在下载。', '如果系统不让打开，'], en: ['Downloading.', 'If your system won’t open it,'] }, blocked: { zh: '看这里', en: 'look here' },
  demo: { zh: '复制演示提示词', en: 'Copy demo prompt' }, demoInstall: { zh: '复制安装提示词', en: 'Copy install prompt' }, more: { zh: '向下滚动，浏览功能', en: 'Scroll to see what it does' },
  close: { zh: '收起说明', en: 'Close' }, whole: { zh: '查看全文', en: 'Read it in full' }, keys: { zh: '按键操作', en: 'Which buttons' }, ask: { zh: '常见问题', en: 'You may wonder' },
  try: { zh: '由你的 Agent 演示', en: 'Have your Agent show you' }, tryInstall: { zh: '发送给你的 Agent', en: 'Send this to your Agent' }, needs: { zh: '需要先安装 DS Control。', en: 'Install DS Control first.' }, sections: { zh: '功能', en: 'Features' },

  setup: { zh: '一段提示词，完成安装。', en: 'One message sets it up.' },
  steps: {
    zh: [['复制', '选择你的电脑系统，点击“复制”。'], ['发送', '粘贴到电脑上的 Agent，例如 Claude Code、Codex。'], ['按提示操作', 'Agent 会完成下载、安装和检查。需要你授予系统权限时，它会逐步说明。']],
    en: [['Copy', 'Choose your system and press Copy.'], ['Paste', 'Send it to the Agent on your computer, such as Claude Code or Codex.'], ['Follow along', 'It downloads, installs and checks. When the system needs you to click Allow, it tells you where, step by step.']],
  },
  need: { zh: ['使用要求', 'PS5 的 DualSense 手柄', ['windows', 'Windows：64 位 Windows 11'], ['mac', 'Mac：Apple Silicon 芯片，macOS 14 或更高版本']], en: ['You need', 'A PS5 DualSense controller', ['windows', 'A 64-bit Windows 11 PC'], ['mac', 'or a Mac with Apple silicon, macOS 14 or later']] },
  getAgent: {
    zh: ['还没有 Agent？', 'Agent 是能够代替你操作电脑的 AI。选择一款安装，再返回这里复制提示词。', [['DeepSeek Harness', '提供桌面应用，无需命令行，适合初次使用', 'https://www.deepseek.com/en/download/'], ['Codex', '使用 ChatGPT 账号登录', 'https://github.com/openai/codex'], ['Claude Code', '需要付费的 Claude 账号', 'https://code.claude.com/docs/en/setup']]],
    en: ['No Agent yet?', 'An Agent is an AI that can work your computer for you. Pick one, install it, then come back for the message.', [['DeepSeek Harness', 'A desktop app, no command line. Good for a first try', 'https://www.deepseek.com/en/download/'], ['Codex', 'Sign in with your ChatGPT account', 'https://github.com/openai/codex'], ['Claude Code', 'Needs a paid Claude account', 'https://code.claude.com/docs/en/setup']]],
  },
  /** 自行安装：每个系统一份。一步是一段字，或 [字, 要粘贴的命令]，或 [字, { 链接的字, 网址 }] */
  byHand: {
    zh: { title: '自行安装', older: '全部版本', why: ['系统为什么会拦：DS Control 免费、开源，没有花钱向苹果和微软买证书，系统不认识它。全部代码都是公开的，不放心可以逐行核对。', '查看代码'], steps: {
      windows: ['点击下方按钮下载，然后双击打开文件，点击“安装”。', '如果出现“Windows 已保护你的电脑”，点击“更多信息 › 仍要运行”。', ['如果提示被“智能应用控制”阻止，就没有“仍要运行”可点，只有关闭它才能安装。它保护的是整台电脑，关闭后其他未知软件也不再被它拦截；较新的 Windows 11 可以重新打开，较旧的需要重置或重装系统。是否关闭由你决定。', { words: '微软的说明', href: FAQ }], '决定关闭的话：在 Windows 的搜索框里搜“智能应用控制”，打开它，选择“关闭”，再重新打开安装文件。'],
      mac: ['点击下方按钮下载，打开文件，把 DS Control 拖进“应用程序”。', ['在“终端”里运行下面这一行，DS Control 就会打开。它只去掉 DS Control 的下载标记，不改系统的其他保护。', MAC_LET], '不想用终端，也可以先打开一次，被拦后前往“系统设置 › 隐私与安全性”，点击“仍要打开”。', '按提示允许辅助功能、输入监控和麦克风权限。'] } },
    en: { title: 'Rather do it yourself?', older: 'All versions', why: ['Why your system stops it: DS Control is free and open source, and we did not buy a certificate from Apple or Microsoft, so the system does not know it. All of the code is public; you can check every line.', 'See the code'], steps: {
      windows: ['Download it with the button below, double-click the file and press Install.', 'If you see "Windows protected your PC", choose More info › Run anyway.', ['If Smart App Control blocked it, there is no Run anyway, and it only installs with that turned off. It protects the whole computer, so other unknown apps are then no longer stopped by it either. A recent Windows 11 lets you turn it back on; an older one has to be reset or reinstalled. It is your call.', { words: 'What Microsoft says', href: FAQ }], 'If you decide to: search Windows for "Smart App Control", open it, choose Off, then open the installer again.'],
      mac: ['Download it with the button below, open the file and drag DS Control onto Applications.', ['Run this line in Terminal and DS Control opens. It takes the download mark off DS Control and changes nothing else.', MAC_LET], 'Rather not use Terminal? Open it once, let macOS stop it, then choose Open Anyway in System Settings › Privacy & Security.', 'Allow Accessibility, Input Monitoring and Microphone when asked.'] } },
  },
  list: { zh: '选择功能，由 Agent 演示。', en: 'Pick one. Your Agent will show you.' }, listSub: { zh: '复制提示词并发送给 Agent，它会现场演示，并教你如何使用。', en: 'Copy a prompt and send it to your Agent. It does it on the spot, then teaches you.' }, about: { zh: '这是什么', en: 'What is this' },
  worry: { zh: '使用前的常见疑问', en: 'Fair questions, first time' },
  worries: {
    zh: [['需要付费吗？', 'DS Control 免费且开源。部分 Agent 需要付费账号，费用由其提供方收取。'], ['不会写代码可以使用吗？', '可以。安装和设置都能交给 Agent，你只需要说话和按键。'], ['语音内容会传到哪里？', 'DS Control 不识别语音，只负责触发输入法的语音键，声音由你选择的输入法处理。开启“录完自动整理”后，随手记的文字会发送给你选择的 Agent；该选项默认关闭。'], ['手柄还能用于游戏吗？', '可以。游戏处于前台时，DS Control 会自动让出手柄。'], ['如何暂停或停止？', '按住 R3，再将 R2 压到底，即可锁定手柄，重复一次解锁。Agent 正在操作电脑时，同时按住 Create 和 Options，可立即停止。'], ['如何卸载？', 'Mac：退出后移到废纸篓。Windows：在“已安装的应用”中卸载。也可以交给 Agent 完成。随手记和设置会保留，Windows 的键盘驱动需要另行卸载。', ['权限与数据说明', 'zh-Hans.md']]],
    en: [['Does it cost anything?', 'DS Control is free and its code is open. Your Agent may need a paid account of its own; that goes to its maker.'], ['I can’t code. Can I use it?', 'Yes. Leave installing and setting up to your Agent. You talk and press buttons.'], ['Where does my voice go?', 'DS Control does not recognise speech. It presses your dictation app’s key, and that app handles the sound. If you turn on "Tidy after recording", the text of your memos goes to the Agent you chose. It is off by default.'], ['Can I still play games with it?', 'Yes. While a game is in front, DS Control steps aside.'], ['How do I stop it?', 'Hold R3 and pull R2 all the way to lock the controller. Do it again to unlock. While an Agent is working your computer, hold Create and Options together to stop it at once.'], ['What if I don’t want it any more?', 'Mac: quit it and move it to the Trash. Windows: uninstall it from Installed apps. Or ask your Agent to remove it. Your memos and settings stay, and the keyboard driver on Windows is removed separately.', ['Permissions and data', 'md']]],
  },
  why: { zh: '为什么叫 DS Control？', en: 'Why is it called DS Control?' },
  whySub: { zh: '本节完全是作者的私货。从字面上看，DS Control 指用 DS 手柄控制电脑和 Agent。但其实：', en: 'This part is pure self-indulgence from the author. Taken literally, it means using a DS controller, the DualSense, to control your computer and your Agents. But really:' },
  whys: {
    zh: [['DS', '《死亡搁浅》Death Stranding', '2022 年，《死亡搁浅》引入了 DS 手柄的自适应扳机和触觉反馈，作者为此斥重金购入了自己的第一只 DS 手柄，体验之后深受震撼。用这样的触觉交互去做一些事情，这颗种子由此埋下。'], ['CONTROL', '《控制》Control', '由 Remedy 开发的游戏，作者非常喜欢它的美术风格。2020 年上半年，受新冠疫情影响，作者仍在家中上网课。为了这一款游戏，作者购置了一台当时全新的 1650 Ti 游戏本，并注册 Epic 平台，全价购入。其间，一台电脑播放网课，另一台电脑在专心游玩《控制》。']],
    en: [['DS', 'Death Stranding', 'In 2022 the game took up the DualSense’s adaptive triggers and haptics, and I splurged on my first DualSense to feel them. I was stunned. That planted a seed: one day I would make something with touch like this.'], ['CONTROL', 'Control', 'A game by Remedy, and I love its art style. In the first half of 2020 I was still at home taking classes online because of COVID-19. Just to play this one game, I bought a then brand-new GTX 1650 Ti laptop, signed up for Epic and paid full price. Then one computer played the class, and the other was for Control.']],
  },
  /** 页脚的署名：字，或 [字, 网址]。片尾那一行在 show/score.js */
  credit: {
    zh: ['手柄模型 ', ['Playstation 5 Dualsense', 'https://sketchfab.com/3d-models/playstation-5-dualsense-878c1f882808477ab81c2fe86d5a3936'], '，作者 AHarmlessPotato，', ['CC BY 4.0', 'https://creativecommons.org/licenses/by/4.0/'], '，已去掉原来的贴图 · 人物 ', ['Humaaans', 'https://www.humaaans.com'], '，Pablo Stanley · 图标 ', ['Lucide', 'https://lucide.dev'], '（ISC）· ', ['素材与许可', 'licenses.html'], ' · 与索尼无关联'],
    en: ['Controller model: ', ['Playstation 5 Dualsense', 'https://sketchfab.com/3d-models/playstation-5-dualsense-878c1f882808477ab81c2fe86d5a3936'], ' by AHarmlessPotato, ', ['CC BY 4.0', 'https://creativecommons.org/licenses/by/4.0/'], ', original textures removed · People: ', ['Humaaans', 'https://www.humaaans.com'], ' by Pablo Stanley · Icons: ', ['Lucide', 'https://lucide.dev'], ' (ISC) · ', ['Assets and licenses', 'licenses.html'], ' · Not affiliated with Sony'],
  },
  flat: { zh: '当前浏览器不支持三维动画，下方内容可正常浏览。', en: 'This browser can’t show the 3D animation. Everything below still works.' },
}
