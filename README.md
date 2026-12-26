<div align="center">
  <img src="assets-store/android/playstore-icon-512.png" alt="Pomozen Logo" width="110" />
  <h1>Pomozen</h1>
  <p><strong>A calm, offline-first Pomodoro timer and ambient focus app built with Lynx (<code>@lynx-js/react</code>).</strong></p>

  <br />

  <img src="assets-store/android/feature-graphic-1024x500.png" alt="Pomozen Feature Banner" width="100%" />
</div>

<br />

## App Preview

<div align="center">
  <table>
    <tr>
      <td align="center" width="25%">
        <img src="assets-store/android/phone-screenshot-1-timer.png" alt="Focus Timer" width="100%" />
        <br /><sub><strong>Focus Timer</strong></sub>
      </td>
      <td align="center" width="25%">
        <img src="assets-store/android/phone-screenshot-2-sounds.png" alt="Ambient Sounds" width="100%" />
        <br /><sub><strong>Ambient Sounds</strong></sub>
      </td>
      <td align="center" width="25%">
        <img src="assets-store/android/phone-screenshot-3-insights.png" alt="Insights" width="100%" />
        <br /><sub><strong>Insights</strong></sub>
      </td>
      <td align="center" width="25%">
        <img src="assets-store/android/phone-screenshot-4-settings.png" alt="Settings" width="100%" />
        <br /><sub><strong>Settings</strong></sub>
      </td>
    </tr>
  </table>
</div>

## Features

- **Focus & Break Cycles**: Focus, Short Break, and Long Break timers with automatic transitions.
- **Gapless Ambient Sounds**: Rainfall, Forest, Ocean, Café, Fireplace, and Brown Noise with volume control.
- **Insights**: Weekly focus summary, daily bar chart, and 5-week heatmap.
- **Native Support**: Haptics, persistent local storage, and Dark / Light / System themes.

## Project Structure

```text
pomozen/
├── src/            # Lynx React UI, domain logic, state, and assets
├── android/        # Android Gradle project (APK & AAB)
├── ios/            # iOS Xcode host files
├── assets-store/   # Store icons, feature graphic, and screenshots
├── lynx.config.js  # Rspeedy / Lynx config
└── package.json
```

## Preview on Device (LynxExplorer)

1. Install dependencies and start the dev server:

   ```bash
   npm install
   npm run dev
   ```

2. Open **LynxExplorer** on your phone and scan the QR code shown in the terminal.

## Build Bundle

```bash
npm run build
```

This outputs `dist/main.lynx.bundle`.

## Build for Android

1. Copy the built bundle into Android assets:

   ```bash
   cp dist/main.lynx.bundle android/app/src/main/assets/main.lynx.bundle
   ```

2. Build the APK and Play Store bundle:

   ```bash
   gradle -p android assembleDebug assembleRelease bundleRelease
   ```

   - Debug APK: `android/app/build/outputs/apk/debug/pomozen-v1.0.0-debug.apk`
   - Release APK: `android/app/build/outputs/apk/release/pomozen-v1.0.0-release-unsigned.apk`
   - Release AAB: `android/app/build/outputs/bundle/release/pomozen-v1.0.0-release.aab`

3. Install on a USB-connected device:

   ```bash
   adb install -r android/app/build/outputs/apk/debug/pomozen-v1.0.0-debug.apk
   ```

---

<div align="center">
  <strong>Happy Focusing!</strong>
</div>
