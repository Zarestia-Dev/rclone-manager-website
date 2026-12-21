# [[icon:desktop_windows.primary]] Desktop Configuration

The desktop app runs on Linux, Windows and macOS. It starts its own Rclone engine, and can also connect to Rclone running on another computer (**Backend Management**). This page covers what is specific to the desktop: the tray, windows, folders and command line.

---

## [[icon:star.primary]] Key Features

### Remote Management

- **Add, edit, clone and delete** remotes, with web sign-in for providers that need it. See [Remote Management](../user-guide/remote-management.md).
- **Edit `rclone.conf`** directly in the [config file editor](../user-guide/config-file-editor.md).
- **Encrypted config files** are unlocked with the password stored in the system keychain.

### Operations

- **Mount**: Mount remotes as local drives with full VFS support.
- **Serve**: Expose remotes via HTTP, WebDAV, FTP, SFTP, or DLNA.
- **Sync, Copy, Move, Bisync, Check and Delete** profiles with progress and file reports. See [Sync & Transfer Jobs](../user-guide/sync-and-transfer.md).
- **Windows only**: read sources from a VSS snapshot, and run a Sync before sign-in.
- **Power Inhibitor**: OS-level sleep prevention on Linux (`systemd logind`), Windows (`SetThreadExecutionState`), and macOS (`NSProcessInfo`) while transfer operations or mounts are active. See **[Power Management & Safety](../user-guide/power-management.md)**.

### Scheduling & Automation

- **Cron schedules** for any profile. See [Scheduler & Automations](../user-guide/scheduler.md).
- **Filesystem Watchers**: Local directory monitoring for automated sync runs. For debounce delays and net-change rules, see **[Filters & File Monitoring](../user-guide/filters-and-monitoring.md)**.
- > [!TIP]
  > **Example:** `15,45 8-18/2 * 1,11 1-5` runs at minutes 15 and 45 of every second hour from 08:00 to 18:00, Monday to Friday, in January and November.

---

## [[icon:dashboard.primary]] Interface Overview

### Main Window

- **Remotes**: every remote with the state of its mounts, serves and jobs.
- **Quick actions**: up to three operations per remote, also in the tray menu.
- **Jobs**: progress and transfer speed of running jobs, and the jobs that finished.

### Settings

- The theme follows the system's light or dark mode.
- [Settings](../user-guide/settings.md) covers **Preferences** (`Ctrl + ,`) and **Rclone Flags** (`Ctrl + .`), the global options for mounts, VFS and transfers. Saved option sets are in [Template Management](../user-guide/template-management.md).
- [Keyboard Shortcuts](../user-guide/keyboard-shortcuts.md) lists the shortcuts of the main window, the File Browser and Flow.

### System Tray & Window Management

- **Closing the window** keeps the app running in the tray, with its mounts, jobs, schedules and file watchers.
- **Memory Optimization** (**Preferences › Developer**, on by default) closes the window's interface completely, so it uses no memory until you open it again from the tray.
- **Dialogs in their own windows**: with **Detached Dialogs** on, dialogs open as separate windows, which are closed completely when you close them.

### OS Power Inhibitor (Automatic Sleep Prevention)

When file transfers, sync operations, or active mounts are running, RClone Manager automatically registers an OS-level power inhibitor assertion (`systemd logind` on Linux, `SetThreadExecutionState` on Windows, `NSProcessInfo` on macOS) to prevent the computer from going into idle sleep mid-transfer. It also listens for OS shutdown and termination signals to cleanly unmount FUSE drives and stop active tasks.

For full technical specifications, Linux D-Bus details, and terminal verification commands (`systemd-inhibit`, `powercfg`, `pmset`), see the dedicated guide: **[Power Management & Safety](../user-guide/power-management.md)**.

---

## [[icon:terminal.primary]] CLI & Path Resolution

While primarily a GUI application, RClone Manager supports command-line arguments and environment variables for external automation and shell scripts.

For complete flag specifications and environment variables, see the **[CLI Reference](../getting-started/cli.md)**.

### Example Usage

To upload a file from a script or a file manager's Send To menu:

```bash
rclone-manager --send-to-remote "Dropbox:" --send-to-path "Backups" "/local/path/to/backup.tar.gz"
```

If RClone Manager is already running, the running app takes the upload.

### Default Directory Locations

| Platform    | Application data                                    | Cache                                    | Logs                                      |
| :---------- | :-------------------------------------------------- | :--------------------------------------- | :---------------------------------------- |
| **Linux**   | `~/.local/share/com.rclone.manager/`                | `~/.cache/com.rclone.manager/`           | `~/.cache/com.rclone.manager/logs/`       |
| **macOS**   | `~/Library/Application Support/com.rclone.manager/` | `~/Library/Caches/com.rclone.manager/`   | `~/Library/Logs/com.rclone.manager/`      |
| **Windows** | `%APPDATA%\com.rclone.manager\`                     | `%LOCALAPPDATA%\com.rclone.manager\`     | `%LOCALAPPDATA%\com.rclone.manager\logs\` |
| **Android** | `/data/user/0/com.rclone.manager/files/`            | `/data/user/0/com.rclone.manager/cache/` |                                           |

The portable app, the Flatpak and a custom `--data-dir` use other folders. `rclone-manager --print-paths` prints the folders an installation uses and exits.

> [!NOTE]
> **Precedence Logic**  
> CLI arguments have the highest priority, followed by Environment Variables, and finally System Defaults.

---

## [[icon:security.primary]] Security & Backup

- **Keychain**: the password of an encrypted `rclone.conf` is stored in the system keychain.
- **Encrypted exports**: a backup can be encrypted with a password of its own.

---

## [[icon:contact_support.primary]] Support & Resources

- [[icon:code.accent]] **Source Code:** [github.com/Zarestia-Dev/rclone-manager](https://github.com/Zarestia-Dev/rclone-manager)
- [[icon:help.primary]] **Issue Tracker:** [Report a bug](https://github.com/Zarestia-Dev/rclone-manager/issues)
- [[icon:update.success]] **Stay Updated:** Follow the repository to get notified of new releases.
