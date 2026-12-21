# [[icon:edit_note.primary]] Config File Editor

The config file editor opens the `rclone.conf` file of the active backend as text, so you can change several remotes at once, fix a value the remote dialog does not show, or paste remotes from another computer.

Press **`Ctrl + Alt + C`**, or open **Backend Management** (select **RClone Manager** on the **Home** page) and choose **Edit the rclone config file**. It edits the file of the backend you are connected to, also when that backend runs on another computer.

<p align="center">
<img width="1100" alt="rclone config file editor with the remotes backup-disk, documents, pictures and backup-crypt" src="../assets/config-editor.webp" />
</p>

> [!WARNING]
> The file holds the tokens and passwords of your remotes, and a wrong edit can break a remote. Keep a copy before larger changes, for example with **Copy as INI** or an export.

## The sidebar

- The file card shows the file's name, path and whether it is encrypted. Select it to open the backend's security settings.
- **Remotes** lists the sections of the file. Select one to jump to it in the editor. Right-click it for **Copy as INI** (the whole section) or **Copy remote name**.
- **Paste from clipboard** adds the remote sections on the clipboard to the end of the file. You can also paste into the editor.

## Warnings

The editor checks the text as you type:

- **Remote names appear twice**: Rclone merges sections with the same name into one remote, and later values replace earlier ones.
- **Remotes in use are missing**: a mount, a job or a saved item uses a remote that is no longer in the file. The remote is listed as **Not in the file**, and what uses it stops working once you save.

## Saving

**Save** asks first when one of the warnings above applies. The new text replaces the file only after Rclone has read it, so a file Rclone cannot read is not saved.

If the file changed after you opened it, for example because Rclone renewed a token, it is not saved: select **Refresh** and make your edits again, so the new token is not overwritten. **Cancel** asks before it discards unsaved changes.

Remotes defined by `RCLONE_CONFIG_<NAME>_…` environment variables are not in the file, so the editor does not show them.

## Encrypted files

An encrypted file asks for its password (**Unlock**). Saving encrypts it again with the same password. To change or remove the password, use **Open security settings**. See [Encrypt the config file](remote-management.md#7-encrypt-the-config-file).

## Large files with the server

In the browser, the editor sends the whole file in one request. The server refuses requests over **Largest Request (MiB)** (16 MiB by default, in **Preferences › Core**); raise it if a very large config file cannot be saved.

## Related documentation

- [Remote Management](remote-management.md)
- [Settings](settings.md)
- [Keyboard Shortcuts](keyboard-shortcuts.md)
