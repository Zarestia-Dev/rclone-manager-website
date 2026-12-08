# Getting started

Set up RClone Manager, open a storage location and verify that the app can list its files.

## 1. Choose where to run it {#installation}

- **Desktop:** install the app on [Windows](../platform/installation-windows.md), [macOS](../platform/installation-macos.md) or [Linux](../platform/installation-linux.md).
- **Server:** follow [Server installation](installation-server.md) and open the address of your server in a browser.
- **Android:** check the [Android beta guide](../platform/configuration-android.md) for installation and platform limitations.

## 2. Complete first launch {#first-launch}

1. Launch the app or open your Server URL. Follow the setup prompts if Rclone still needs to be installed.
2. In **Select Rclone Config**, choose **Default** for the standard configuration path or **Custom** to select a different existing `rclone.conf`. On Server, that path is on the host or inside the container.
3. In **Choose Primary UI**, select **Classic Dashboard** for the home screen and remote controls, **File Browser (Nautilus)** for file management, or **Flow Workspace** for quick runs and workflows. You can switch through the application menu later.
4. Select **Get Started**.

## 3. Configure a remote

A remote is a named Rclone connection to a storage location. An existing configuration brings its remotes with it. To add one, open **+** and choose **Quick Remote** for a supported provider or **Detailed Remote** to set provider-specific fields. Follow the provider's sign-in or credential instructions, then save.

Open the application menu and choose **File Browser**. Select the remote from the sidebar and confirm that you can open a folder. See [Remote management](../user-guide/remote-management.md) for OAuth, editing and the File Browser.

## 4. Run a test transfer {#next-steps}

Open a remote and use its **Operations** tab to create a **Copy** profile with a small source folder and a separate test destination. Enable **Dry Run** to preview the transfer. When the preview matches what you expect, disable **Dry Run**, start the profile and confirm that the files appear at the destination.

[Sync and transfer jobs](../user-guide/sync-and-transfer.md) explains the differences between Copy, Sync, Move and Bisync, and where to inspect transfer results.
