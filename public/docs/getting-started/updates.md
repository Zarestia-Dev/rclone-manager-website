# [[icon:update.primary]] Updates & Upgrades

This guide explains how updates are checked, downloaded, and applied in RClone Manager for both the application itself and the core **Rclone** engine.

---

## [[icon:apps.primary]] Application Updates

RClone Manager distributes updates through different channels and mechanisms depending on the platform and package format you use.

### 1. In-App Updates

Every build checks the GitHub Releases for the package that matches how it was installed, and only announces an update when that package exists. Each release carries a signed catalog (`updater.json`); the app verifies its signature, and the size and checksum of the file, before it installs anything.

| Installation                                | How it updates                                                                                                                                                                                                                    |
| :------------------------------------------ | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Windows setup (`-setup.exe`)                | The app exits, the setup runs for your user, and the app starts again.                                                                                                                                                            |
| Windows MSI                                 | The MSI runs after the app exits and Windows asks for administrator approval; the app starts again, also when you decline.                                                                                                        |
| macOS app                                   | The app bundle is replaced in place. If the folder belongs to you, as it does in `/Applications` for an administrator, no password is asked. If it belongs to another user, macOS shows its password dialog.                      |
| Linux AppImage                              | The AppImage file is replaced (it must be in a writable folder).                                                                                                                                                                  |
| Linux `.deb`, `.rpm` and Arch packages, AUR | The package is installed with `dpkg`, `rpm` or `pacman` as root, after asking for your password through the system prompt (polkit, or a `zenity` or `kdialog` dialog). It applies when the package manager owns the installation. |
| Portable (Windows, Linux, macOS)            | The app downloads the signed portable `.zip`, verifies it and replaces its own executable.                                                                                                                                        |
| Server (`rclone-manager-server`)            | A standalone server replaces its executable from the signed `.zip`; a server installed from a DEB, RPM, Arch package, setup or MSI updates through that package format, like the desktop app.                                     |
| Android (direct APK)                        | The app verifies the APK, then Android's installer asks for your confirmation.                                                                                                                                                    |
| Flatpak, Docker                             | Not installed by the app. It only announces the new version; update with your package manager (see below).                                                                                                                        |

- **Channels**: In **Settings → About**, you can choose between the **Stable** and **Beta** update channels. On the Stable channel, a beta build moves to the latest stable release right away, even when its version number is lower, for every installation the app updates itself (packages, setups, the MSI and the macOS app). On the Beta channel only a newer release is offered. Android and the installations that another source manages only ever move forward.
- **Releases without a package for you**: When a release has no file for your installation (for example a stable release that predates the macOS app updater), the app announces the release and opens its page, and you install it by hand.
- **Version 0.3.6 and older**: these versions update with the Tauri updater, whose files releases no longer carry, so they do not find newer versions. Download and install the current release once by hand; from 0.3.7 on the app updates itself as described here.
- **Restart Now**: The update is downloaded first and installed when you press **Restart Now**. If you cancel a password dialog, the app says that administrator permission was not given and keeps the verified download, so **Restart Now** tries again without downloading it a second time.
- **Administrator password**: The portable and server `.zip` updaters never ask for a root or administrator password. If the executable or its folder is read-only or owned by another user, installation is disabled and the reason is shown; update it with your deployment tooling instead. Packages, the MSI and a macOS app that you do not own are the exceptions: they use the system's own password prompt, and without a session that can show one (a headless service, for example) the app shows the command to run yourself and keeps the verified download.
- **Credentials and launch arguments**: The updated app is started with the same arguments as the running one. Anything on the command line, such as `--pass`, is visible to every user on the machine through `ps` and `/proc/<pid>/cmdline`, so give passwords through `RCLONE_MANAGER_PASS` in an owner-only file instead (see the [server guide](installation-server.md)). On Windows the arguments reach the restart script through its private environment, not its command line, and are never written to disk.
- **Turning updates off**: Set `RCLONE_MANAGER_DISABLE_UPDATES=1` to keep release checks but disable in-app installation.

---

### 2. [[icon:inventory_2.primary]] Package-Managed Installations

For Flatpak and Docker installations the in-app updater does not install anything. The app still shows when a new version exists; update it the way you installed it. The AUR packages `rclone-manager` and `rclone-manager-server` repackage the release's Arch package, so the app updates them itself; the commands below do the same from the terminal.

- **Arch Linux (AUR)**:

  **Using `yay`:**

  ```bash
  yay -Syu rclone-manager
  ```

  **Using `paru`:**

  ```bash
  paru -Syu rclone-manager
  ```

  The server package updates the same way; use `rclone-manager-server` instead of `rclone-manager`.

  **Manual Build (Git):**

  ```bash
  git clone https://aur.archlinux.org/rclone-manager.git
  cd rclone-manager
  makepkg -si
  ```

- **Debian/Ubuntu (`.deb`), Fedora (`.rpm`) and Arch (`.pkg.tar.zst`)**: The app installs new versions itself (see the table above). If that is not possible, for example without a password prompt, download the new package from [GitHub Releases](https://github.com/Zarestia-Dev/rclone-manager/releases) and install it with your package manager (for example `sudo apt install ./package.deb`, `sudo dnf install ./package.rpm` or `sudo pacman -U package.pkg.tar.zst`).
- **Flatpak**:
  ```bash
  flatpak update io.github.zarestia_dev.rclone-manager
  ```
- **Docker Container**: The container announces a new `server-v` release once its matching server package is published. Pull the latest image and re-create your container:
  ```bash
  docker pull ghcr.io/zarestia-dev/rclone-manager:latest
  ```
  Docker and Podman containers are detected automatically. On other container runtimes, set `RCLONE_MANAGER_INSTALLATION_TYPE=container` so the app does not try to replace its executable inside the container.

#### Resolving a Package Collision on Arch

If an older release replaced your AUR installation with the Debian package, the AUR package (`rclone-manager`) and the `.deb` (`r-clone-manager`, with an extra hyphen) can both be registered. Remove the `.deb` and reinstall the AUR package:

```bash
sudo dpkg --remove r-clone-manager
yay -Syu rclone-manager
```

---

## [[icon:settings_suggest.primary]] Rclone Engine Updates

RClone Manager can update the core **Rclone** binary independently of the GUI application using Rclone's built-in `selfupdate` API.

### 1. Execution Flow

Go to **Settings → About Rclone** to toggle auto-checks, select channels (**Stable** vs **Beta**), and trigger updates.
The manager selects an update strategy dynamically based on folder write permissions.

### 2. Update Strategies

| Strategy              | When it applies                                                         | Action taken                                                                                                                                                                                                 |
| :-------------------- | :---------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **In-Place Swap**     | Configured Rclone path is in a writable directory.                      | Overwrites the current Rclone binary file directly.                                                                                                                                                          |
| **Download-to-Local** | Active Rclone is system-wide (e.g. `/usr/bin/rclone`) and is read-only. | Downloads the binary to the RClone Manager config directory (e.g., `~/.config/rclone-manager/rclone.new`) and registers a pending update. The swap is safely completed on next application restart/shutdown. |
| **Remote Instances**  | Active backend is remote (e.g. running on a VPS or remote NAS).         | Triggers `selfupdate` on the remote server via the RC API. **Requires a manual restart of the remote Rclone process/service to apply.**                                                                      |

> [!TIP]
> **Check Current Settings**  
> You can view or change the active Rclone binary path in **Settings → Core → Rclone Binary**. If you are using the Flatpak version and want to use your system's Rclone binary, ensure it points to the host prefix path: `/var/run/host/usr/bin/rclone` as explained in the [Linux Troubleshooting Guide](../support/troubleshooting-linux.md#issue-6).
