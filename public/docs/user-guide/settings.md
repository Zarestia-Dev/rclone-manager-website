# [[icon:settings.primary]] Settings

RClone Manager has two settings windows: **Preferences** for the app itself and **Rclone Flags** for Rclone's global options. Both show each setting as a row with its name, a short description and its control.

## Preferences

Open **Preferences** with **`Ctrl + ,`** or from the application menu.

<p align="center">
<img width="680" alt="Preferences with the General tab and the Details of Language open" src="../assets/preferences.webp" />
</p>

| Tab           | Holds                                                                                                                                                                 |
| :------------ | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **General**   | Language, startup view, start at sign-in, tray icon, notifications, **Restrict Values**, interface scale and other app behaviour                                      |
| **Core**      | Rclone binary path, **Additional Rclone Flags**, **Rclone Environment Variables**, bandwidth limit, connectivity check and, for the server, **Largest Request (MiB)** |
| **Developer** | Log level and memory optimization                                                                                                                                     |

**File Browser Preferences** (layout, sort, hidden files, upload settings for the browser and **Ask for the Options on Each Transfer**) open from the menu at the top of the [File Browser](file-browser.md) sidebar.

Some settings exist only where they apply, for example the tray on desktops and **Largest Request (MiB)** with the server.

### Rows

- **Details** shows more about the setting, such as the environment variable that can set it.
- A changed setting gets a reset button that restores its default.
- The search button at the top left searches the names and descriptions of every tab.
- Settings that need the Rclone engine to restart are collected in a bar at the bottom: **Discard Changes** or **Save & Restart Engine**.

### Environment variables

Every app setting can be set by an environment variable, such as `RCLONE_MANAGER_GENERAL_LANGUAGE`; **Details** shows the name of each. While the variable is set, it overrides the setting: the row shows **Set by an environment variable** and the setting cannot be changed in the app. The value is not saved: remove the variable to change the setting again. See the [CLI Reference](../getting-started/cli.md).

## Rclone Flags

Open **Rclone Flags** with **`Ctrl + .`** or from **Advanced Settings** in the application menu. It sets Rclone's global options, such as transfers, checkers and VFS caching, for every job of the active backend.

<p align="center">
<img width="680" alt="Rclone Flags search for --transfers showing the Transfers option under Main › General" src="../assets/rclone-flags-search.webp" />
</p>

Search (the button at the top left) understands what you would type on the command line:

- a flag: `--transfers` or `--transfers=8`
- an environment variable: `RCLONE_TRANSFERS`
- a name or a word of the description: `read-only`

When nothing matches, it suggests the closest flag. **Details** on a row shows the help, the flag and its default. A path option has a button to choose a file or folder.

The window leaves out `bwlimit`, `tpslimit` and `tpslimit_burst`: Rclone reads them only when it starts, so changing them here would do nothing. Set the bandwidth limit on the **Home** page or in **Preferences › Core** instead.

> [!TIP]
> Options for one remote or one job belong in its profile, not here. See [Sync & Transfer Jobs](sync-and-transfer.md) and [Template Management](template-management.md).

## Related documentation

- [File Browser](file-browser.md)
- [Config File Editor](config-file-editor.md)
- [Keyboard Shortcuts](keyboard-shortcuts.md)
- [CLI Reference](../getting-started/cli.md)
