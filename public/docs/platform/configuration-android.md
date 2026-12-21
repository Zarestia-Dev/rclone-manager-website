# [[icon:android.primary]] Android Configuration (Beta)

RClone Manager is currently in **Beta** for mobile platforms (Android and iOS). It runs using an in-process Go library (`librclone`) via FFI bindings instead of executing a standalone binary.

---

## [[icon:visibility.primary]] Overview

The Android version of RClone Manager brings powerful cloud storage management directly to your mobile device. Because Android applications run in a highly sandboxed SELinux environment (`untrusted_app`), there are platform-specific capabilities and limitations compared to the desktop version.

> [!NOTE]
> **Device Testing & Platform Status:**
>
> - **Android**: Tested and verified on a Samsung Galaxy S23 FE model.
> - **iOS**: Status is currently unknown / unverified as an Apple device is not available for testing.

> [!TIP]
> **Android Beta APK Downloads:**
> Architecture-separated APK packages (**arm64-v8a**, **armeabi-v7a**, **x86_64**, **x86**) are on the [Downloads](/downloads) page under **Desktop**.

---

## [[icon:done_all.success]] What Works

### Remote Management

- **Add / Edit / Delete**: Full CRUD support for all remote storage configurations.
- **Seamless OAuth Authentication**: Linking accounts for cloud providers (like Google Drive, OneDrive, Dropbox) works natively. The authentication flow redirects back to the app using the custom deep link scheme `rclone-manager://oauth`.
- **Remote Instance Connections**: You can connect the app to remote Rclone instances running on separate machines, or servers to control them dynamically from the interface.

### Operations & Transfers

- **File Transfers**: Sync, Copy, and Move operations run natively in the background.
- **Server Exposure (Serve)**: Exposing remotes via **WebDAV**, **SFTP**, **FTP**, and **HTTP** works completely. You can run local servers inside the app to stream or share files.

### File Browser

- **Selecting several items**: a long press starts a selection, a tap adds or removes an item, and a long press on another item selects everything between the two. The top bar shows the selection with **Select All**; the bottom bar offers Copy, Cut, Delete and **More Actions**. See [File Browser](../user-guide/file-browser.md).

### Rclone Config File

The app keeps its own `rclone.conf` by default. To use another file, open **Backend Management** (select **RClone Manager** on the **Home** page), choose **Edit Backend** on **Local** and set **Config Path**. You can edit the file in the app with the [config file editor](../user-guide/config-file-editor.md).

### System Sharing & Android Integration

- **Storage Access Framework (SAF) Integration**: Comprehensive SAF support for Android devices.
  - **SAF Remote & Tree Picker**: Allows selecting and authorizing local storage folders, SD cards, and USB OTG drives via native Android SAF tree picker intents (`ACTION_OPEN_DOCUMENT_TREE`).
  - **Android DocumentsProvider**: Added `RcloneDocumentsProvider` to expose mounted Rclone remotes directly to external Android apps and system file pickers as a native storage provider.
  - **SAF VFS Mount Bridge**: In-process virtual filesystem bridge enabling SAF storage provider access without requiring FUSE or root privileges.
  - **Android Background Keep-Alive & Boot Receiver**: Added `RcloneKeepAliveService` for persistent background mounts and `SafBootReceiver` for boot initialization (see [Running in the Background](#running-in-the-background)).
- **Share to App (Receive Shared Files & Text)**: Share files, text, or links directly from external Android applications (like Gallery, Files, Chrome, or Telegram) into RClone Manager via the Android system share target (`ACTION_SEND` & `ACTION_SEND_MULTIPLE`). Incoming content is received instantly and ready to upload to any cloud remote.
- **Share from App (Send Content)**: Share remote files directly from the RClone Manager file manager to external Android apps (such as WhatsApp, Telegram, Email, or Google Drive) using the native Android share sheet (`ACTION_SEND` via secure `FileProvider` `content://` URIs).
- **Open in System Default Apps**: Open files directly in external Android media players, PDF readers, or document editors (`ACTION_VIEW`).

---

## [[icon:warning.error]] Limitations & Mount Workarounds

### FUSE Mounting & SAF Bridge

Traditional directory mounting (`mount` syscall to local filesystem directories) is **not supported on non-rooted Android devices** because Android restricts access to `/dev/fuse` for standard user-space apps.

- **Storage Access Framework (SAF) Mount Bridge**: To work around this, RClone Manager provides an in-process SAF VFS Mount Bridge (`RcloneDocumentsProvider`). This allows external Android file managers and apps to read and write directly to your cloud remotes via Android's native Documents UI, without requiring FUSE or root access.
- **Recommended Workaround (Network Servers)**: You can also start a **WebDAV** or **SFTP** server in RClone Manager (e.g. listening on `127.0.0.1:8080`) and connect using third-party Android file managers (such as _Cx File Explorer_ or _Solid Explorer_).

### Updates

Direct APK installs update from inside the app: it downloads the APK, checks that the package name, the signing certificates and a higher version code match the installed app, and then hands it to Android's installer, which asks for your confirmation. If **Install unknown apps** is not allowed for RClone Manager, the app opens that Android setting and keeps the verified download so you can try again. Play Store in-app updates are not implemented.

Rclone itself ships inside the app as a library, so it is not updated separately; it changes with the app.

### Running in the Background

With **Run in Background** turned on, RClone Manager keeps a background service with an ongoing notification, so jobs, mounts, serves and schedules keep working while the app window is closed. **Start on Boot** starts this service when the phone boots.

The service does not keep the phone awake on its own. The phone stays awake only while jobs or servers run, a folder watcher is about to start its run, or another app has files open or is still uploading files saved through the app. For schedules, the app sets an exact alarm that wakes the phone for the next run. While nothing of this happens, the phone sleeps as usual.

If the app starts in the background while the vault is locked (after a boot, or after Android closed it), nothing runs until you unlock the vault in the app, and the notification says so. A vault that locks itself while the app runs does not stop jobs, schedules or folder watchers: they use the settings read when the app started.

Android can still close the app:

- **Android System WebView updates**: The app's interface is a WebView, and the backend runs in the same process. When the Play Store updates Android System WebView, Android closes every app that has loaded it, even one with a background service. Apps with a native interface, such as WhatsApp, are not affected.
- **Low memory**, and cleanup by the phone's manufacturer (for example, optimization in Samsung's Device care), can also close background apps.

What happens then:

- Android usually restarts the background service by itself. With **Run in Background** on, the service starts the backend again, as after a boot: auto-start profiles, Quick Runs, Workflows and schedules come back without opening the app.
- Jobs and servers that were running are lost, because rclone keeps them in memory, and they cannot be resumed. A notification says how many jobs were interrupted and how many servers were stopped; nothing is shown when none was running. Servers set to start automatically start again with the app.
- Mounts stay available: file managers can still open them, and the app lists them again when it starts. A mount started by a workflow comes back when the workflow runs again.
- If you use a vault, it is locked after the restart, so auto-starts and schedules wait until you unlock it in the app.
- After a **Force stop**, Android restarts nothing until you open the app again.

> [!TIP]
> Exempting RClone Manager from battery optimization (offered in the first-run wizard) makes Android less likely to close it in the background.

To see why Android closed the app, connect the phone with `adb` and run:

```bash
adb shell dumpsys activity exit-info com.rclone.manager
```

`PACKAGE UPDATED` with `stop com.google.android.webview` is a WebView update and `LOW_MEMORY` is memory pressure. `TOO MANY EMPTY PROCS` is normal: Android removed the process after the background service had already stopped.

---

## [[icon:code.primary]] Custom rclone patches in FFI (Upstream PRs Pending)

During compilation of the `librclone` C-shared library, RClone Manager dynamically stages and injects custom Go patch files from the [backend/core/librclone_patches](https://github.com/Zarestia-Dev/rclone-manager/tree/master/backend/core/librclone_patches) directory to extend standard rclone FFI behavior:

> [!NOTE]
> **Upstream Integration & Lifecycle:**
> All patches are located in the [backend/core/librclone_patches](https://github.com/Zarestia-Dev/rclone-manager/tree/master/backend/core/librclone_patches) folder. These custom extensions are temporary; once proper native support for these RPC endpoints and features is submitted and merged upstream into official Rclone PRs, these local patches will be removed.

- **Config Encryption Detection (`config/isencrypted` RPC):** Registers a custom endpoint to allow the GUI to query if the local configuration is encrypted before accessing it. A file encrypted with a newer format than `RCLONE_ENCRYPT_V0` is reported as an error, as rclone itself does, rather than as not encrypted.
- **Config Encryption (`config/encrypt` RPC):** Registers a custom endpoint to encrypt the configuration in-process.
- **Config Decryption (`config/decrypt` RPC):** Registers a custom endpoint to remove password protection and decrypt the configuration in-process.
- **Config Password Validation (`config/validatepassword` RPC):** Registers a custom endpoint to safely validate a candidate password against the encrypted config file. Unlike the built-in `config/unlock` - which only hashes and stores the password in-memory without ever checking if it is correct - this endpoint reads the config file directly, derives the key via `SHA256("[password][rclone-config]")`, and attempts a real `secretbox.Open` decryption. It returns a structured error (`"wrong password: decryption failed"`) on failure rather than silently succeeding and causing a panic later when `LoadedData()` tries to decrypt the file inside an RC job context. On success it also activates the key in-memory, so no separate `config/unlock` call is required afterwards. A wrong password leaves the active key untouched, so the check is also safe while the configuration is unlocked; rclone's own `config.Decrypt` would clear it.
- **Native In-Process Archive Endpoint (`operations/archive` RPC):** Registers a custom endpoint to perform `create`, `extract`, and `list` operations directly in Go using rclone's internal archive packages (`cmd/archive/create`, `cmd/archive/extract`, `cmd/archive/list`). This bypasses Cobra CLI parsing, avoids process-level stdout hijacking, and automatically excludes target archive files created inside source directories to eliminate infinite self-archiving loops.
- **Native In-Process CryptCheck Endpoint (`operations/cryptcheck` RPC):** Registers a custom endpoint to verify the integrity of encrypted remotes directly in-process via Go FFI.
- **Cancellable File Reads (`operations/getfile` and `operations/cancelread` RPC):** Wraps rclone's `operations/getfile` in place. A call with a `readToken` stops after 30 seconds, or as soon as `operations/cancelread` is called with the same token; a call without one behaves exactly as upstream.
- **Cache Directory (`config/setcachedir` RPC):** Sets rclone's cache directory at run time. rclone only takes it as the `--cache-dir` flag, which an in-process library cannot pass, and the default points at a directory Android apps cannot write.
- **Bisync Working Directory (`sync/bisync` wrapper):** Points a missing `workdir`, or one under `/data/local/tmp` that a profile saved from an old default, at the app's cache directory.
- **Storage Access Framework VFS (`vfs/stream/*` RPC):** `mount`, `unmount`, `list`, `stat`, `open`, `read`, `write`, `close` and `forget` give the documents provider file-handle access to a remote through rclone's VFS. `vfs/stream/busy` reports, through rclone's `VFS.Busy()`, whether a file is still open for writing or waiting to be uploaded, so the app keeps the phone awake until the upload is done.
- **Automatic Confirmation & Passwords:** Sets global options (`AskPassword = false` and `AutoConfirm = true`) to prevent Go FFI calls from locking/hanging on interactive terminal prompts.
- **Environment Sync (`RcloneSyncEnv`):** Exports a C function to synchronize environment variables between Rust/Tauri and the Go runtime.
- **DNS-over-HTTPS (DoH) Injection:** Specifically on Android, overrides the default net resolver to route all hostname lookups securely via HTTPS, bypassing system socket blocks on port 53.

---

## [[icon:settings.primary]] Technical Details (Under the Hood)

### 1. DNS-over-HTTPS (DoH) Resolver

On Android, apps are prevented from sending raw UDP packets to external DNS servers on port 53. To ensure network requests do not fail with `lookup: no such host` or `operation not permitted`, RClone Manager dynamically overrides Go's default network resolver with a built-in **DNS-over-HTTPS (DoH)** proxy.

- All DNS queries are transparently tunnelled as standard HTTPS POST requests (port 443) to secure DoH endpoints at `https://1.1.1.1/dns-query` (Cloudflare) and `https://8.8.8.8/dns-query` (Google).

### 2. Deep Link Registration

Tauri automatically configures the custom scheme intent-filters for Android and iOS using the scheme definitions in `tauri.conf.json`:

```json
"deep-link": {
  "mobile": [
    {
      "scheme": ["rclone-manager"],
      "appLink": false
    }
  ]
}
```

Tapping the **"Open RClone Manager"** button on the authentication success page opens `rclone-manager://oauth?status=success`, bringing the app back to the foreground to complete account creation.

---

## [[icon:build.primary]] Building from Source

To compile the Android application locally, your development machine must be configured for mobile cross-compilation.

### Prerequisites

1. **Go Compiler:** Use the version required by your Rclone source checkout to build the `librclone` FFI shared library.
2. **Android SDK & NDK:**
   - Ensure the Android SDK and NDK are installed (NDK version 26.x or newer is recommended).
   - Set the `ANDROID_HOME` environment variable to your Android SDK path.
   - Set the `NDK_HOME` environment variable to your Android NDK path (e.g., `/home/user/Android/Sdk/ndk/26.1.10909125`).
3. **Rust Targets:** Install the required Android targets using rustup:
   ```bash
   rustup target add aarch64-linux-android armv7-linux-androideabi x86_64-linux-android i686-linux-android
   ```

### Compile Commands

To run the application in development mode with hot-reloading on a connected Android device or emulator:

```bash
npm run tauri android dev -- --features mobile -- --no-default-features
```

To build the debug APK package:

```bash
npm run tauri android build -- --debug --features mobile -- --no-default-features
```

Once built, the installer package will be generated at:
`backend/desktop/gen/android/app/build/outputs/apk/debug/app-debug.apk`
