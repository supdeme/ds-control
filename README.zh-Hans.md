<div align="center">

<h1><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/logo-dark.png"><img src="docs/readme/logo-light.png" alt="DS Control" width="450"></picture></h1>

**把 DualSense 手柄变成你的 Vibe Coding 搭档。**

一只 DualSense 手柄。操作你的每台电脑，指挥你的 Agent。开源，属于每个人。

[English](README.md) · 简体中文

[![CI](https://github.com/Lunar13737/ds-control/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Lunar13737/ds-control/actions/workflows/ci.yml)
[![最新版本](https://img.shields.io/github/v/release/Lunar13737/ds-control?label=%E7%89%88%E6%9C%AC&color=0062F2)](https://github.com/Lunar13737/ds-control/releases/latest)
[![下载量](https://img.shields.io/github/downloads/Lunar13737/ds-control/total?label=%E4%B8%8B%E8%BD%BD&color=0062F2)](https://github.com/Lunar13737/ds-control/releases)
[![支持的系统](https://img.shields.io/badge/macOS%2014%2B%20%C2%B7%20Windows%2011-0B1026)](#支持情况)
[![许可证：MIT](https://img.shields.io/badge/%E8%AE%B8%E5%8F%AF%E8%AF%81-MIT-D4FF2A)](LICENSE)

<a href="https://github.com/Lunar13737/ds-control/releases/latest"><img src="docs/readme/zh-Hans/button-download.png" alt="下载" height="52"></a>
<a href="https://lunar13737.github.io/ds-control/"><img src="docs/readme/zh-Hans/button-site.png" alt="打开网站" height="52"></a>

</div>

与 Agent 协作，不必一直伏在键盘前。拿起一只 PS5 手柄，向后靠，说出需求，查看结果，按键确认。

语音、震动、自适应扳机，**在蓝牙下全部可用**，不受线缆限制。

**使用要求**：一只 DualSense 或 DualSense Edge，加一台 Mac（Apple 芯片，macOS 14 或更新）或 64 位的 Windows 11 电脑。语音输入由你自己的输入法识别，中文推荐豆包；在 Windows 上使用豆包和手柄的麦克风，需要另装一个驱动，蓝牙下的麦克风仍是实验功能。鼠标、语音输入、提醒和随手记都不需要 Agent。

[安装](#由-agent-安装) · [功能](#功能) · [快速上手](#快速上手) · [支持情况](#支持情况) · [权限与数据](docs/PRIVACY.zh-Hans.md) · [常见问题](#常见问题) · [参与贡献](#参与贡献)

## 由 Agent 安装

无需了解命令行。按你的电脑系统选择提示词，点击右上角的复制按钮，发送给你的 Agent，它会完成安装，并逐步引导你使用。

**Windows 电脑**

<!-- prompt install-windows -->
```text
请在这台 Windows 电脑上安装 DS Control，并完成设置，直到可以正常使用。
它是一款免费的开源软件，可以用 PS5 手柄操作电脑。
请先阅读这份说明，并按步骤执行：
https://raw.githubusercontent.com/Lunar13737/ds-control/main/docs/agent-setup.md
DS Control 可能会被 Windows 拦下。需要我放行或关闭某项防护时，请先解释清楚：
为什么会被拦、这一步会改变什么、有什么风险。原因是它免费、开源，但没有花钱买证书，
所以系统不认识它；全部代码都公开在 https://github.com/Lunar13737/ds-control ，
不放心可以逐行核对，也可以请你帮我检查。
如果出现“Windows 已保护你的电脑”，请教我点击“更多信息 › 仍要运行”。
如果是“智能应用控制”拦截，它无法单独放行，只能关闭：请停下来，
解释之后告诉我在哪里关，由我决定并亲自操作。
不要替我关闭系统防护，也不要改装其他软件来代替 DS Control。
我没有相关经验。能由你完成的步骤请直接执行；需要我操作时，每次只说明一步，
等我完成后再继续。
```

**Mac**

<!-- prompt install-mac -->
```text
请在这台 Mac 电脑上安装 DS Control，并完成设置，直到可以正常使用。
它是一款免费的开源软件，可以用 PS5 手柄操作电脑。
请先阅读这份说明，并按步骤执行：
https://raw.githubusercontent.com/Lunar13737/ds-control/main/docs/agent-setup.md
DS Control 第一次打开会被 macOS 拦下。把它放进“应用程序”以后，
需要运行这行命令来放行：
xattr -dr com.apple.quarantine "/Applications/DS Control.app" && open "/Applications/DS Control.app"
运行前请先向我解释，等我同意再运行：为什么会被拦、这行命令做了什么、有什么风险。
原因是它免费、开源，但没有花钱买证书，所以系统不认识它；全部代码都公开在
https://github.com/Lunar13737/ds-control ，不放心可以逐行核对，也可以请你帮我检查。
这行命令只去掉 DS Control 的下载标记，再打开它，不影响其他软件。
不要关闭系统防护，也不要改装其他软件来代替 DS Control。
我没有相关经验。能由你完成的步骤请直接执行；需要我操作时，每次只说明一步，
等我完成后再继续。
```

<details>
<summary><b>？ 什么是 Agent，没有 Agent 怎么办</b></summary>
<br>

Agent 是能够代替你操作电脑的 AI，例如 [Claude Code](https://code.claude.com/docs/zh-CN/setup)、[Codex](https://github.com/openai/codex) 和 [DeepSeek Harness](https://www.deepseek.com/en/download/)。只能聊天的网页版无法操作你的电脑，但可以按照说明逐步指导你。

没有 Agent 也可以使用。鼠标操作、语音输入、提醒和随手记都不依赖 Agent，按照[自行安装](#自行安装)的步骤操作即可。

</details>

## 功能

每个功能下方都有“？”，展开后可以查看详细说明。多数功能还附有提示词，复制给你的 Agent，即可现场演示。

### 语音输入：开口，即输入

<img src="docs/readme/zh-Hans/talk.webp" alt="按住触控板说“把登录页改成深色”，文字随即出现；L1、下、R2 三步发送，Agent 将登录页改为深色" width="100%">

按住触控板说话，松开即停。发送需要三个动作，避免误触。

<details>
<summary><b>？ 详细说明，并让 Agent 教我使用</b></summary>
<br>

- **使用方法**：将光标放在可以输入文字的位置，按住手柄中间的触控板说话，松开后文字即会出现。
- **发送**：按住 L1，按十字键 ↓，再将 R2 压到底。R2 压到一半时会有阻力，此时松开即可取消。这项功能称为“回车保险”。
- **准备工作**：DS Control 本身不识别语音，它负责触发输入法的语音键。中文推荐[豆包输入法](https://shurufa.doubao.com/pc)，我们与它没有利益关系。

<!-- prompt talk -->
```text
请教我用手柄进行语音输入。
先检查 DS Control 设置的语音键、麦克风与我的输入法是否匹配，不匹配时请帮我修正。
然后打开一个空白文档，带我练习：按住触控板说一句话，松开，再依次按 L1、↓、R2 换行。
练习结束后，告诉我如何用这种方式给你发送消息。
（请使用 DS Control 的 dsctl 命令。如果找不到该命令，请阅读
https://raw.githubusercontent.com/Lunar13737/ds-control/main/docs/agent-setup.md 第 1 节。
）
```

</details>

### 一只手柄，就是完整的鼠标

<img src="docs/readme/zh-Hans/reach.webp" alt="左摇杆移动光标、拖动卡片；双击 L1 后，十字键在按钮之间逐个跳转" width="100%">

摇杆移动光标，✕ 点击。双击 L1，可直接跳到按钮、链接和输入框。

<details>
<summary><b>？ 详细说明，并让 Agent 陪我练习</b></summary>
<br>

- **鼠标**：左摇杆移动光标，✕ 为左键，按住 ✕ 可拖动，○ 为右键，右摇杆滚动。
- **Reach 直达**：双击 L1，屏幕上可点击的位置会标出圆点。用十字键选择，按 ✕ 打开，按 ○ 退出，无需反复对准。
- **网页**：在 Chrome 和 Edge 中使用，需要先安装软件自带的扩展 DSV。它不在 Chrome 应用商店上架，请按 DS Control 设置中的步骤，在浏览器里开启开发者模式后加载。

<!-- prompt reach -->
```text
请带我用手柄练习鼠标操作。打开一个普通网页，每次只教一个动作，等我完成后再继续：
左摇杆移动，✕ 点击，按住 ✕ 拖动，右摇杆滚动，最后双击 L1，直接选中一个链接。
如果网页中无法选中，请检查 DS Control 的浏览器扩展是否已连接。
（请使用 DS Control 的 dsctl 命令。如果找不到该命令，请阅读
https://raw.githubusercontent.com/Lunar13737/ds-control/main/docs/agent-setup.md 第 1 节。
）
```

</details>

### Free Dive

<img src="docs/readme/zh-Hans/dive.webp" alt="Agent 打开报销、拖动发票、点击提交，每一步都先请求授权；尝试删除发票时被拒绝" width="100%">

手柄门禁的 Computer Use。Agent 操作电脑，默认每一步由你授权。

<details>
<summary><b>？ 详细说明，并让 Agent 演示</b></summary>
<br>

- **Agent 执行**：说一句“填写上海出差的报销单”，Agent 会自行点击、填写和拖动。
- **你来授权**：默认情况下，每次操作之前，屏幕会框出目标位置，手柄同时震动提示。✕ 授权，○ 拒绝。
- **权限设置**：每个应用、每个网站都可以单独设为“直接做”“要确认”或“交给人选”。放宽权限需要你在手柄上确认，Agent 无法自行更改。这些设置只管通过 DS Control 做的操作。
- **立即停止**：**同时按住 Create + Options**，随时有效。

<!-- prompt dive -->
```text
请用 DS Control 的 Free Dive 演示一次：打开系统自带的记事软件，新建一篇，写入“你好，
手柄”。先确认当前权限为“要确认”，如果不是，请告诉我在哪里修改。每一步都先说明内容，
等我在手柄上按 ✕ 后再执行。我会特意按一次 ○，遭到拒绝时请停下来询问我。
（请使用 DS Control 的 dsctl 命令。如果找不到该命令，请阅读
https://raw.githubusercontent.com/Lunar13737/ds-control/main/docs/agent-setup.md 第 1 节。
）
```

</details>

### AIDA

<img src="docs/readme/zh-Hans/aida.webp" alt="对 AIDA 说一句话，即可调整扳机、震感、键位、主题和喝水提醒" width="100%">

按 L1 + R1 呼出内置助手。一句话，改一切设置。

<details>
<summary><b>？ 详细说明，并让 Agent 帮我调整</b></summary>
<br>

- **调整设置**：直接说出需求，例如“扳机硬一点”“每 45 分钟提醒我喝水”。每次改动都可以撤回。
- **协助处理事务**：撰写回复、发送邮件。需要点击或填写时，与 Free Dive 相同，按照你设定的权限请求授权。
- **准备工作**：AIDA 不自带模型，需要使用电脑上已登录的 Agent：Claude Code、Codex 或 DeepSeek Harness，Mac 上还支持 ZCode。

<!-- prompt aida -->
```text
请帮我调整 DS Control：扳机调硬，震动加强，主题换成夜航。请逐项进行，
每次先让我在手柄上试用，确认后保留，不满意则撤回。最后告诉我，
今后如何按 L1 + R1 呼出 AIDA，用一句话完成设置。
（请使用 DS Control 的 dsctl 命令。如果找不到该命令，请阅读
https://raw.githubusercontent.com/Lunar13737/ds-control/main/docs/agent-setup.md 第 1 节。
）
```

</details>

### 装备栏

<img src="docs/readme/zh-Hans/loadout.webp" alt="六项常用内容放入手柄；按住 L2 + R2 展开，用摇杆指向目标，松开即打开" width="100%">

按住 L2 + R2，常用内容会在光标周围展开。用摇杆指向目标，松开即可打开。

<details>
<summary><b>？ 详细说明，并让 Agent 帮我配置</b></summary>
<br>

- **可放内容**：应用、网站、复制粘贴等操作、常用文字，或一组连续按键。
- **容量**：每圈 4、6 或 8 项，也可以放入文件夹。不同应用可以使用不同的装备栏。

<!-- prompt loadout -->
```text
请帮我配置装备栏。先询问我最常用的网站、应用和操作，选出六项放入，
并为每一项设置名称和图标。如果装备栏中已有内容，请先告诉我，不要直接替换。
完成后教我使用：按住 L2 + R2，用摇杆指向一项，松开即可打开。
（请使用 DS Control 的 dsctl 命令。如果找不到该命令，请阅读
https://raw.githubusercontent.com/Lunar13737/ds-control/main/docs/agent-setup.md 第 1 节。
）
```

</details>

### Hop 多机跳转

<img src="docs/readme/zh-Hans/hop.webp" alt="手柄从 Mac 跳转到 Windows 电脑，继续语音输入" width="100%">

一只手柄，几台电脑。按住 L1 再按 △，即可跳转。

<details>
<summary><b>？ 详细说明，并让 Agent 帮我连接</b></summary>
<br>

- **使用方法**：支持在 Mac 和 Windows 之间跳转。跳转后，光标、语音和震动同步切换到那台电脑。连着几台时，按一次去下一台，按住 L1 点两下 △ 直接回主控机。想指定去哪一台，就把「多机切换」放进装备栏，进去选。
- **准备工作**：每台电脑接入同一网络，安装相同版本的 DS Control，并在“多机切换”中填写相同的口令。传输内容经过加密。

<!-- prompt hop -->
```text
我想用一只手柄操作两台电脑。请检查 DS Control 的 Hop（多机切换）还缺少哪些设置，
再逐步说明每台电脑需要做什么。口令由我自行填写，不会发给你。连接后，
教我按住 L1 再按 △，在两台电脑之间跳转。
（请使用 DS Control 的 dsctl 命令。如果找不到该命令，请阅读
https://raw.githubusercontent.com/Lunar13737/ds-control/main/docs/agent-setup.md 第 1 节。
）
```

</details>

### Reminders 提醒

<img src="docs/readme/zh-Hans/remind.webp" alt="手柄依次提醒：记得喝点水哦，该吃午饭了，五分钟后开会，看看远处歇歇眼睛" width="100%">

手柄通过震动和语音提醒你：喝水、起身活动、五分钟后开会。

<details>
<summary><b>？ 详细说明，并让 Agent 帮我设置</b></summary>
<br>

- **为什么由手柄提醒**：弹窗容易被随手关闭。手中的震动加上一句语音，更不容易错过。
- **可设置内容**：提醒时间、间隔、仅限工作日、仅在使用手柄时提醒。提醒语音也可以换成自己的录音。

喝水：

<!-- prompt remind -->
```text
请帮我设置喝水提醒：工作日 9 点到 18 点，每 45 分钟一次，仅在我使用手柄时提醒。
如果已有喝水提醒，请修改原有的，不要重复添加。设置后先播放一次，
再告诉我下次提醒的时间和关闭方法。
（请使用 DS Control 的 dsctl 命令。如果找不到该命令，请阅读
https://raw.githubusercontent.com/Lunar13737/ds-control/main/docs/agent-setup.md 第 1 节。
）
```

久坐：

<!-- prompt stretch -->
```text
请帮我设置久坐提醒：使用手柄期间，每 60 分钟提醒我起身活动一次。如果已有起身提醒，
请修改原有的，不要重复添加。设置后先播放一次，再根据我的反馈调整音量。
（请使用 DS Control 的 dsctl 命令。如果找不到该命令，请阅读
https://raw.githubusercontent.com/Lunar13737/ds-control/main/docs/agent-setup.md 第 1 节。
）
```

</details>

### Snap Memo 随手记

<img src="docs/readme/zh-Hans/memo.webp" alt="双击 R1 说出想法，保存后变成仓库里的一条 issue" width="100%">

灵感开口，立成记录。双击 R1 开始录音，再次双击结束，✕ 保存。

<details>
<summary><b>？ 详细说明，并让 Agent 帮我整理</b></summary>
<br>

- **保存位置**：每条随手记都是普通的文本文件，与录音一起保存在你的电脑上。
- **由 Agent 整理**：默认关闭。开启后，每次录音结束，文字会发给你选择的 Agent，由它整理为标题和要点。
- **提交 issue**：issue 是开发者记录问题和想法的条目。随手记可以直接提交到 GitHub 或 GitLab 仓库。没有账号时，随手记同样可以独立使用。

<!-- prompt memo -->
```text
请查看我最新的一条随手记，整理为一个标题和几条要点。先给我看，经我同意后再修改。
如果还没有随手记，请教我录制一条：双击 R1 开始，再次双击 R1 结束，按 ✕ 保存。
只需整理，不要提交 issue。
（请使用 DS Control 的 dsctl 命令。如果找不到该命令，请阅读
https://raw.githubusercontent.com/Lunar13737/ds-control/main/docs/agent-setup.md 第 1 节。
）
```

如需提交 issue，但还没有 GitHub 账号或尚未安装 GitHub CLI：

<!-- prompt github -->
```text
请帮我连接 GitHub，让 DS Control 的随手记可以提议题（「issue」）。
我可能从未用过 GitHub，也不熟悉命令行。

1. 先用两三句话说明 GitHub 是什么、对我有什么用，并询问我是否继续。如果我不需要，
就到此为止。
2. 检查这台电脑是否已安装 GitHub CLI（gh）、是否已登录。已完成的步骤直接跳过。
3. 如果我没有账号，请打开 https://github.com/signup 并引导我注册。
邮箱、密码和验证码由我自己填写，不要向我索取。
4. 如果没有安装 gh，请从 https://cli.github.com 安装官方版本。由你完成安装，
不要让我输入命令。
5. 如果尚未登录，
请运行「gh auth login --hostname github.com --git-protocol https --web」，
把一次性代码告诉我，由我在 https://github.com/login/device 填写。
6. 运行「gh auth status」确认登录成功，再用一句话告诉我结果。

每次只说一步，等我确认后再继续。未经我同意，不要替我提议题。
如果你无法在我的电脑上运行命令，请先说明，再一步步指导我操作。
```

</details>

### 实验室

<img src="docs/readme/zh-Hans/lab.webp" alt="用手柄在空中画一颗心，再摇动手柄掷骰子" width="100%">

在空中绘画，摇动手柄掷骰子，每次碰撞都有触感。

<details>
<summary><b>？ 详细说明</b></summary>
<br>

在 DS Control 窗口中打开“实验室”即可体验。绘画时转动手柄瞄准，按 R2 落笔；掷骰子时摇动手柄。工作之余可以放松片刻，也能感受手柄震动的细腻程度。

</details>

## 七套主题

<img src="docs/readme/zh-Hans/themes.jpg" alt="DS Control 的真实界面，从左到右切成七条：晴空、夜航、酸雨、红线、混凝土、雾岸、光网" width="100%">

这是软件的真实界面。除七套主题外，颜色、斜度和形状均可调整。每个按键、每条扳机曲线、每种震感和灯光也可以自定义。

## 快速上手

<img src="docs/readme/zh-Hans/keys.png" alt="手柄键位图，文字版在下面" width="100%">

首次打开时，AIDA 会引导你完成一遍操作。只需先记住三项：**左摇杆移动，✕ 点击，按住触控板说话。**

<details>
<summary><b>键位说明（文字版）</b></summary>
<br>

| 操作 | 按键 |
| --- | --- |
| 移动、点击 | 左摇杆移动，✕ 点击。按住 ✕ 拖动，○ 为右键 |
| 滚动 | 右摇杆 |
| 语音输入 | 按住触控板 |
| 发送 | 按住 L1，按 ↓，再将 R2 压到底 |
| 直达屏幕上的按钮 | 双击 L1，十字键选择，✕ 点击 |
| 随手记 | 双击 R1，说话，再双击 R1，✕ 保存 |
| 呼出 AIDA | L1 + R1 |
| 打开装备栏 | 按住 L2 + R2，摇杆指向目标，松开 |
| 跳转到下一台电脑 | 按住 L1，按 △ |
| 直接回主控机 | 按住 L1，按两下 △ |
| 锁住手柄 | 按住 R3，将 R2 压到底。重复一次即可解锁 |
| **立即停止 Agent** | **同时按住 Create + Options** |

</details>

## 自行安装

需要一只 DualSense 手柄（即 PS5 手柄），以及以下任意一种电脑：

| | 要求 | 下载文件 |
| --- | --- | --- |
| **macOS** | macOS 14 或更新，Apple 芯片 | `DS-Control-Wireless-<版本>.dmg` |
| **Windows** | Windows 11，64 位 | `DS-Control-<版本>-windows-x64.exe` |

1. **下载**：打开[最新版本](https://github.com/Lunar13737/ds-control/releases/latest)，在 Assets 中点击对应的文件。无需 GitHub 账号。
2. **安装**：
   - **macOS**：打开 DMG，把 DS Control 拖进“应用程序”（Applications）。
   - **Windows**：双击下载的文件，点「安装」。
3. **允许运行**：首次打开时，系统通常会显示警告。DS Control 是免费软件，没有购买苹果或微软的证书：Mac 版用自签名证书，没有经过苹果公证；Windows 版没有签名。系统拦它，是因为不认识它的作者，而不是发现了有害内容。全部代码都在这个仓库里，不放心可以逐行核对，也可以让你的 Agent 检查。请只从上面的发布页下载。
   - **macOS**：拖好以后，把这一行粘贴到“终端”里，按回车，DS Control 就会自己打开：
     ```sh
     xattr -dr com.apple.quarantine "/Applications/DS Control.app" && open "/Applications/DS Control.app"
     ```
     浏览器会给下载的东西做个记号，macOS 看到有记号、又没经过苹果检查的软件就会拦。这行命令只去掉 DS Control 身上的记号，再把它打开，不改别的，系统的保护照常开着。不想用终端的话：先打开一次 DS Control，被拦以后到系统设置 › 隐私与安全性，点**仍要打开**。以后更新时，让 DS Control 开着，打开新的 DMG，点**更新**就行，不用再放行。
   - **Windows** 有两种不同的拦截：
     - **“Windows 已保护你的电脑”**：点击**更多信息 › 仍要运行**。
     - **“智能应用控制”阻止了它**：这里没有“仍要运行”，Windows 也[不能单独放行某一个软件](https://support.microsoft.com/en-us/windows/security/threat-malware-protection/smart-app-control-frequently-asked-questions)。只有关闭智能应用控制，DS Control 才能安装和运行：在 Windows 的搜索框里搜**智能应用控制**，打开它，选择**关闭**。它保护的是整台电脑，关闭后，其他未知软件也不再被它拦截。较新的 Windows 11 可以重新打开，但打开后可能再次拦截 DS Control；较旧的需要先重置或重装系统。是否关闭，请自行决定。
4. **连接手柄**：先关闭手柄，再同时按住 Create（触控板左侧的小键）和 PS 键 5 秒，待灯条闪烁后，在电脑的蓝牙设置中选择 DualSense Wireless Controller。也可以使用数据线连接。
5. **选择语言**：首次打开时（Windows 在安装时）先选中文或 English，AIDA 的新手引导和整个 DS Control 都用它。
6. **授予权限**：在 Mac 上，按提示允许辅助功能、输入监控和麦克风。缺少这些权限，手柄无法移动光标或输入文字。Windows 只需要麦克风权限。

> [!NOTE]
> **在 Windows 上使用豆包语音输入**，需要另外安装驱动 [usbip-win2](https://github.com/vadimgrn/usbip-win2)，因为豆包只响应真实键盘。DS Control 已附带该驱动，安装时会一起装：经你确认后才装，装完重启一次电脑。当时没装，之后可以在新手引导或设置里补装。未安装时，按住触控板不会出现文字。

更新、卸载和更多细节：[macOS](docs/INSTALL.md) · [Windows](docs/INSTALL-windows.md)。要哪些权限、数据去哪：[权限与数据](docs/PRIVACY.zh-Hans.md)。`SHA256SUMS.txt` 可以核对文件有没有下载完整；它和安装包在同一个页面，不能证明是谁发布的。

## 供 Agent 使用

DS Control 附带命令行工具 `dsctl`，以及指导 Agent 使用它的 Skill。应用会为电脑上已有的 Agent 自动安装 Skill，可以在设置中关闭。

**目前支持四种 Agent Harness**：Claude Code、Codex、DeepSeek Harness，以及 Mac 上的 ZCode。AIDA 和随手记整理都由它们运行，各系统能用哪些见[支持情况](#支持情况)。之后会支持更多，见[蓝图](ROADMAP.zh-Hans.md#接下来)。

之后用日常语言说明需求即可：

> 把扳机调硬一点，每 45 分钟提醒我喝水。

> 打开报销系统，填写上海出差的费用，提交之前先向我确认。

面向 Agent 的安装和配置说明：[docs/agent-setup.md](docs/agent-setup.md)。本文的全部提示词：[docs/agent-prompts.json](docs/agent-prompts.json)。

## 支持情况

| | macOS | Windows |
| --- | --- | --- |
| 按键、光标、装备栏、主题 | ✓ | ✓ |
| 震感、扳机和灯，USB 和蓝牙 | ✓ | ✓ |
| 在蓝牙下使用手柄麦克风 | ✓ | ✓ 实验功能 |
| 在应用中使用 Reach；安装扩展后支持 Chrome、Edge | ✓ | ✓ |
| Free Dive 和 AIDA | ✓ | ✓ |
| AIDA 和随手记整理支持的 Agent | Claude Code、Codex、DeepSeek Harness、ZCode | Claude Code、Codex、DeepSeek Harness |
| 操作以管理员身份运行的程序 | – | 默认不行，[另装辅助程序](docs/INSTALL-windows.md#第一次用)后可以 |

Windows 版推出较晚，部分功能在真机上的测试还不充分。如遇问题，请[告诉我们](https://github.com/Lunar13737/ds-control/issues/new/choose)。

## 常见问题

<details>
<summary><b>我的数据会传到哪里？怎么卸载干净？</b></summary>
<br>

DS Control 没有服务器，也不会把使用数据发给任何人。语音由你的输入法处理；用到 Agent 的功能，会把相关文字发给你选择的 Agent。卸载后会保留随手记和设置，Windows 的键盘驱动也需要另行卸载。逐项说明见[权限与数据](docs/PRIVACY.zh-Hans.md)。

</details>

<details>
<summary><b>需要付费吗？</b></summary>
<br>

DS Control 完全免费，也没有付费版。你使用的 Agent 可能由其提供方收费，与 DS Control 无关。

</details>

<details>
<summary><b>不会编程，也没有 GitHub 账号，可以使用吗？</b></summary>
<br>

可以。下载和使用都不需要账号。只有将随手记提交为 issue 时，才需要 GitHub 或 GitLab。

</details>

<details>
<summary><b>支持其他手柄吗？</b></summary>
<br>

不支持，目前仅支持 DualSense 和 DualSense Edge。许多功能依赖它的触控板、扳机阻力和细腻震动。

</details>

<details>
<summary><b>还能用这只手柄玩游戏吗？</b></summary>
<br>

可以。游戏位于前台时，DS Control 会将手柄交还给游戏。如果应用识别有误，可以在设置中更改。

</details>

<details>
<summary><b>如何避免误触？</b></summary>
<br>

发送需要三个动作，Agent 操作前默认需要你授权。暂时不用时，按 R3 + R2 锁住手柄，解锁之前按键均不生效。

</details>

更多用法见[使用说明](docs/USAGE.md)。

## 从源码构建

Node 的确切版本写在 `ui/.nvmrc`。

```sh
git clone https://github.com/Lunar13737/ds-control.git
cd ds-control
(cd ui && npm ci && npm run build)
swift run ds-pad          # macOS
```

在 Windows 上，`scripts\win\bootstrap.ps1` 安装工具，`scripts\win\build-app.ps1` 构建应用。如果只修改界面，则不需要 Swift 和手柄：`cd ui && npm ci && npm run dev`。

## 参与贡献

欢迎报告问题、提出想法、改进翻译和贡献代码，中文或英文均可。请先阅读 [CONTRIBUTING.zh-Hans.md](CONTRIBUTING.zh-Hans.md)。如发现安全问题，请[私下告诉我们](SECURITY.md)。

我们想去哪里、接下来做什么，都写在[蓝图](ROADMAP.zh-Hans.md)里：对讲机、会说话的 Agent、带你伸展和呼吸的手柄。欢迎来认领，也欢迎带来你自己的大胆想法。

DS Control 公开之前在私有仓库中开发了两个月，因此提交历史从一次较大的提交开始。

## 为什么叫 DS Control

<img src="docs/readme/why.jpg" alt="斜着切开的一块牌子：左边近黑底上琥珀色的 DS，右边深水泥灰底上红色的 CONTROL" width="100%">

本节完全是作者的私货。

从字面上看，DS Control 指用 DS 手柄控制（Control）电脑和 Agent。

但 DS 其实是《死亡搁浅》（Death Stranding）的缩写。2022 年，《死亡搁浅》引入了 DS 手柄的自适应扳机和触觉反馈，作者为此斥重金购入了自己的第一只 DS 手柄，体验之后深受震撼。用这样的触觉交互去做一些事情，这颗种子由此埋下。

Control 则是 Remedy 开发的《控制》，作者非常喜欢它的美术风格。2020 年上半年，受新冠疫情影响，作者仍在家中上网课。为了这一款游戏，作者购置了一台当时全新的 1650 Ti 游戏本，并注册 Epic 平台，全价购入。其间，一台电脑播放网课，另一台电脑在专心游玩《控制》。

## 致谢

DS Control 建立在许多人的成果之上，尤其是 Parth Jadhav 的 [codex-controller](https://github.com/ParthJadhav/codex-controller)、Jellybit 的 [DualSense Haptic Designer](https://github.com/Jellybit/DualSense-Haptic-Designer)、[Vimium](https://github.com/philc/vimium)（我们的浏览器扩展 DSV 基于它修改）、AHarmlessPotato 的[手柄模型](https://sketchfab.com/3d-models/playstation-5-dualsense-878c1f882808477ab81c2fe86d5a3936)（CC BY 4.0）、[Kenney](https://kenney.nl) 的按键图标，和 Pablo Stanley 的 [Humaaans](https://www.humaaans.com)。完整名单见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。

DS Control 最早在[原力引擎](https://www.uniforceai.com/)内部试用。感谢各位同事早期的测试和反馈，也感谢公司支持它以个人名义开源。

开源之前参与过的几位，记在 [CONTRIBUTORS.md](CONTRIBUTORS.md)。

## 友情链接

- [吴泰霖实验室](https://ai4s.lab.westlake.edu.cn)，西湖大学：用 AI 做科学仿真和科学发现。
- [BuildArena](https://build-arena.github.io)：大模型能否造出一座桥、一辆车、一枚火箭？基于物理仿真的评测，ICML 2026。
- [原力引擎](https://www.uniforceai.com/)（UniForce AI）

## 许可证

[MIT](LICENSE) © 2026 Tian Xia

DS Control 是独立项目，与索尼没有关联，也未获得索尼的认可。PlayStation 和 DualSense 是 Sony Interactive Entertainment 的商标。
