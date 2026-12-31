# Set up DS Control for the user

You are an Agent on the user's own computer. The user has a DualSense (PlayStation 5) controller and wants to work the computer with
it. DS Control is the app that does that; it may not be installed yet. They pasted a prompt from DS Control's website, its README or
its first-run guide, and want you to finish the setup. Many of them have never held a controller and do not know what a command line is.

## Rules

- **Check first, then do only what is missing.** Each part below starts with its check.
- **Do everything you can yourself.** What only the user can do (a system permission, a sign-in, a payment, an administrator prompt):
  one step at a time, say exactly where to click, and wait for their answer.
- Speak the user's language, in short sentences. Never ask them to type a command.
- Download only from the addresses in this file, or from the vendor's own site.
- Never turn off a system protection (Gatekeeper, SmartScreen, Smart App Control, SIP, driver signing), and never type or ask for a password or a key.
- **If DS Control cannot be installed, stop and say why.** Never install another program in its place (Steam, a key mapper, another
  controller tool), even if it can also move the pointer with a controller. The user asked for DS Control; anything else is a new
  question for them. The same goes for changing the installer, signing it yourself or looking for another way past a block.
- **Explain every block before anyone gets past it**, on macOS and on Windows alike, in the user's words and before the step: why the
  system stopped it, what the step changes, what the risk is. The facts are under “Why the system stops it” in section 1.
- Before something that needs an administrator, costs money or replaces what the user already has, say what it is and wait for a yes.
- Before you start, tell the user in a few sentences what you will install and what will need them. What each permission is for and
  where their data goes: <https://github.com/Lunar13737/ds-control/blob/main/docs/PRIVACY.md>. The browser extension, the keyboard
  driver and an Agent for AIDA are optional: say so, and leave out what they do not want.
- Never edit DS Control's files (`config.json`, `local.json`). Its command line, `dsctl`, is the only way to change it.
- If you cannot run commands on this computer, say so first. Then guide the user through the same steps, one at a time.

## 1. DS Control

Needs an Apple silicon Mac with macOS 14 or later, or 64-bit Windows 11.

`dsctl` comes inside the app and is not on the PATH:

| | path |
| --- | --- |
| macOS | `/Applications/DS Control.app/Contents/MacOS/dsctl` |
| Windows | `%LOCALAPPDATA%\Programs\DS Control\dsctl.exe` |

Check: run it with no arguments. It should say that DS Control is running, and how the controller is connected (USB or Bluetooth).

- **No such file:** DS Control is not installed there. Install it as below.
- **Not running:** open the app.
- **Your sandbox cannot reach it:** ask the user to allow the command. Do not look for another way in.

**To install it**, or to update it, take the newest version from <https://github.com/Lunar13737/ds-control/releases/latest>
(as JSON: <https://api.github.com/repos/Lunar13737/ds-control/releases/latest>). No account is needed. If that address does not
answer, tell the user and stop; do not take the app from anywhere else.

1. Download the file for this computer and `SHA256SUMS.txt` into the Downloads folder, and check that the sum matches. If it does
   not, delete the file and tell the user.
   - macOS: `DS-Control-Wireless-<version>.dmg`
   - Windows: `DS-Control-<version>-windows-x64.exe`
2. macOS, updating: leave DS Control running and open the DMG. It asks whether to update; the user chooses **Update**, it reopens
   by itself, and step 3 is not needed. A running version before 0.6.5 does not ask: have the user quit it and go on as below.
   macOS, first time: open the DMG; the user drags **DS Control** onto **Applications** in its window
   (an update asks whether to replace the old one: yes). Step 3 opens it. The first time it asks for the language, then
   for an administrator password for the Bluetooth driver: the user types it.
   Windows: run the file; the user presses **Install** in its window. DS Control needs no
   administrator, but its installer also offers the keyboard driver of section 3, which does, and then a restart: tell the user
   both first and let them answer. After the restart DS Control opens by itself.
3. Let it through. Explain first (“Why the system stops it”, below), then:
   - **macOS**: once DS Control is in Applications, tell the user that you need to run this line to be able to open it, and what it does: it takes the
     download's mark off this one app and opens it. It changes no setting and gives no permission. **Run it when they say yes:**
     `xattr -dr com.apple.quarantine "/Applications/DS Control.app" && open "/Applications/DS Control.app"`
     Only for this app, from the release above, with a sum that matched. If they would rather click: open it once, then System Settings ›
     Privacy & Security › **Open Anyway** (there for about an hour after macOS stopped it).
   - **Windows**: the user clicks **More info › Run anyway**, unless it is Smart App Control that stopped it (below).
4. Run the check again.

**Why the system stops it.** Tell the user, in your own words and in their language:

- DS Control is free and open source, and nobody paid Apple or Microsoft for a certificate. On macOS it is signed with its own certificate and
  not notarized; on Windows it is not signed. The system stops it because it does not know who made it, not because it found something harmful.
- All of its code is public: <https://github.com/Lunar13737/ds-control>. They can check every line, or ask you to look through it with them.
- Say the risk as it is: letting it through means trusting this project instead of Apple's or Microsoft's check. Matching the sum shows that the
  file arrived whole, not who made it. If they are not comfortable, they can stop here.

**Windows: Smart App Control.** This is not the “Windows protected your PC” message (SmartScreen). It blocks unsigned apps it does not
know, offers no “Run anyway”, and [cannot be bypassed for one app](https://support.microsoft.com/en-us/windows/security/threat-malware-protection/smart-app-control-frequently-asked-questions).
You can see beforehand whether it is on, without changing anything:

```powershell
(Get-ItemProperty 'HKLM:\SYSTEM\CurrentControlSet\Control\CI\Policy').VerifiedAndReputablePolicyState   # 0 off, 1 on, 2 evaluation: blocks nothing yet
```

If it is on, or has blocked the installer, stop and tell the user:

- DS Control is not signed, so it can only be installed and run on this computer with Smart App Control off.
- It protects the whole computer: with it off, other unknown apps are no longer stopped by it either. Microsoft Defender Antivirus and
  SmartScreen stay on.
- A Windows 11 with recent updates can turn it back on, but it may then block DS Control again. An older one, or one with optional
  diagnostic data off, may have to be reset or reinstalled first.
- Where it is: search Windows for “Smart App Control” (“智能应用控制” in Chinese), open it and choose **Off**. If the search does not find it: Settings › Privacy & security › Windows Security › App & browser control › Smart App Control settings › **Off**.

Then ask whether they want to. **They decide, and they turn it off themselves**; you may open the page for them
(`start windowsdefender://smartapp/`), but never change the setting, in the registry or anywhere else. If they say no, end here:
DS Control cannot be used on this computer for now, and nothing else needs to be installed. If they say yes, wait until they are done,
then run the installer again.

On macOS the user turns on DS Control in System Settings › Privacy & Security: **Accessibility**, **Input Monitoring** and
**Microphone**. On Windows only the microphone matters: Settings › Privacy & security › Microphone, both "Microphone access" and
"Let desktop apps access your microphone". You can open those pages for them; the switch is theirs.

## 2. The controller

Check: `dsctl` names the link. If the controller is not connected:

1. Unplug its cable. If its lights are on, hold the PS button for more than 10 seconds, until they go out.
2. Hold the Create button (the small one left of the touchpad) and the PS button together for 5 seconds or more, until the light bar
   starts to blink.
3. Open the computer's Bluetooth settings and choose "DualSense Wireless Controller".

A USB cable that carries data also works, without pairing. Holding PS for more than 10 seconds, until the lights go out, turns it
off. While it is off, one press of PS turns it on and connects it again. While it is on, holding PS for about a second opens DS
Control's window. Source: <https://www.playstation.com/en-us/support/hardware/pair-dualsense-controller-bluetooth/>.

## 3. Voice input

DS Control does not turn speech into text. It presses the voice key of the user's own dictation program. For Chinese we suggest
Doubao Input (豆包输入法). We have no ties to it; another program is fine if the user already has one.

Check: is a dictation program installed, and does it write text when the user holds its key on the keyboard?

1. Download it from <https://shurufa.doubao.com/pc> and open the installer. The user clicks through it, and allows the permissions it asks for.
2. **Match the keys.** Ask the user to open the voice settings of their input method and read out which key they hold to talk, and which
   one starts and stops it. DS Control must press the same ones. Unless it was changed, it presses:

   | | touchpad held down | touchpad pressed twice |
   | --- | --- | --- |
   | macOS | Fn, held | right Option, once to start and once to stop |
   | Windows | right Alt, held | right Alt + Space, once to start and once to stop |

   Read the keys it presses now with `dsctl settings microphone`. On Windows `auto` means that nobody set the key and DS Control follows
   Doubao's own setting. Where they differ, **you change DS Control**, not the user:

   ```sh
   dsctl set dictation-hold-key rightalt            # one key only
   dsctl set dictation-toggle-key rightalt+space
   dsctl set dictation-hold-key default             # back to the default
   ```

   Key names: `rightalt`, `alt` (left), `ctrl`, `rightctrl`, `win`, `space`; on a Mac `fn` and `rightoption`. The hold key is a single
   key: if the input method holds a combination, ask the user to choose one key there. If this version has no such setting, tell the user
   which key to choose in the input method instead. If the voice shortcut is turned off in the input method, ask the user to turn it on.
3. **Windows only: the keyboard driver.** Doubao ignores simulated keys, so DS Control presses them on a virtual USB keyboard of its own.
   That needs [usbip-win2](https://github.com/vadimgrn/usbip-win2) (open source, driver signed by Microsoft), which comes with DS
   Control. Use that copy, not another download. The installer already offered it; if the user skipped it, the first-run guide offers it, and so does Settings › Controller › Voice keyboard
   driver, which also shows its state. The user starts it, answers yes to the administrator
   prompt, and restarts the computer; say all three before they begin. USB devices may drop out for a moment. The guide goes on by
   itself after the restart. If the state then stays *Not connected*, restart once more from the Start menu and open DS Control again.

4. **The microphone.** The input method must listen to the controller. Ask the user to open its settings and choose the microphone there; once
   is enough. `dsctl microphones` lists the names. On Windows it is **DualSense Microphone (DS Control)**, with the cable and over
   Bluetooth; it is there once the driver of step 3 is installed and the controller connected. On a Mac it is **DualSense Microphone** over
   Bluetooth and **DualSense Wireless Controller** with the cable; an input method that can follow the system's input may do that instead,
   as DS Control keeps the system's input on the controller (`dsctl set mic-lock on`). The microphone is silent until the touchpad is held:
   a level meter that does not move in the settings is no fault.

Check again: put the cursor in a text box and ask the user to hold the touchpad down, say a few words and let go. The words appear.
If they do not, look at step 4 again: another microphone chosen in the input method is the usual reason. `dsctl microphones` shows which
one the system uses.

## 4. An Agent for AIDA

AIDA is the small chat inside DS Control (L1 and R1 together). It has no model of its own: it starts an Agent that is installed and
signed in on this computer.

Check: `dsctl memo tidy` lists the Agents DS Control can start, and what each one lacks.

One is enough. If the user already uses one of these, take that one:

| Agent | what AIDA needs | from |
| --- | --- | --- |
| DeepSeek Harness | the desktop app, signed in; no terminal needed | <https://www.deepseek.com/en/download/> |
| Codex | the `codex` command, signed in with ChatGPT | <https://github.com/openai/codex> |
| Claude Code | the `claude` command, signed in; the free Claude plan does not include it | <https://code.claude.com/docs/en/setup> |
| ZCode | the app, with a Coding Plan or the user's own API key; its free Start Plan does not work, and neither does Windows yet | its own site |

- The Codex and Claude **desktop apps alone may not be enough**: AIDA runs the command. If the command is missing, install it with
  the installer on the vendor's page. You run it, not the user.
- If the user has none of them, ask which account they already have before suggesting one. Say so if it costs money.
- Sign-in opens a browser page. The user signs in there; you wait.

Then quit DS Control and open it again: at launch it installs its Skill for every Agent it finds. `dsctl skill` shows the state.
If more than one Agent is ready, the user picks AIDA's in DS Control › Settings › Agent › AIDA. You cannot change that one.

## 5. GitHub (optional)

A note in DS Control can be filed as an issue: an idea or a bug for DS Control's maker, or the user's own to-dos in a repository of
theirs. That goes through GitHub CLI (`gh`) with the user's own sign-in. **It is optional.** Without it notes work as always, so do
this only if the user asked for it, and stop if they say no.

Many of them have never heard of GitHub. Say in two or three sentences what it is and what it would do for them, then go on.

Check: `gh auth status --hostname github.com`. Signed in means done.

1. **An account.** If they have none, open <https://github.com/signup>. It is free. They fill in the email, password and codes themselves.
2. **GitHub CLI**, from <https://cli.github.com>. You install it. On a Mac DS Control looks for `gh` in `/opt/homebrew/bin`,
   `/usr/local/bin`, `~/.local/bin` and `~/bin`, so it has to be in one of these. On Windows `winget install --id GitHub.cli` does it.
3. **Sign in.** Run `gh auth login --hostname github.com --git-protocol https --web` and leave it running. It prints a one-time code:
   tell the user the code, have them enter it at <https://github.com/login/device>, and wait.

Check again: `gh auth status --hostname github.com`. DS Control sees it by itself; nothing to restart. Never file an issue to test it:
issues are public in a public repository, and DS Control cannot take one back.

## 6. The browser extension (Chrome, Edge)

Reach (L1 twice: everything that can be clicked is marked) needs DS Control's own extension, **DSV**, in web pages. Skip this when the user
does not want it.

Check: `dsctl web` lists the connected browsers, the browsers found, and the extension's folder.

It is not in the Chrome Web Store, and a browser lets no program install it, so these are the user's to do, one at a time:

1. Open `chrome://extensions` in the browser's address bar (Edge knows this address too).
2. Turn on **Developer mode**, at the top right (Edge: on the left).
3. Drag the extension's folder into the page, or press the first button at the top left (*Load unpacked*) and choose the folder.

Never move or delete that folder afterwards: the browser loads the extension from it. After an update of DS Control, press *Reload* on DSV's card when
DS Control asks for it, then refresh the pages that were already open.

Check again: `dsctl web` says connected.

## 7. Finish

Run `dsctl` and `dsctl memo tidy` once more. Tell the user, in one or two sentences, what works now and anything that is still open.
Then send them back to DS Control: its guide goes on by itself.
