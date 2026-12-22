# [[icon:sync.primary]] Sync & Transfer Jobs

The **Operations** tab of a remote is where you run file transfers against it: Sync, Copy, Move and Bisync, plus Check, Crypt Check, Delete, Copy URL and Archive. Each operation is saved as one or more **profiles**, so a remote can carry several ready-to-run jobs (for example _Photos backup_ and _Documents mirror_) that you start with one click, on a schedule or when local files change.

---

## [[icon:compare_arrows.primary]] Choosing an Operation

| Operation       | What it does                                                                                             |
| :-------------- | :------------------------------------------------------------------------------------------------------- |
| **Sync**        | Makes the destination identical to the source. Files that exist only on the destination are **deleted**. |
| **Copy**        | Copies new and changed files to the destination. Nothing on the destination is deleted.                  |
| **Move**        | Copies files to the destination, then deletes them from the source.                                      |
| **Bisync**      | Two-way sync between two paths: changes on either side are applied to the other.                         |
| **Check**       | Compares source and destination (sizes and hashes) without changing anything.                            |
| **Crypt Check** | Like Check, for a `crypt` remote against its unencrypted source.                                         |
| **Delete**      | Deletes files, empty folders or a whole folder in a path. See [Delete modes](#delete-modes).             |
| **Copy URL**    | Downloads one or more URLs straight into the remote.                                                     |
| **Archive**     | Creates an archive of a path.                                                                            |

> [!WARNING]
> **Sync and Move remove files.** If you are not sure, start with **Copy**, or run the profile once with the **Dry Run** option enabled and review the File Report first.

> [!NOTE]
> A **Bisync** profile needs one initial run with **Resync** enabled, so rclone can record the starting state of both paths. Turn Resync off again after that first run. See the [rclone bisync documentation](https://rclone.org/bisync/) for details.

---

## [[icon:tune.primary]] Creating a Profile

1. Select the remote in the sidebar and open the **Operations** tab.
2. Pick the operation in **Operation Mode**.
3. Use **Add Profile** (or edit the existing **Default** profile). The remote configuration opens on that operation's step.
4. Fill in the paths:
   - **Source Paths**: one or more folders. Use **Add Source** for more than one; see [Several sources](#several-sources).
   - **Destination Path**: a path on this remote, a local folder, or a path on one of your **Other Remotes**.
   - Paths support [Dynamic Paths & Macros](dynamic-paths.md), such as `Backups/$(date)`.
5. Adjust the rclone options if needed (transfers, checkers, Dry Run, and so on), and optionally link the shared **Filter**, **Backend** or **Runtime Remote** profiles under **Advanced Profiles** (see [Filters & File Monitoring](filters-and-monitoring.md) and [Template Management](template-management.md)).
6. Optionally set when the profile runs on its own: on startup, on a schedule or when local files change. See [Scheduler & Automations](scheduler.md).
7. Save. The profile appears in the **Profiles** list of the Operations tab.

Profiles can be renamed, duplicated and deleted from the same profile menu. A profile that is in use by a running job cannot be deleted until the job stops.

---

## [[icon:merge.primary]] Several sources

A Sync, Copy or Move profile can have more than one source path. The dialog shows what that means for the operation you chose:

- **Sync** treats the sources as one folder: the destination keeps every file that is in at least one of them. If the same path is in more than one source, the file from the first source in the list is used (with **Fast List** on, this is not guaranteed). Server-side copy is not used, even when a source and the destination are on the same remote.
- **Copy** copies the sources one after another, starting with the last one in the list, so for a path that is in several sources the file from the first source ends up in the destination. If a source fails, the sources still waiting are not copied.
- **Move** works like Copy and deletes the other versions of a path that is in several sources; set **Backup Dir** to keep them.

No source may overlap the destination: neither can be inside the other. When a file watcher starts a Sync with several sources, every change syncs all sources in full, so **Sync only changed subdirectories** does not apply.

---

## [[icon:delete_sweep.primary]] Delete modes

A Delete profile, a Quick Run or a workflow step deletes in one of four modes:

| Mode                               | What it removes                                                                                 | Filters                 |
| :--------------------------------- | :---------------------------------------------------------------------------------------------- | :---------------------- |
| **Delete files** (default)         | The files that match the filters. The folders stay.                                             | Apply                   |
| **Delete files and empty folders** | The files that match the filters, then every folder left empty. The chosen folder itself stays. | Apply to the files only |
| **Remove empty folders**           | The folders that hold no files. No file is touched, and the chosen folder itself stays.         | Ignored                 |
| **Purge**                          | The folder itself with everything in it, also the files the filters exclude.                    | Ignored                 |

With **Delete files and empty folders**, a folder that a filter rule excludes is removed too if it is empty. A dry run lists only the folders that are empty already, because no file is deleted.

> [!WARNING]
> **Purge** cannot be limited by filters. Run it once with **Dry Run** first.

---

## [[icon:window.primary]] Windows: snapshots and Sync before sign-in

### Read from a Windows snapshot (VSS)

On Windows, a Sync or Copy profile that uses the local Rclone engine can read its local sources from a Volume Shadow Copy: **Read from a Windows snapshot (VSS)**, below the source and destination paths. Files that another program keeps open or locked are copied as they were at one moment. If the snapshot cannot be created, the job stops; it never falls back to the live files. Unsaved data in open applications is not in the snapshot.

<img width="680" alt="A Sync profile from C:\Users\Public\Documents to C:\Users\Public\Backups, with the Read from a Windows snapshot (VSS) switch below the paths" src="../assets/windows-vss.webp" />

The destination must be on a fixed local drive; network and cloud destinations are not available with VSS. VSS needs a small helper that only creates and removes its own snapshots, and it is set up once for each Windows account. When you turn the switch on before the helper is set up, a note under it says what to do:

- **Desktop app:** select **Enable VSS helper** in the note and confirm the administrator prompt.
- **Server:** the web UI cannot set up the helper. An administrator runs the server executable once with `--install-vss-helper` and the SID of the account that runs the server; see the [VSS helper guide](https://github.com/Zarestia-Dev/rclone-manager/blob/master/backend/core/resources/vss/README.md).

Once the helper is set up, the switch shows **VSS helper enabled**. Both need a copy of the app under Program Files that only administrators can change, such as the one the MSI installs. With a copy anywhere else, for example an extracted ZIP or the server's per-user setup, the note says _Run VSS setup from a trusted copy under Program Files with administrator-controlled permissions_ instead.

### Sync before Windows sign-in

A saved one-way Sync profile on a Windows x64 computer can run at boot, before anyone signs in, through a scheduled task: open the profile and choose **Set up boot Sync**. The task uses a separate encrypted Rclone config with only the remotes this profile needs, because it runs while the app's vault is locked. Enter the path of that config (or choose the file with the folder button) and its password, then select **Approve and prepare task**; the app writes the task file, and an administrator imports it in Task Scheduler.

<img width="680" alt="Sync before Windows sign-in with fields for the dedicated rclone configuration path and password, a warning to check the remotes, and Approve and prepare task" src="../assets/windows-boot-sync.webp" />

After that, the profile lists the task file, the Windows account SID, the program and its arguments, each with a copy button, so the administrator can compare them with the imported task. Under the title it shows whether the approval is current and how the last run ended; **Refresh status** reads them again, and a problem, such as a changed task, shows as a warning above the list.

On the server, **Set up boot Sync** appears only when the web UI is opened over `https://`, and the server must also require a username and password (`--tls-cert`, `--tls-key`, `--user` and `--pass`; see [Server configuration](../platform/configuration-server.md#security-httpstls)). Over plain `http://` the panel asks for HTTPS instead.

> [!IMPORTANT]
> Read the [boot Sync guide](https://github.com/Zarestia-Dev/rclone-manager/blob/master/backend/core/resources/windows-boot-sync.md) before you set it up. A remote name in the separate config can point to other storage than the same name in your main config, and Sync deletes files at the destination.

The boot task takes one source and named remotes only; it refuses VSS, run-time macros and options it cannot pass on exactly.

---

## [[icon:play_circle.primary]] Running and Monitoring a Job

- Select a profile under **Selected Profile** and click **Start** (for example **Start Sync**). Click **Stop** to cancel it.
- Progress shows in the transfer activity panel: **Active** transfers, **Recent** files, a **File Report** (Missing on destination, Differ, Missing on source, Match, Errors) and **Conflicts** for bisync.
- Up to three operations can be pinned as **Quick Actions** (by default Mount, Sync and Bisync). They appear at the top of the remote details page and in the system tray menu, so you can start them without opening the Operations tab. See [Remote Management](remote-management.md).
- Finished, failed and stopped jobs can raise notifications and alerts; see [Alerts & Notifications](alerts-and-notifications.md).

---

## [[icon:hub.primary]] Profiles, Quick Runs and Workflows

All three can run the same rclone operations. Pick by what you need:

| Use                                                              | Best fit                             |
| :--------------------------------------------------------------- | :----------------------------------- |
| A job that belongs to one remote, run on demand or on a schedule | **Remote profile** (this page)       |
| A one-click task that is not tied to a remote card               | **[Quick Runs](quick-runs.md)**      |
| Several steps chained together with conditions                   | **[Visual Workflows](workflows.md)** |

---

### Related Documentation

- [Scheduler & Automations](scheduler.md)
- [Remote Management](remote-management.md)
- [Filters & File Monitoring](filters-and-monitoring.md)
- [Dynamic Paths & Macros](dynamic-paths.md)
- [Quick Runs](quick-runs.md)
- [Visual Workflows](workflows.md)
