# 在 Windows 上安装 DS Control

要哪些权限、数据去哪、卸载后留下什么：[权限与数据](PRIVACY.zh-Hans.md)。

需要 64 位的 Windows 11（Windows 10 还没试过），DualSense 用 USB 线或蓝牙连接都行。DS Control 自己不需要管理员，只有附带的键盘驱动要；也不需要装 Swift 或别的开发工具。

## 安装和更新

1. 下载 `DS-Control-<版本>-windows-x64.exe`，双击打开，不用解压。
2. 如果出现“Windows 已保护你的电脑”，确认文件来源可信后点 **更多信息 › 仍要运行**。安装程序和 DS Control 都没有签名，所以会这样提醒（附带的键盘驱动有它自己的签名）；这不会关掉系统的保护。如果拦下它的是“智能应用控制”，见[下一节](#被智能应用控制拦住时)。
3. 选语言（中文或 English），装好后的 DS Control 也用它；以前用过的不会再问。
4. 点 **安装**。蓝色铺满窗口就是装好了，开始菜单里也有了它。

装在 `%LOCALAPPDATA%\Programs\DS Control`，只给当前账户。有新版时 AIDA 会问你，点“更新”就行：它下载、核对签名、装好、重新打开。不想让它检查，在 设置 › 通用 › 检查更新 里关掉。

也可以自己更新：打开新版本的安装程序再装一次，旧版会先退出，设置都留着。从没有这个功能的版本更新时，用这个办法。

## 被“智能应用控制”拦住时

它和上面的“Windows 已保护你的电脑”是两回事。智能应用控制（Smart App Control）是 Windows 11 的另一层防护，会阻止没有签名、微软又不认识的软件。它的提示里没有“仍要运行”，微软也说明[目前不能为单个软件放行](https://support.microsoft.com/en-us/windows/security/threat-malware-protection/smart-app-control-frequently-asked-questions)。DS Control 免费、开源，没有买证书，所以没有签名；[全部代码](https://github.com/Lunar13737/ds-control)都是公开的，不放心可以逐行核对。要用它，只能关掉智能应用控制：

1. 在 Windows 的搜索框里搜 **智能应用控制**，打开它。（搜不到的话：设置 › 隐私和安全性 › Windows 安全中心 › 应用和浏览器控制 › 智能应用控制设置。）
2. 选 **关闭**。
3. 重新打开 DS Control 的安装程序。如果又出现“Windows 已保护你的电脑”，点 **更多信息 › 仍要运行**。

关之前先想好：

- 它保护的是整台电脑，不只管 DS Control。关掉以后，别的未知软件也不再被它拦下。Microsoft Defender 防病毒和 SmartScreen 是另外的防护，不会跟着关。
- 装了近期更新的 Windows 11 可以重新打开它，不用重装系统；较旧的版本，或者关掉了可选诊断数据的电脑，可能要重置或重装 Windows 才能再打开。
- 重新打开以后，DS Control 可能又会被拦，所以用 DS Control 期间要让它关着。

不想关也完全可以，只是这台电脑暂时用不了 DS Control。让 Agent 帮忙安装时，也应该由你自己决定、自己去关。

## 键盘驱动

豆包输入法只认真键盘，所以手柄要靠驱动 [usbip-win2](https://github.com/vadimgrn/usbip-win2) 才能叫出它，手柄的麦克风也由它接进 Windows。驱动随安装包附带，不用另外下载。

- **安装时一起装**：“键盘驱动”默认开着，Windows 问是否允许时选“是”（驱动装进系统，所以要管理员）。装完要重启一次才生效；安装程序会问，你点“现在重启”才重启。重启并登录后，DS Control 自己打开，第一次用的人从新手引导开始。
- **不装也行**：关掉“键盘驱动”的开关，或在 Windows 的提示里选“否”，DS Control 照样装好，只是豆包叫不出来。装了豆包以后，新手引导和 设置 › 手柄 › 语音键盘驱动 里都能补装。
- 电脑上已经有 usbip-win2 的，不会重装，也不用重启。

## 第一次用

- 开机后 DS Control 自动在后台启动，不弹窗口。不想要，在 设置 › 通用 › 开机自启 里关掉；关掉后，更新和重装都不会再打开。
- 插上手柄或用蓝牙连上。右下角托盘里的 DS Control 图标显示连接状态，右键它有菜单：打开窗口、刷新连接、开机自启、打开日志、退出。
- Windows 不需要像 macOS 那样给辅助功能或输入监控授权。只有麦克风有开关：**设置 › 隐私和安全性 › 麦克风**，“麦克风访问”和“让桌面应用访问你的麦克风”都要开着。关着时 DS Control 的通知中心会提示。
- 关掉窗口不会退出；要停下手柄控制，在托盘菜单里点“退出”。
- 以管理员身份运行的窗口（比如任务管理器）默认控制不了，这是 Windows 的规定。需要的话，可以另外装一个辅助程序：在 PowerShell 里运行下面这行，Windows 会问一次管理员。它在登录时启动，只在管理员窗口位于前台时替手柄发送输入。

  ```powershell
  powershell -ExecutionPolicy Bypass -File "$env:LOCALAPPDATA\Programs\DS Control\elevated.ps1"
  ```

  不要了，就在这行末尾加上 `-Uninstall` 再运行一次。卸载 DS Control 之前先移除它，它不会跟着删。锁屏和系统的授权提示，装了也控制不了。

## 窗口显示“安装文件夹被标成低权限”

有的 Agent（比如 DeepSeek Harness）会给工作区文件夹打上“低完整性”标记，关掉以后标记还在。DS Control 的安装文件夹被设成工作区后，DS Control 就写不了自己的文件，窗口也打不开。

重新运行一次安装程序就好，设置都留着。以后别把 `%LOCALAPPDATA%\Programs\DS Control` 设成 Agent 的工作区。

## 数据在哪

| 内容 | 位置 |
| --- | --- |
| 配置、方案、历史版本 | `%APPDATA%\DS Control` |
| 随手记和录音（可在随手记设置里换位置） | `%USERPROFILE%\Documents\DS Control\随手记` |
| 日志、使用记录 | `%LOCALAPPDATA%\DS Control` |
| 程序本身 | `%LOCALAPPDATA%\Programs\DS Control` |

托盘菜单的“打开日志”会在文件资源管理器里定位日志。

## 浏览器扩展（直达点击）

支持 Chrome 和 Edge。浏览器不允许程序替你装扩展，要手动两步：

1. 设置 › 光标与按键 › 浏览器扩展 › 安装扩展：会打开浏览器和扩展所在的文件夹。
2. 在浏览器地址栏打开 `chrome://extensions`（Edge 也认这个地址），打开“开发者模式”，把选中的文件夹拖进页面。

连上后，在网页里双击 L1 就能选网页上的东西。

## 给 Agent 用（dsctl）

打包的程序每次启动都会把 DS Control 的 Skill 装进这台电脑上的 Claude Code 和 Codex（`~/.claude/skills`、`~/.agents/skills`），不想要可以在设置里关掉。`dsctl.exe` 在程序目录里。

随手记“录完自动整理”可以用 Claude Code、Codex 和 DeepSeek Harness，还不能用 ZCode。Codex 在 Windows 上的沙盒连不上 DS Control，所以整理时会不带沙盒运行，只限那一次。

Agent 装在自己选的位置（比如 `F:\DSH`）、DS Control 没找到时，到 **设置 › Agent › Agent 装在哪**，点“选程序”，或者填程序或它所在文件夹的路径。DS Control 只看你填的位置，不搜整个硬盘；清空就恢复自动查找。

## 卸载

**设置 › 应用 › 已安装的应用 › DS Control › 卸载**。程序、开始菜单项、开机自启、浏览器扩展的登记和装给 Agent 的 Skill 会一起删掉；设置和随手记留着。不再需要时，自己删掉上表里的数据文件夹；随手记是你自己写的，删之前先看一眼。键盘驱动不会跟着删，因为别的软件可能也在用；不要了就在“已安装的应用”里卸载 USBip。
