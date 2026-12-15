# DoMore App

Native desktop and mobile shells for the [DoMore](../domore) command deck.

- **Desktop:** Windows, macOS and Linux via **Tauri v2** (small native binaries, system WebView).
- **Mobile:** Android and iOS via **Capacitor** (native WebView shell, sideloadable APK/IPA, no app stores required).
- **Shared setup screen:** one polished, self-contained web page (`web/`) styled like DoMore. On first launch you enter the HTTPS address of your self-hosted DoMore server; the shell remembers it and opens your deck with the same account and live cross-device sync.

This repository contains **no server code, secrets or vault data**. It is a thin
client for your deployed DoMore instance.

## How it works

1. The bundled `web/index.html` setup screen asks for your server URL, for
   example `https://domore.example.com` (do not include `/app`; the shell appends
   `/app` automatically).
2. The URL is stored in the WebView's local storage on that device and the
   WebView navigates to your DoMore deck. Your login/session and deck continue
   to live in that WebView's persistent storage and sync through your DoMore
   account.
3. To point the app at another server later, clear the app's site data (or
   reinstall). If CI/repository variable `DOMORE_URL` is set, new installs
   default to that server and skip manual setup.

> The server needs a valid HTTPS certificate for mobile/desktop WebViews, for
> example Caddy + Let's Encrypt, Cloudflare Tunnel, or Tailscale Serve. See the
> main repo's [README](../domore/README.md) and
> [FREE_TOOLS.md](../domore/FREE_TOOLS.md).

## Repository layout

```text
web/                 shared setup screen (fonts/icons bundled, no CDN)
src-tauri/           Tauri v2 Rust desktop project + generated icons
android/             Capacitor Android Studio/Gradle project (icons + splash customised)
ios/                 Capacitor iOS Xcode/SwiftPM project (icon + splash customised)
capacitor.config.json
.github/workflows/release.yml
```

## Download prebuilt apps (recommended)

Every pushed tag `v*` builds and attaches files to a GitHub Release on this
repository:

- `DoMore_*_x64-setup.exe` / `DoMore_*.msi` — Windows (x64)
- `DoMore_*_universal.dmg` — macOS (Apple Silicon + Intel universal)
- `DoMore_*.deb` / `DoMore_*.AppImage` — Linux
- `DoMore-Android.apk` — Android debug-signed sideload APK
- `DoMore-iOS-unsigned.ipa` — unsigned iOS build (sign with your own Apple ID
  via Xcode/Sideloadly/AltStore; no App Store needed)

Create a release:

```bash
git tag v1.2.4
git push origin v1.2.4
```

The **Build desktop and mobile apps** workflow runs on GitHub Actions (free on
GitHub-hosted runners). Pull requests and manual dispatches build artifacts
without creating a release.

### Optional: pre-fill your server URL

In GitHub → this repo → **Settings → Secrets and variables → Actions → Variables**,
add `DOMORE_URL = https://domore.example.com`. The workflow writes it into
`web/config.js` before building, so installed apps open straight into your deck.
Users can still override it in the setup screen.

### How updates work

- **Web content and DoMore UI:** deploy a new Docker image to your server; every
  installed desktop/mobile shell loads the updated web app automatically (no
  store or client release needed).
- **Native shell changes** (window config, icons, permissions, native plugins):
  push a new tag such as `v1.2.5`, let GitHub Actions publish new artifacts, and
  download/reinstall from the GitHub Release. Existing app data stays.

Latest downloads: <https://github.com/Priedins15/domore-app/releases/latest>
- **Store-free distribution:** GitHub Releases is free and supports direct
  downloads. Desktop auto-update (Tauri Updater) can be added later by adding
  signing keys as GitHub secrets; until then, updating is re-downloading the
  latest release.

## Local development

Prerequisites: Node 22+, Rust stable, and platform tooling:

- **Windows:** Microsoft C++ Build Tools (Desktop development with C++) and
  WebView2 (included in Windows 10/11).
- **macOS:** Xcode command line tools (`xcode-select --install`).
- **Linux:** `libwebkit2gtk-4.1-dev libappindicator3-dev librsvg2-dev patchelf libxdo-dev libssl-dev build-essential`.
- **Android:** Android Studio / Android SDK (`ANDROID_HOME`), JDK 21.
- **iOS:** macOS + Xcode (can only build on macOS).

```bash
npm install

# Run the desktop shell with hot reload of the local setup page
npm run desktop:dev

# Build desktop installers for the current OS
npm run desktop:build

# Copy web assets into Android/iOS projects
npm run mobile:sync

# Build Android debug APK locally
npm run android:build
# output: android/app/build/outputs/apk/debug/app-debug.apk
```

Open the native projects when needed:

```bash
npx cap open android   # Android Studio
npx cap open ios       # Xcode (macOS only)
```

### Testing the setup screen in a browser

Open `web/index.html` through any static server:

```bash
npx serve web
```

## Icons, splash and branding

Icons are generated from `web/icons/icon-1024.png` (DoMore mark). Android
mipmaps, Tauri desktop icons and the iOS AppIcon are already updated. Splash
screens are DoMore paper background with the app mark. The setup page bundles
DoMore's fonts locally, so it renders identically without internet access.

## Mobile notes

- **Android:** the APK is debug-signed and can be installed directly on your
  device (enable "Install unknown apps" for your browser/file manager). It is
  not published to Play Store. Build with `./gradlew assembleRelease` and your
  own keystore if you prefer a release-signed APK.
- **iOS:** the CI artifact is unsigned because signing requires an Apple
  Developer account/team. Options for personal use without the App Store:
  - Xcode with a free Apple ID: open `ios/App/App.xcodeproj`, select your
    personal team, connect your iPhone, Run (provisioning expires after 7 days).
  - Sideload the unsigned IPA with Sideloadly/AltStore using a free Apple ID.
  - Paid Apple Developer Program ($99/year) for longer-lived/notarized builds.
- The mobile shell needs network access to your DoMore server. For a pure
  offline/PWA install, use your server's `/download` page instead.

## Desktop notes

- Windows installers are unsigned, so SmartScreen may warn until you add a
  code-signing certificate. macOS builds are not notarized in CI without an
  Apple Developer account; right-click → Open or sign/notarize with your own
  certificate.
- Tauri uses the system WebView (WebView2 on Windows, WKWebView on macOS,
  WebKitGTK on Linux), so installers are small.
- The shell is a remote client: it requires connectivity to your server. The
  DoMore web app itself keeps local-first deck state in the WebView storage.

## Free tools used

All build tooling is free/open source: Tauri, Rust, Capacitor, Node.js,
Android SDK/Gradle, Xcode (free on Mac), GitHub Actions and GitHub Releases.
No app store accounts are required to build or sideload. See
[`FREE_TOOLS.md`](../domore/FREE_TOOLS.md) for server hosting and HTTPS tools.

## Licence

MIT — application code. DoMore private source material and vault content are not
included in this repository.
