# Frequently asked questions

## Installation

### What is RClone Manager?

RClone Manager provides a graphical interface for Rclone. You can browse storage, copy or sync files, run jobs on a schedule and mount remotes as drives where supported.

### What platforms does RClone Manager support?

Desktop packages are available for Windows, macOS and Linux. The Server edition runs on supported Windows, macOS and Linux hosts and has an official Docker image. The Android app is in beta. See the [installation overview](../getting-started/installation.md).

### Why does macOS show RClone Manager as “damaged” or block it from opening?

Gatekeeper can block a downloaded build that macOS cannot verify. Check that you downloaded it from the official release or Homebrew tap, then follow [macOS troubleshooting](../support/troubleshooting-macos.md).

### How do I install RClone Manager?

Open [Downloads](/downloads) for packages or use the [installation guides](../getting-started/installation.md) for package manager commands, drivers and first launch.

### Do I need to install rclone separately?

For Desktop and standalone Server, the app can use a system Rclone binary or guide you through downloading one. The official Docker image includes Rclone. Android uses an embedded engine. See [Rclone engine updates](../getting-started/updates.md) for how to check or change the active binary.

### What are the system requirements?

Requirements depend on the edition, platform and operations you use. For example, Desktop on Windows uses WebView2, and mounting needs a filesystem driver. Use the [platform guides](../getting-started/installation.md) or [Server requirements](../getting-started/installation-server.md#download-the-standalone-server).

## Configuration

### How do I set up my first cloud remote?

Open **+** and choose **Quick Remote** or **Detailed Remote**. Select a provider and follow its authentication steps. [Remote management](remote-management.md) covers OAuth and advanced provider options.

### Where is my configuration stored?

Rclone uses `rclone.conf` for storage connections. On first run you can select the default config path or provide a custom one. [Configuration](../getting-started/configuration.md) links to the settings and data paths for each edition.

### How do I encrypt my cloud storage?

Use a [Rclone crypt remote](https://rclone.org/crypt/) to encrypt files before storing them on the underlying remote. To protect credentials saved in `rclone.conf`, use [configuration encryption](remote-management.md#7-securing-your-configuration-encryption).

### Can I use multiple accounts for the same provider?

Yes. Create a separate remote with a distinct name and sign in with the appropriate account for each one.

## Usage

### What's the difference between Sync and Copy?

**Copy** transfers new or changed files. **Sync** also removes destination files that are absent from the source. Use [Dry Run](sync-and-transfer.md) to review the changes before starting a sync.

### How do I mount a remote as a drive?

Create or select a mount profile on the remote's **Mount** tab and choose a destination on the machine running Rclone. See [Mounting drives](mounting.md) for host requirements and how to unmount.

## Features

### Which cloud storage providers are supported?

RClone Manager uses the providers available in the connected Rclone engine. See the [upstream storage provider list](https://rclone.org/overview/) for capabilities and configuration.

### Can I limit bandwidth usage?

Use **Bandwidth Limit** on the dashboard for the active backend, or set options when configuring an individual job.

### Does RClone Manager auto-update?

Update behavior depends on how you installed the app. See [Updates & Upgrades](../getting-started/updates.md) for which installers can update in-app and which use a package manager or container image.

### Is RClone Manager open source?

Yes. See the [license](../development/license.md) and the [application source](https://github.com/Zarestia-Dev/rclone-manager).

## Troubleshooting

### I'm having connection issues with my remote

Open the remote in **File Browser** to check whether Rclone can list its files. Review the error for expired authorization, permission problems or a provider outage. On Server, check connectivity from the server host or container. See [Troubleshooting](../support/troubleshooting.md).

### Transfers are slow, how can I improve performance?

Check the job report for retries or provider rate limits, then check the global bandwidth limit and the profile’s own options. See [Sync and transfer jobs](sync-and-transfer.md) and [Template management](template-management.md) before adjusting concurrency or caching.

## Getting help

Use [Community and support](/community) to find Discussions, report a bug or contribute a correction to the docs.
