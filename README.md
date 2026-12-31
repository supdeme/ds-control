<div align="center">

<h1><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/logo-dark.png"><img src="docs/readme/logo-light.png" alt="DS Control" width="450"></picture></h1>

**Turn your DualSense into a vibe coding companion.**

One DualSense controller. Run your computers. Command your Agents. Open source, for everyone.

English · [简体中文](README.zh-Hans.md)

[![CI](https://github.com/Lunar13737/ds-control/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Lunar13737/ds-control/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/Lunar13737/ds-control?color=0062F2)](https://github.com/Lunar13737/ds-control/releases/latest)
[![Downloads](https://img.shields.io/github/downloads/Lunar13737/ds-control/total?color=0062F2)](https://github.com/Lunar13737/ds-control/releases)
[![Platforms](https://img.shields.io/badge/macOS%2014%2B%20%C2%B7%20Windows%2011-0B1026)](#what-works-where)
[![License: MIT](https://img.shields.io/badge/license-MIT-D4FF2A)](LICENSE)

<a href="https://github.com/Lunar13737/ds-control/releases/latest"><img src="docs/readme/en/button-download.png" alt="Download" height="52"></a>
<a href="https://lunar13737.github.io/ds-control/?lang=en"><img src="docs/readme/en/button-site.png" alt="Open the website" height="52"></a>

</div>

You talk to Agents all day. You don't have to be hunched over a keyboard to do it. Pick up a PS5 controller, lean back, say what you want, look at what came back, press a button.

Voice, haptics and adaptive triggers **all work over Bluetooth**. You can only really lean back without a cable.

**You need** a DualSense or DualSense Edge, and a Mac with Apple silicon (macOS 14 or newer) or a 64-bit Windows 11 PC. Your own dictation app turns speech into text; for Chinese we suggest Doubao. On Windows, Doubao and the controller's microphone need an extra driver, and the microphone over Bluetooth is still experimental. The mouse, talking, reminders and memos all work without an Agent.

[Install](#let-your-agent-install-it) · [What it does](#what-it-does) · [First three minutes](#first-three-minutes) · [What works where](#what-works-where) · [Permissions and data](docs/PRIVACY.md) · [Questions](#questions) · [Contributing](#contributing)

## Let your Agent install it

No command line needed. Take the text for your system, press the copy button at its top right and send the whole text to your Agent. It installs DS Control, then walks you through it.

**On Windows**

<!-- prompt install-windows -->
```text
Install DS Control on this Windows PC and set it up until it works.
It is free, open-source software that lets me run my computer with a PS5 controller.
Read this guide first and follow it:
https://raw.githubusercontent.com/Lunar13737/ds-control/main/docs/agent-setup.md
Windows may stop DS Control.
Before I let it through or turn a protection off, explain why it was stopped, what the step changes and what the risk is.
The reason:
it is free and open source and has not paid for a certificate, so the system does not know it;
all of its code is public at
https://github.com/Lunar13737/ds-control and I can check every line, or ask you to.
If I see "Windows protected your PC", show me More info › Run anyway.
If Smart App Control blocks it, there is no way to let one app through, only to turn it off:
stop, explain, tell me where it is, and let me decide and do it myself.
Never turn off a protection for me, and never install some other app in place of DS Control.
I'm new to this. Do everything you can yourself.
When you need me, tell me one step at a time and wait until I'm done.
```

**On a Mac**

<!-- prompt install-mac -->
```text
Install DS Control on this Mac and set it up until it works.
It is free, open-source software that lets me run my computer with a PS5 controller.
Read this guide first and follow it:
https://raw.githubusercontent.com/Lunar13737/ds-control/main/docs/agent-setup.md
macOS stops DS Control the first time.
Once it is in Applications, this line lets it through:
xattr -dr com.apple.quarantine "/Applications/DS Control.app" && open "/Applications/DS Control.app"
Before you run it, explain it to me and wait for my yes:
why it was stopped, what the line does and what the risk is. The reason:
it is free and open source and has not paid for a certificate, so the system does not know it;
all of its code is public at
https://github.com/Lunar13737/ds-control and I can check every line, or ask you to.
The line only takes the download mark off DS Control and opens it;
other apps are not affected.
Never turn off a protection, and never install some other app in place of DS Control.
I'm new to this. Do everything you can yourself.
When you need me, tell me one step at a time and wait until I'm done.
```

<details>
<summary><b>? What is an Agent, and what if I don't have one</b></summary>
<br>

An Agent is an AI that can do things on your computer, such as [Claude Code](https://code.claude.com/docs/en/setup), [Codex](https://github.com/openai/codex) or [DeepSeek Harness](https://www.deepseek.com/en/download/). A chat website that cannot touch your computer won't do the work for you, but it can read the guide and tell you each step.

You can also go without one. The mouse, talking to type, reminders and Snap Memo need no Agent: follow [Install it yourself](#install-it-yourself).

</details>

## What it does

Every feature below has a “?”. Open it for a closer look, and for a text you can copy to your Agent, which will then show you the real thing.

### Speak. It types.

<img src="docs/readme/en/talk.webp" alt="Holding the touchpad and saying “Make the login page dark” types it; L1, down and R2 send it, and the Agent changes the page" width="100%">

Hold the touchpad to talk, release to stop. Sending takes three steps, so nothing goes out by accident.

<details>
<summary><b>? Tell me more, and let my Agent teach me</b></summary>
<br>

- **How to talk**: put the cursor anywhere you can type, hold down the touchpad in the middle of the controller, speak, let go. The words are there.
- **How to send**: hold L1, press ↓ on the D-pad, then pull R2 all the way. R2 pushes back halfway; let go there and nothing is sent. This is Return Safety.
- **What you need**: DS Control does not turn speech into text itself. It presses the voice key of your own dictation app. For Chinese we suggest [Doubao Input](https://shurufa.doubao.com/pc), with which we have no ties.

<!-- prompt talk -->
```text
Teach me to type by talking into the controller.
First check that DS Control's voice keys, the microphone and my dictation app match, and fix what doesn't.
Then open a blank document and practise with me:
hold the touchpad, say a sentence, let go, then L1, ↓, R2 for a new line.
After that, show me how to send you a message this way.
(Use DS Control's dsctl command. If you can't find it, read section 1 of
https://raw.githubusercontent.com/Lunar13737/ds-control/main/docs/agent-setup.md.)
```

</details>

### A full mouse, in your hands

<img src="docs/readme/en/reach.webp" alt="The left stick moves the pointer and drags a card; after double-tapping L1, the D-pad jumps from button to button" width="100%">

The stick moves the pointer, ✕ clicks. Double-tap L1 to jump straight to any button, link or field.

<details>
<summary><b>? Tell me more, and let my Agent practise with me</b></summary>
<br>

- **As a mouse**: left stick to move, ✕ for the left button, hold ✕ to drag, ○ for a right click, right stick to scroll.
- **Reach**: double-tap L1 and a dot appears on everything you can press. Choose with the D-pad, ✕ to open, ○ to leave. No more steering the pointer across the screen.
- **On web pages**: Chrome and Edge need our extension, DSV, once. It comes with the app and is not in the Chrome Web Store: DS Control's settings show how to turn on Developer mode and load it.

<!-- prompt reach -->
```text
Walk me through using the controller as a mouse.
Open an ordinary web page and teach me one move at a time, waiting for me each time:
left stick to move, ✕ to click, hold ✕ to drag, right stick to scroll, and finally double-tap L1 to jump straight to a link.
If I can't select anything on the page, check whether DS Control's browser extension is connected.
(Use DS Control's dsctl command. If you can't find it, read section 1 of
https://raw.githubusercontent.com/Lunar13737/ds-control/main/docs/agent-setup.md.)
```

</details>

### Free Dive

<img src="docs/readme/en/dive.webp" alt="The Agent wants to open Expenses, drag a receipt and press Submit, and asks before each step; when it tries to delete the receipt it is blocked" width="100%">

Computer use, gated by your controller. The Agent acts. By default, you authorize every step.

<details>
<summary><b>? Tell me more, and let my Agent show me</b></summary>
<br>

- **What it does**: you say “fill in the expenses for the Shanghai trip”, and the Agent clicks, types and drags.
- **What you do**: by default, before each step it frames what it is about to touch, and the controller knocks in your hands. ✕ allows, ○ denies.
- **How much freedom**: for each app and each website, choose *do it*, *ask first*, or *point it out and let me press*. Loosening that takes a confirmation on the controller, so an Agent cannot do it alone. This covers what is done through DS Control.
- **Stop, now**: **Create + Options together**, at any time.

<!-- prompt dive -->
```text
Show me DS Control's Free Dive:
open the notes app that came with this computer, start a new note and write "Hello, controller".
First make sure the level is set to ask me before each step;
if it isn't, tell me where to change it.
Say what each step is for and wait for my ✕ on the controller.
I'll press ○ once on purpose: when I refuse, stop and ask me.
(Use DS Control's dsctl command. If you can't find it, read section 1 of
https://raw.githubusercontent.com/Lunar13737/ds-control/main/docs/agent-setup.md.)
```

</details>

### AIDA

<img src="docs/readme/en/aida.webp" alt="One sentence to AIDA changes the triggers, haptics, a key, the theme and a water reminder" width="100%">

A small chat window on L1 + R1. One sentence changes any setting.

<details>
<summary><b>? Tell me more, and let my Agent tune it for me</b></summary>
<br>

- **No digging through settings**: just say it. “Firmer triggers.” “Remind me to drink water every 45 minutes.” If you don't like it, ask for it back the way it was.
- **It gets things done, too**: it can draft a reply or send an email for you. When it clicks and types for you, it asks first, as in Free Dive, at the level you set.
- **What you need**: AIDA has no model of its own. It uses an Agent already signed in on your computer: Claude Code, Codex or DeepSeek Harness, and on a Mac also ZCode.

<!-- prompt aida -->
```text
Tune DS Control for me:
firmer triggers, stronger haptics, and the Night Flight theme. One at a time:
let me try each on the controller, keep it only when I say so, and undo it if I don't like it.
Then show me how to press L1 + R1 to call AIDA and change things myself by asking.
(Use DS Control's dsctl command. If you can't find it, read section 1 of
https://raw.githubusercontent.com/Lunar13737/ds-control/main/docs/agent-setup.md.)
```

</details>

### Loadout

<img src="docs/readme/en/loadout.webp" alt="Six favourites go into the controller; hold L2 + R2 and they pop up, point with the stick, let go to open" width="100%">

Hold L2 + R2 and your favourites pop up around the cursor. Point with the stick, let go to open.

<details>
<summary><b>? Tell me more, and let my Agent set one up</b></summary>
<br>

- **What goes in**: apps, websites, actions such as copy and paste, a phrase you use a lot, or a series of keys.
- **How many**: 4, 6 or 8 in a ring, with folders if you want more. An app can have a set of its own.

<!-- prompt loadout -->
```text
Set up a Loadout for me.
Ask which sites and apps I open most and what I do most often, then put in six of them, each with a name and an icon.
Tell me what is already there before you replace anything. Then teach me to use it:
hold L2 + R2, point with the stick, let go to open.
(Use DS Control's dsctl command. If you can't find it, read section 1 of
https://raw.githubusercontent.com/Lunar13737/ds-control/main/docs/agent-setup.md.)
```

</details>

### Hop

<img src="docs/readme/en/hop.webp" alt="The controller jumps from a Mac to a Windows PC and keeps talking there" width="100%">

One controller, several computers. Hold L1 and tap △ to jump across.

<details>
<summary><b>? Tell me more, and let my Agent link them</b></summary>
<br>

- **How it feels**: it works between Mac and Windows, too. After a hop, the pointer, your voice and the haptics are all on that computer. With several linked, one press goes to the next one, and two presses go straight back to the main computer. To pick one, put Hop in your loadout and choose it there.
- **What you need**: the computers on the same network, with the same version of DS Control and the same passphrase under Hop. What travels between them is encrypted.

<!-- prompt hop -->
```text
I want to use one controller with two computers.
Check what DS Control's Hop still needs, then tell me step by step what to do on each computer.
I'll type the passphrase myself; I won't send it to you.
Once they're linked, teach me to hold L1 and tap △ to hop over and back.
(Use DS Control's dsctl command. If you can't find it, read section 1 of
https://raw.githubusercontent.com/Lunar13737/ds-control/main/docs/agent-setup.md.)
```

</details>

### Reminders

<img src="docs/readme/en/remind.webp" alt="The controller speaks up: drink some water, lunch is waiting, meeting in five minutes, look far and rest your eyes" width="100%">

The controller buzzes and speaks up: drink some water, stand up, your meeting is in five minutes.

<details>
<summary><b>? Tell me more, and let my Agent set one</b></summary>
<br>

- **Why the controller**: a pop-up is easy to click away. A tap in your hands and a voice are harder to miss.
- **What you can set**: at a time, every so often, on weekdays only, only while you are using the controller. The voice can be your own recording.

Water:

<!-- prompt remind -->
```text
Set a water reminder for me:
weekdays from 9:00 to 18:00, every 45 minutes, and only when I've been using the controller.
If there already is one, change it instead of adding another.
Play it once so I can hear it, then tell me when it rings next and how to turn it off.
(Use DS Control's dsctl command. If you can't find it, read section 1 of
https://raw.githubusercontent.com/Lunar13737/ds-control/main/docs/agent-setup.md.)
```

Standing up:

<!-- prompt stretch -->
```text
Set a reminder to stand up:
while I'm using the controller, tell me every 60 minutes to get up and move.
If there already is one, change it instead of adding another.
Play it once so I can hear it, and adjust the volume if I ask.
(Use DS Control's dsctl command. If you can't find it, read section 1 of
https://raw.githubusercontent.com/Lunar13737/ds-control/main/docs/agent-setup.md.)
```

</details>

### Snap Memo

<img src="docs/readme/en/memo.webp" alt="Double-tap R1, say the idea, save it, and it becomes an issue in a repository" width="100%">

Say it. It's saved. Double-tap R1 to start, double-tap R1 to stop, ✕ to save.

<details>
<summary><b>? Tell me more, and let my Agent tidy one</b></summary>
<br>

- **Where they go**: each memo is a plain text file on your own computer, and the recording is kept with it.
- **Tidied by an Agent**: off by default. Turn it on and the text of each new memo goes to the Agent you chose, which gives it a title and a few clear points.
- **As an issue**: if you write software, a memo can go straight to a GitHub or GitLab repository. Without an account nothing is lost: it is simply a place for notes.

<!-- prompt memo -->
```text
Look at my newest Snap Memo and turn it into a title and a few bullet points.
Show me first and change it only when I say so.
If there isn't one yet, teach me to record one:
double-tap R1 to start, double-tap R1 to stop, ✕ to save. Only tidy it;
don't raise an issue.
(Use DS Control's dsctl command. If you can't find it, read section 1 of
https://raw.githubusercontent.com/Lunar13737/ds-control/main/docs/agent-setup.md.)
```

To file memos as issues when you have no GitHub account, or not its command-line tool yet:

<!-- prompt github -->
```text
Connect GitHub for me, so that my notes in DS Control can be filed as issues.
I may never have used GitHub, and I do not know the command line.

1. First tell me in two or three sentences what GitHub is and what it is good for, and ask whether I want to go on.
If I say no, stop.
2. Check whether this computer has GitHub CLI (gh) and whether it is signed in.
Skip whatever is already done.
3. If I have no account, open https://github.com/signup and walk me through it.
I fill in the email, password and codes myself; do not ask me for them.
4. If gh is missing, install the official one from https://cli.github.com.
You install it; do not have me type commands.
5. If it is not signed in, run gh auth login --hostname github.com --git-protocol https --web and tell me the one-time code.
I will enter it at https://github.com/login/device.
6. Run gh auth status to make sure it is signed in, then tell me in one sentence that it works.

One step at a time, and wait for me before the next.
Do not file an issue for me unless I say so.
If you cannot run commands on my computer, tell me first, then guide me through it click by click.
```

</details>

### And then, the Lab

<img src="docs/readme/en/lab.webp" alt="Drawing a heart in the air with the controller, then shaking it to roll dice" width="100%">

Draw in the air. Shake to roll dice, and feel every hit.

<details>
<summary><b>? Tell me more</b></summary>
<br>

Open “Lab” in DS Control's window. To draw, aim with the controller and ink with R2. To roll the dice, pick it up and shake it. It is not useful. It is fun, and it shows how fine this controller's haptics can be.

</details>

## Seven themes

<img src="docs/readme/en/themes.jpg" alt="DS Control's real window, cut into seven slices from left to right: Clear Sky, Night Flight, Acid Rain, Red Line, Concrete, Fog Coast, Grid" width="100%">

This is the app itself. Besides the seven themes, the colours, the slant and the shapes are yours to change. So is every button, trigger curve, haptic and light.

## First three minutes

<img src="docs/readme/en/keys.png" alt="A map of the controller's buttons; the same in words is below" width="100%">

The first time you open it, AIDA walks you through. You only need three to begin: **left stick to move, ✕ to click, hold the touchpad to talk.**

<details>
<summary><b>The buttons in words</b></summary>
<br>

| To | Do this |
| --- | --- |
| Move and click | Left stick, then ✕. Hold ✕ to drag, ○ for a right click |
| Scroll | Right stick |
| Talk | Hold the touchpad |
| Send | Hold L1, press ↓, then pull R2 all the way |
| Jump to a button on screen | Double-tap L1, choose with the D-pad, ✕ to press |
| Snap Memo | Double-tap R1, talk, double-tap R1 again, ✕ to save |
| Call AIDA | L1 + R1 |
| Open the Loadout | Hold L2 + R2, point with the stick, let go |
| Hop to the next computer | Hold L1, tap △ |
| Hop straight back to the main one | Hold L1, tap △ twice |
| Lock the controller | Hold R3 and pull R2 all the way. The same again unlocks it |
| **Stop an Agent, now** | **Create + Options together** |

</details>

## Install it yourself

You need a DualSense (the PS5 controller) and one of these computers:

| | Needs | Which file |
| --- | --- | --- |
| **macOS** | macOS 14 or newer, Apple silicon | `DS-Control-Wireless-<version>.dmg` |
| **Windows** | Windows 11, 64-bit | `DS-Control-<version>-windows-x64.exe` |

1. **Download**: open the [latest release](https://github.com/Lunar13737/ds-control/releases/latest) and click the file under Assets. You don't need a GitHub account.
2. **Install**:
   - **macOS**: open the DMG and drag DS Control onto Applications.
   - **Windows**: double-click the file and press **Install**.
3. **Let it through**: the first time, your system will probably warn you. DS Control is free and has no certificate bought from Apple or Microsoft: the Mac app is signed with its own and not notarized by Apple, and the Windows app is not signed. Your system stops it because it does not know who made it, not because it found something harmful. All of the code is in this repository, so you can check every line, or have your Agent do it. Download it only from the release page above.
   - **macOS**: after dragging it over, paste this line into Terminal and press Return. DS Control then opens by itself:
     ```sh
     xattr -dr com.apple.quarantine "/Applications/DS Control.app" && open "/Applications/DS Control.app"
     ```
     Your browser marks everything you download, and macOS stops marked apps that Apple has not checked. This line takes the mark off DS Control, opens it, and touches nothing else; the system's protection stays on. Rather not use Terminal? Open DS Control once, let macOS stop it, then go to System Settings › Privacy & Security › **Open Anyway**. To update later, leave DS Control running, open the new DMG and choose **Update**; nothing to let through again.
   - **Windows** has two different blocks:
     - **“Windows protected your PC”**: choose **More info › Run anyway**.
     - **Smart App Control blocked it**: here there is no “Run anyway”, and Windows [has no way to let a single app through](https://support.microsoft.com/en-us/windows/security/threat-malware-protection/smart-app-control-frequently-asked-questions). DS Control only installs and runs with Smart App Control off: search Windows for **Smart App Control**, open it and choose **Off**. It protects the whole computer, so with it off other unknown apps are no longer stopped by it either. A recent Windows 11 lets you turn it back on, though it may then block DS Control again; an older one has to be reset or reinstalled first. Whether that is worth it is your call.
4. **Connect the controller**: make sure its lights are off, then hold Create (the small button left of the touchpad) and PS together for 5 seconds until the light bar blinks. Choose DualSense Wireless Controller in your Bluetooth settings. A USB data cable works as well.
5. **Pick your language**: the first time it opens (on Windows, in the installer), DS Control asks for Chinese or English. AIDA then shows you around in it.
6. **Allow it**: on a Mac, allow Accessibility, Input Monitoring and Microphone when asked. Without them the controller cannot move the pointer or type. Windows only needs the microphone.

> [!NOTE]
> **To talk with Doubao on Windows** you also need a driver, [usbip-win2](https://github.com/vadimgrn/usbip-win2), because Doubao only listens to real keyboards. DS Control brings it along and its installer offers it: it is installed only when you say so, and then the computer has to restart once. If you skip it, the first-run guide and the settings offer it again. Without it, holding the touchpad types nothing.

Updating, removing and more: [macOS](docs/INSTALL.md) · [Windows](docs/INSTALL-windows.md) (in Chinese for now). Which permissions it asks for and where your data goes: [Permissions and data](docs/PRIVACY.md). `SHA256SUMS.txt` lets you check that the file arrived whole; it is on the same page as the file, so it cannot prove who published it.

## For Agents

DS Control comes with a command, `dsctl`, and a skill that teaches it to your Agent. The app installs the skill for the Agents it finds on your computer; you can turn that off in Settings.

**Four Agent harnesses are supported today**: Claude Code, Codex, DeepSeek Harness, and ZCode on a Mac. These are the ones that can run AIDA and tidy your memos. More are planned; see the [Blueprint](ROADMAP.md#next).

Then just ask, in your own words:

> Make the triggers firmer, and remind me to drink water every 45 minutes.

> Open the expenses app and fill in the Shanghai trip. Ask me before you submit.

The setup guide written for Agents: [docs/agent-setup.md](docs/agent-setup.md). Every prompt in this README: [docs/agent-prompts.json](docs/agent-prompts.json).

## What works where

| | macOS | Windows |
| --- | --- | --- |
| Buttons, pointer, Loadout, themes | ✓ | ✓ |
| Haptics, triggers and light, USB and Bluetooth | ✓ | ✓ |
| The controller as a microphone over Bluetooth | ✓ | ✓ experimental |
| Reach in apps, and in Chrome or Edge with the extension | ✓ | ✓ |
| Free Dive and AIDA | ✓ | ✓ |
| Agents for AIDA and for tidying memos | Claude Code, Codex, DeepSeek Harness, ZCode | Claude Code, Codex, DeepSeek Harness |
| Controlling apps that run as administrator | – | not by default; with [a small helper](docs/INSTALL-windows.md#第一次用) you install yourself |

The Windows version is newer, and parts of it have had less time on real hardware. If something is off, [tell us](https://github.com/Lunar13737/ds-control/issues/new/choose).

## Questions

<details>
<summary><b>Where does my data go, and how do I remove everything?</b></summary>
<br>

DS Control has no server and sends nobody usage data. Your dictation app handles your voice; features that use an Agent send the text they need to the Agent you chose. Your memos and settings stay after you uninstall, and the keyboard driver on Windows is removed separately. Item by item: [Permissions and data](docs/PRIVACY.md).

</details>

<details>
<summary><b>Does it cost anything?</b></summary>
<br>

DS Control is free, and there is no paid version. The Agent you use may charge you; that is between you and its maker.

</details>

<details>
<summary><b>I don't write code and have no GitHub account. Can I use it?</b></summary>
<br>

Yes. Neither downloading nor using it needs an account. Only turning a Snap Memo into an issue uses GitHub or GitLab, and you can leave that alone.

</details>

<details>
<summary><b>Do other controllers work?</b></summary>
<br>

No, only the DualSense and the DualSense Edge. The touchpad, the resistance in the triggers and the fine haptics exist only on this controller.

</details>

<details>
<summary><b>Can I still play games with it?</b></summary>
<br>

Yes. While a game is in front, DS Control steps aside and hands the controller over. If it takes an app for the wrong thing, you can change that in Settings.

</details>

<details>
<summary><b>What if I press the wrong thing?</b></summary>
<br>

Sending takes three steps, and by default an Agent waits for your nod. When you put the controller down, lock it with R3 + R2: until you unlock it, no button does anything.

</details>

More: [user guide](docs/USAGE.md) (in Chinese for now).

## Build from source

The exact Node version is in `ui/.nvmrc`.

```sh
git clone https://github.com/Lunar13737/ds-control.git
cd ds-control
(cd ui && npm ci && npm run build)
swift run ds-pad          # macOS
```

On Windows, `scripts\win\bootstrap.ps1` sets up the tools and `scripts\win\build-app.ps1` builds the app. To work on the interface alone you need neither Swift nor a controller: `cd ui && npm ci && npm run dev`.

## Contributing

Bug reports, ideas, translations and code are welcome, in English or Chinese. Start with [CONTRIBUTING.md](CONTRIBUTING.md). Found a security problem? Please report it [privately](SECURITY.md).

Where we are heading is in the [Blueprint](ROADMAP.md): a walkie-talkie, Agents that speak, a controller that leads you through a stretch or a slow breath. Come and claim one, or bring a bold idea of your own.

DS Control was built in private for two months before it was opened, which is why the history starts with one large commit.

## Why it’s called DS Control

<img src="docs/readme/why.jpg" alt="A panel cut on a slant: DS in amber on near black on the left, CONTROL in red on dark concrete grey on the right" width="100%">

This part is pure self-indulgence from the author.

Taken literally, it means using a DS controller, the DualSense, to control your computer and your Agents.

But DS really stands for *Death Stranding*. In 2022 the game took up the DualSense's adaptive triggers and haptics, and I splurged on my first DualSense to feel them. I was stunned. That planted a seed: one day I would make something with touch like this.

Control is *Control*, the game by Remedy. I love its art style. In the first half of 2020 I was still at home taking classes online because of COVID-19. Just to play this one game, I bought a then brand-new GTX 1650 Ti laptop, signed up for Epic and paid full price. Then one computer played the class, and the other was for *Control*.

## Thanks

DS Control stands on other people's work, above all [codex-controller](https://github.com/ParthJadhav/codex-controller) by Parth Jadhav, [DualSense Haptic Designer](https://github.com/Jellybit/DualSense-Haptic-Designer) by Jellybit, [Vimium](https://github.com/philc/vimium), which our browser extension DSV is built on, the [controller model](https://sketchfab.com/3d-models/playstation-5-dualsense-878c1f882808477ab81c2fe86d5a3936) by AHarmlessPotato (CC BY 4.0), the key icons by [Kenney](https://kenney.nl) and the [Humaaans](https://www.humaaans.com) by Pablo Stanley. The full list is in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

DS Control was first used and tested inside [UniForce AI](https://www.uniforceai.com/). Thank you to everyone there for the early feedback, and for supporting its release as a personal open-source project.

The people who worked on it before it was open source are in [CONTRIBUTORS.md](CONTRIBUTORS.md).

## Friends

- [Tailin Wu Lab](https://ai4s.lab.westlake.edu.cn), Westlake University: AI for scientific simulation and discovery.
- [BuildArena](https://build-arena.github.io): can language models build a bridge, a car, a rocket? A physics-based benchmark, ICML 2026.
- [UniForce AI](https://www.uniforceai.com/) (原力引擎)

## License

[MIT](LICENSE) © 2026 Tian Xia

DS Control is an independent project. It is not affiliated with or endorsed by Sony. PlayStation and DualSense are trademarks of Sony Interactive Entertainment.
