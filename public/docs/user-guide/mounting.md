# Mounting remotes {#mounting-remotes-the-illusion-of-local-storage}

A mount exposes a remote or one of its folders as a drive or directory on the machine running Rclone. Use **File Browser** instead for occasional access from the app or browser.

## Prerequisites {#prerequisites-the-reality-of-operating-systems}

- **Windows:** install [WinFsp](https://winfsp.dev/) and choose an unused drive letter or a mount path accepted by WinFsp.
- **macOS:** install [macFUSE](https://macfuse.github.io/) and follow the [macOS troubleshooting guide](../support/troubleshooting-macos.md) if the extension needs approval.
- **Linux:** install the FUSE package for your distribution. See [Linux troubleshooting](../support/troubleshooting-linux.md#issue-3) if RClone Manager runs in Flatpak.
- **Server or remote backend:** the mount is on the machine running Rclone. For a container, check the [Server configuration guide](../platform/configuration-server.md) for FUSE access and bind mounts.
- **Android:** see the [Android guide](../platform/configuration-android.md) for available storage and mount options.

## Configure a mount during remote setup {#1-configuring-a-mount-during-setup-quick-remote-modal}

Open the **Quick Remote** dialog and configure its mount settings if that provider supports quick setup. To configure a remote you already use, open its **Mount** tab.

### Enable auto-mount on startup {#11-enable-auto-mount-on-startup}

Enable **Auto-Mount on Startup** to have the app attempt the profile when it starts. To start the desktop app at OS login, enable that separately in the app preferences. For a failed startup mount, check the reported error and start the mount manually after resolving it.

### Source and destination paths {#12-source-and-destination-paths}

**Source Path** is a folder inside the remote. For example, a remote named `Archive` and a source named `Projects` refer to `Archive:Projects`. **Destination Path** is the drive letter or local path where the files should appear. For Server, that local path is on the server or in the container.

<img width="669" height="596" alt="Quick Remote dialog with source, destination and auto-mount options" src="https://github.com/user-attachments/assets/a8a4aac4-6dd3-4a78-80de-bd00eedb2e31" />

### First mount {#13-immediate-execution}

After saving the remote, check the **Mount** tab. If the profile is not running, select it and start the mount. Verify that you can list the destination in the file manager on the mount host.

## Configure mount profiles {#2-detailed-remote-add-modal}

Use **Detailed Remote** when setting up custom mount types or flags. For an existing remote, edit or add a profile on its **Mount** tab.

### Mount profiles {#21-mount-profiles}

Use the default profile or create a named profile for each source and destination pair. Profiles can use different shared VFS, filter and backend settings. See [Template management](template-management.md) before changing caching and transfer defaults.

### Mount type {#22-mount-type}

Available types depend on the Rclone engine and host. Leave the mount type at its default unless you need a specific implementation. The [upstream mount reference](https://rclone.org/commands/rclone_mount/) explains platform requirements.

### Mount flags {#23-mount-flags}

Use the options exposed by the connected Rclone version. The reset control next to an edited field restores its default. Save changes to the profile before restarting the mount.

## Check mount status {#3-overview-mount-status}

Open the remote's **Mount** tab to see the configured source and destination, active state and controls for starting or stopping a mount. If an active mount is local to the desktop app, the folder control opens its path in the system file manager.

![Mount controls showing saved profiles, mount status and the destination path](../assets/mount-control.png)

### Storage usage {#the-storage-discrepancy}

Storage usage shown by the mount can differ from the remote summary. The mount displays filesystem statistics from the mounted path. The remote summary uses information returned by the storage provider.

### VFS queue monitoring

With a write cache enabled, uploaded files may wait in the VFS queue. Check **VFS Status** for pending writes and errors before stopping the mount. See [Template management](template-management.md) for the available cache modes.

## Edit or stop a mount {#4-editing-configuration}

Open the remote configuration and select its mount profile. Update the paths or flags and save. For an active mount, allow pending writes to finish, stop the mount, then start the profile again to apply the changes.

### Related documentation

- [Remote management](remote-management.md)
- [Sync and transfer jobs](sync-and-transfer.md)
- [Troubleshooting](../support/troubleshooting.md)
- [Rclone mount reference](https://rclone.org/commands/rclone_mount/)
