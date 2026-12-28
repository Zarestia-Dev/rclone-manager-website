# Shared Drives and Combined Remotes

A Google Drive remote shows **My Drive**. Shared Drives (formerly Team Drives) are separate drives, so each one needs its own remote or an alias. Rclone's wrapper remotes can then put them all in one folder tree, as Google's own apps do.

- [Add one Shared Drive](#1-add-one-shared-drive) as a remote of its own.
- [Use several Shared Drives with one sign-in](#2-use-several-shared-drives-with-one-sign-in).
- [Put My Drive and the Shared Drives in one tree](#3-put-everything-in-one-tree).
- [Choose a wrapper remote](#4-wrapper-remotes) for other setups.

> [!NOTE]
> Files under **Shared with me** and shortcuts are not Shared Drives. The [File Browser](file-browser.md) marks them with a small link icon.

## 1. Add one Shared Drive

1. Open **+**, choose **Add New Remote** and then **Google Drive**, and enter a name.
2. Open **Connection options** and select the gear (**Show Command Options**).
3. Under **Quick Add**, select **Step-by-step setup**.
4. Select **Create**, sign in and answer the questions.
5. When Rclone asks **Configure this as a Shared Drive (Team Drive)?**, answer yes and choose the drive.

Without **Step-by-step setup**, Rclone answers this question with no, and the remote shows My Drive.

---

## 2. Use several Shared Drives with one sign-in

An `alias` remote can point to a Shared Drive through a Google Drive remote you already have, so you sign in only once.

List your Shared Drives and their IDs in a terminal. Replace `gdrive` with the name of your remote:

```bash
rclone backend drives gdrive:
```

Then create one alias for each drive. Choose **Import from rclone.conf** in the provider list, paste the section with your own name and ID, and select **Fill in the form**:

```ini
[marketing]
type = alias
remote = gdrive,team_drive=0ABCDEFabcdefghijkl,root_folder_id=:
```

> [!TIP]
> `rclone backend -o config drives gdrive:` prints ready-made alias sections for all your Shared Drives, and a `combine` remote named `AllDrives` that holds them.

---

## 3. Put everything in one tree

A `combine` remote shows other remotes as folders. With two of them, My Drive sits next to one **Shared drives** folder, as on the web. Import each section on its own, in this order:

```ini
[shared-drives]
type = combine
upstreams = "Marketing=marketing:" "Finance=finance:"
```

```ini
[google]
type = combine
upstreams = "My Drive=gdrive:" "Shared drives=shared-drives:"
```

You can now browse or [mount](mounting.md) `google` as one drive:

```text
google:
├── My Drive
└── Shared drives
    ├── Finance
    └── Marketing
```

- The folder names cannot contain `/`, which is why the **Shared drives** level needs a remote of its own.
- Files cannot be saved in the top folder of a `combine` remote, only inside its folders.
- To add a drive later, edit the `upstreams` of `shared-drives`.

---

## 4. Wrapper remotes

A wrapper remote stores nothing itself. It changes how one or more other remotes are shown, and you can browse, mount and sync it like any other. Find them under **Other connections** in the provider list.

| Type      | Use it to                                                                                 | Rclone guide                           |
| :-------- | :---------------------------------------------------------------------------------------- | :------------------------------------- |
| `alias`   | Give a folder, or a remote with other options, a name of its own.                         | [Alias](https://rclone.org/alias/)     |
| `combine` | Show several remotes side by side, each in its own folder.                                | [Combine](https://rclone.org/combine/) |
| `union`   | Merge several remotes into one, so that their files appear together in the same folders.  | [Union](https://rclone.org/union/)     |
| `crypt`   | Encrypt file contents, and names if you want, before they are uploaded to another remote. | [Crypt](https://rclone.org/crypt/)     |

> [!IMPORTANT]
> A wrapper needs the remotes it points to. If you rename or delete one of them, update the wrapper too.

---

## Related documentation

- [Creating and Managing Remotes](remote-management.md)
- [Mounting Drives](mounting.md)
- [Config File Editor](config-file-editor.md)
- [Google Drive in the Rclone docs](https://rclone.org/drive/)
