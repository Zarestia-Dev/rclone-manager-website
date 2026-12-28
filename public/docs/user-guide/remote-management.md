# Creating and Managing Remotes

A remote is a named Rclone connection. It can point to an account, a server or a local storage location.

- [Add a remote](#1-add-a-remote) with a sign-in or with its connection details.
- [Sign in](#2-sign-in) and [answer provider questions](#3-answer-provider-questions) when the provider asks for them.
- [Import a remote](#15-import-from-rcloneconf) from a section of an `rclone.conf` file.
- [Edit a remote](#4-edit-a-remote), choose its [quick actions](#5-quick-actions) and [encrypt the config file](#7-encrypt-the-config-file).
- Browse its files in the [File Browser](file-browser.md).

## 1. Add a remote

<p align="center">
<img width="240" alt="The + menu with Add New Remote and Wizard" src="../assets/add-remote-menu.webp" />
</p>

Open **+** in the top-left corner and choose **Add New Remote**, or press **`Ctrl + N`**. **Wizard** opens **What do you want to do?**, which asks what you want to do with a remote in your own words and sets up the operation for you.

### 1.1 Choose a provider

<p align="center">
<img width="608" alt="Provider list with Google Drive, Microsoft OneDrive, Dropbox, Local Disk and Other connections" src="../assets/add-remote-picker.webp" />
</p>

The list starts with the most common providers. Choose **Other connections** for every other type, such as S3, SFTP or WebDAV, or type the name of a service or protocol in the search field. **Import from rclone.conf** fills in the form from a remote you already have in another `rclone.conf` file.

### 1.2 Providers with a web sign-in

<p align="center">
<img width="608" alt="Google Drive remote with a name, the shared client ID warning and Create" src="../assets/add-remote-google-drive.webp" />
</p>

Google Drive, OneDrive, Dropbox and other providers that sign in through a web page need only a **Remote Name**. You sign in after you select **Create**. **Connection options** holds the provider's other fields.

When a provider would use the client ID that all Rclone users share, the dialog warns that the provider limits its request rate. Select **Add client ID** to enter your own; **How to create your own client ID** opens the provider's guide.

The header shows the provider's Rclone support tier, which rates how well Rclone supports the provider, not your storage plan. Select **i** for the provider's features and hashes, and **Change** to choose another provider.

### 1.3 Providers with connection details

<p align="center">
<img width="608" alt="SFTP remote with Host, User, Port and Pass fields" src="../assets/add-remote-sftp.webp" />
</p>

Other providers show their fields right away. Required fields are marked with an asterisk, **Details** shows Rclone's full help for a field, and the reset button next to a changed field restores its default. **Advanced Options** lists the fields most setups do not need. Its gear button shows the options for how Rclone creates the remote, such as whether passwords are obscured, and the **`<>`** button switches to editing the configuration as JSON.

> [!IMPORTANT]
> Passwords are always hidden. While **Restrict Values** is enabled in your settings (it is by default), the fields Rclone marks as sensitive, such as the host and user of an SFTP server, are hidden too, and their values cannot be copied or cut. Leave it enabled, especially on a server that others can reach.

Select **Create** to save the remote. A provider without a web sign-in connects with the details you entered, and the remote appears in the list.

### 1.4 Configure profiles before saving

<p align="center">
<img width="700" alt="Mount profile of a new remote with source and destination paths" src="../assets/add-remote-profiles.webp" />
</p>

Select **Configure profiles** to set up mount, sync, copy, move, bisync, serve, check and delete profiles before the remote exists. Choose an operation in the sidebar, or move between them with **Back** and **Next**. **Create** saves the remote with its profiles from any page. You can also add profiles later on the remote's tabs.

### 1.5 Import from rclone.conf

<p align="center">
<img width="608" alt="Import from rclone.conf with a pasted WebDAV section and Fill in the form" src="../assets/add-remote-import.webp" />
</p>

Choose **Import from rclone.conf** in the provider list and paste one remote section, from its `[name]` line to the next section. **Fill in the form** opens the provider's form with the name and every value filled in, so you can check them before you select **Create**. Nothing is saved before that. If a remote with that name already exists, choose another name in the form.

To copy a section out of the app, open the [config file editor](config-file-editor.md) and choose **Copy as INI** on the remote.

---

## 2. Sign in

<p align="center">
<img width="608" alt="Sign in to Microsoft OneDrive with the Use a web browser switch" src="../assets/add-remote-sign-in.webp" />
</p>

After **Create**, a provider with a web sign-in asks how you want to sign in. With **Use a web browser** on, **Continue** opens the provider's sign-in page in your default browser. Turn it off if you cannot use a browser on the device running Rclone, such as a server: sign in on another device with a browser, then paste the result into the dialog.

When you have authorized the sign-in, the remote appears in the list. **Cancel** stops the sign-in and leaves your running operations alone. Sign-in uses Rclone's own OAuth support (`rclone v1.75+`), on the desktop and with a remote Rclone server alike.

---

## 3. Answer provider questions

<p align="center">
<img width="608" alt="OneDrive question Type of connection for the remote Work" src="../assets/add-remote-question.webp" />
</p>

Some providers ask more questions while the remote is created, as the Rclone CLI does. OneDrive, for example, asks which kind of drive to use after you sign in, because the drives come from your account. Each question shows the remote's name and provider. Required questions are marked with an asterisk, a changed answer can be reset to Rclone's default, and **Continue** sends the answer. If Rclone rejects an answer, its message appears under the field.

Unlike the CLI, the dialog does not ask whether you want to edit advanced settings at the end.

Google Drive is set up with Rclone's default answers. To choose a Shared Drive instead of My Drive, turn on **Step-by-step setup** as described in [Shared Drives and Combined Remotes](shared-drives.md).

---

## 4. Edit a remote

<p align="center">
<img width="800" alt="The page of the remote backup-crypt with quick actions, Disk Usage, Jobs and Remote Configuration" src="../assets/remote-page.webp" />
</p>

Select a remote on the **Home** page, in **Quick Remote Access**, or in the sidebar (**Toggle Sidebar**, top left). With many remotes, use the search button next to the sidebar's **Remotes** heading.

The remote's page shows its storage use, its jobs and its **Remote Configuration**. Select the pencil (**Edit Configuration**) to open the same dialog you use to add a remote. The name and the provider cannot change there; to use another name, [clone](#6-other-remote-actions) the remote.

When the remote would use the client ID that all Rclone users share, its page shows the same notice as the dialog, with **Add client ID** and the provider's guide.

Remotes created outside the app, with `rclone config` or by hand in `rclone.conf`, can be edited the same way. A remote defined by `RCLONE_CONFIG_<NAME>_…` environment variables is shown and can be used, but not edited, cloned, exported or deleted in the app: change the variables instead.

---

## 5. Quick actions

The buttons under the remote's name (**Mount**, **Sync** and **Bisync** by default) start the remote's operations with one click. Select the gear (**Configure Quick Actions**) to star up to three actions and drag them into order. The same actions appear on the remote's card on the **Home** page and in the tray menu.

---

## 6. Other remote actions

**More Actions** (⋮, top right of the remote's page) holds:

- **Show in Tray Menu**: list the remote in the tray menu. Shown only where the tray is available.
- **About Remote**: details of the remote and its provider.
- **Empty Trash**: empty the provider's trash. Shown only for providers that have one.
- **View Logs**: the log lines of this remote only.
- **Inspect in RC Console**: open the RC console with this remote filled in.
- **Clone Remote**: copy the remote under a new name. The provider cannot change.
- **Export Configuration**: open the export dialog for this remote.
- **Reset Settings**: reset the remote's mount, sync, serve and other profiles in the app. The remote's Rclone configuration is kept.
- **Delete Remote**: remove the remote from `rclone.conf`. Before you confirm, the dialog lists the mounts, serves and jobs it stops, and the remote's saved profiles, quick runs and automations. Workflows that use it are kept and may need changes. The files on the remote are not touched.

---

## 7. Encrypt the config file

By default Rclone keeps `rclone.conf`, with its tokens and passwords, as plain text. Rclone can encrypt it with a password.

1. On the **Home** page, select **RClone Manager** (the logo with the backend's name) to open **Backend Management**.
2. Select **Edit Backend** on **Local**, then open the **Security** tab.
3. Enter a password twice and select **Enable Encryption**.

The password is stored in your system's keychain (Secret Service such as GNOME Keyring or KWallet, Windows Credential Manager, macOS Keychain), so the app can unlock the file when it starts. The **Security** tab also changes the password and removes the encryption.

> [!WARNING]
> Rclone cannot decrypt the file without the password. Keep a copy of it somewhere else than this computer.

For a backend on another device, the **Security** tab stores the password of that device's config file and shows whether it opens the file. Encrypt that file on the device itself.

The config file editor (**Edit the rclone config file** in **Backend Management**) works on an encrypted file too. See [Config File Editor](config-file-editor.md).

---

## Related documentation

- [Shared Drives and Combined Remotes](shared-drives.md)
- [File Browser](file-browser.md)
- [Config File Editor](config-file-editor.md)
- [Sync & Transfer Jobs](sync-and-transfer.md)
- [Scheduler & Automations](scheduler.md)
- [Visual Workflows](workflows.md)
- [Quick Runs](quick-runs.md)
- [Mounting Drives](mounting.md)
- [Template Management](template-management.md)
- [Dynamic Paths & Macros](dynamic-paths.md)
- [Troubleshooting](../support/troubleshooting.md)
