# Releasing

For the maintainer. A release is a tag `v<VERSION>` on `main`, a package for each system, and a release on GitHub.

## With GitHub Actions

- **The app**: push the tag. [package.yml](../.github/workflows/package.yml) makes both packages, writes `SHA256SUMS.txt` and
  leaves a **draft** release. Read it, then press Publish.
- **The website**: [site.yml](../.github/workflows/site.yml) puts it out after a merge to `main`, and again when a release is
  published, edited or deleted, because its download buttons point at the packages of the newest one. In Settings › Pages, Source is
  “GitHub Actions”.

## What is new

AIDA shows people what is new when she asks about an update. She has it from the release page, `docs/releases/wireless-<VERSION>.md`,
so it is written once. The page needs these two lists, one in each language and with as many items:

```md
**New in <VERSION>**

- **A title.** What it means for the person using it.

**<VERSION> 更新**

- **标题。** 对用的人来说是什么。
```

After a colon on the same line, one paragraph does as well. Check it with `node scripts/whats-new.mjs v<VERSION>`; a tag without it is not
packaged. `sign.yml` puts it in the release as `WHATS-NEW.json`, with the last ten versions: who left some out reads about those too.

## The update key

DS Control asks people about a new version by itself, and installs only what is signed with our key
([UpdateFlow.swift](../Sources/DSAudio/UpdateFlow.swift)). The private half is a secret of the environment `update-signing`; the public
half is in the source. [sign.yml](../.github/workflows/sign.yml) adds what is new and `SHA256SUMS.txt.sig` to the draft: **a release without that file is
announced to nobody**, so look for it before you press Publish.

- **A draft made by hand** has no signature yet. Run the workflow on it: `gh workflow run sign.yml -f tag=v<VERSION>`, then publish.
- **Making the key**, once: `node scripts/update-key.mjs new`, with a `gh` login that may change the repository's settings. Commit what it
  changes.
- **If the private half may have got out**: `node scripts/update-key.mjs new --replace`, commit, and publish. Installed versions believe only
  the key they came with, so everybody has to update by hand once; say so on the release page.
- **Withdrawing a version**: take the mark “latest” off it. Nobody is asked about it from then on.

## When GitHub has no Mac free

The macOS job then ends after 15 minutes without having begun, and the Windows package is there. Run it again, or make the
macOS package on the maintainer's Mac:

```sh
node scripts/release-on-this-mac.mjs v<VERSION>      # --dry-run: everything but the draft
```

It takes the tag fresh from GitHub, signs with the published certificate, checks the package, adds the Windows package of
that tag's run and makes the draft. Sign it with the update key (above), read it, then press Publish.

**That Mac is not a runner of this repository, and must not become one.** GitHub advises against runners of one's own on
[public repositories](https://docs.github.com/en/actions/reference/security/secure-use): anyone can open a pull request that
runs on them, and the approval of an environment does not keep them apart. The script starts only by hand, on a Mac that
has the certificate and a `gh` login that may make releases.

## Before a Windows package: the microphone on real Windows

Required whenever something changed since the last package in `Sources/DSAudio/USBIP*`, the voice part of
`Sources/WindowsDesk` (`WindowsDesk.swift`, `WindowsUSBIP*`), the controller's sound over Hop, the voice key, or usbip-win2.
`swift test` cannot see what Windows does with the microphone. On a Windows PC with usbip-win2 installed, in PowerShell:

```powershell
$env:DS_USBIP_LIVE=1; swift test --filter USBIPMicrophoneLiveTests; Remove-Item Env:DS_USBIP_LIVE
```

It takes about half a minute after the build and needs no controller. DS Control may keep running, but do not dictate meanwhile.
It attaches a microphone of its own (“Path Test Mic”), records a made-up sound from it at volume 100, once in time and once 0.67 s
late, and takes it away again. It must print twice that 96000 of 96000 samples are the controller's; “skipped” is not a pass.

## By hand, when Actions does not run

You need [`gh`](https://cli.github.com), signed in, and `npm ci` done once in `ui/`. Add `--dry-run` to either command to see
what would go out.

### The app

1. Tag the commit: `git tag v<VERSION> && git push origin v<VERSION>`. Check that commit out on both computers.
2. On a Mac: `bash scripts/package-app.sh`. The packages are in `dist/latest/`. It signs with the certificate in your
   keychain. Use the same one every time, or macOS asks every user for the permissions again.
3. On Windows: the microphone check above when it applies, `npm run build` in `ui/`, then `.\scripts\win\build-app.ps1 -Setup`. The package is in `.build\windows-app\`.
4. Put the `.dmg` and the `-windows-x64.exe` in one folder and run `node scripts/publish-by-hand.mjs release <folder>`.
   It checks the version and the tag, writes `SHA256SUMS.txt` and makes a draft release.
5. Sign it with the update key: `gh workflow run sign.yml -f tag=v<VERSION>`. When Actions does not run at all, publish without it: people then
   hear of this version only from the release page.
6. Install both from the draft, then press Publish.

### The website

1. `node scripts/publish-by-hand.mjs site`. It replaces the branch `gh-pages` with the page made from the current commit.
   Run it again after publishing a release: the download buttons point at the packages that were newest when the page was made.
2. The first time: Settings › Pages › Source “Deploy from a branch”, branch `gh-pages`, folder `/ (root)`.

The branch has a `.nojekyll` file, so GitHub [puts the files out without a build](https://github.blog/changelog/2024-07-08-pages-legacy-worker-sunset),
which works without Actions.

## The browser extension

DSV is not in the Chrome Web Store. It ships inside both packages and is in this repository under
[browser-extension/](../browser-extension/DS-CONTROL.md). People load it themselves with Developer mode on.
