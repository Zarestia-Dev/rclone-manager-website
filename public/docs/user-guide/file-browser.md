# [[icon:folder_open.primary]] File Browser

The File Browser shows the files of your remotes and of the computer Rclone runs on. You can copy and move between any two of them, upload and download, and open files in the viewer.

Open it with **`Ctrl + B`**, or choose **File Browser** in the application menu. On a remote's page, the open-folder buttons open its mount point or profile paths in the File Browser.

<p align="center">
<img width="1280" alt="File Browser in list view with the Documents folder, the Type column and the menu of two selected items" src="../assets/file-browser-zip.webp" />
</p>

> [!NOTE]
> With the server, **Local** is the file system of the computer the server runs on, not the device your browser runs on. In Docker, that is the folders mounted into the container. Use the upload actions to send files from your own device.

## [[icon:view_sidebar.primary]] Sidebar

- **Starred**: the files and folders you starred in **Properties**.
- **Bookmarks**: folders you bookmarked with **Add to Bookmarks** in **Path options**, or by dropping a folder on this section.
- **Local**: your home folder, its usual folders and the drives of the computer Rclone runs on.
- **Cloud**: your remotes.

The menu at the top of the sidebar holds **Configure Sidebar Items** (hide drives and remotes, or drag them into another order), **File Browser Preferences** and **Keyboard Shortcuts**. Right-click a remote to open it in a new tab or window, generate directory listings, empty its trash (where the provider has one) or see **About**.

## [[icon:tab.primary]] Tabs and split view

**`Ctrl + T`** opens a tab, and **`Ctrl + /`** (or **Toggle Split View** in **View Options**) shows two folders side by side. Copy, cut and paste, or drag items, from one side to the other. In split view, drag the divider, or focus it and use the arrow keys, to change the width of the sides. **`Ctrl + I`** moves to the other side.

**Open in New Window** opens the current folder in its own File Browser window.

## [[icon:view_list.primary]] View Options

**Toggle Layout** switches between the grid and the list. **View Options** sets:

- **Icon Size**.
- **Sort**: by name, modification time, size or type, in either order. In the list view you can also select a column heading.
- **Visible Columns…** (list view): show, hide and reorder **Size**, **Modified** and **Type**.
- **Grid Captions…** (grid view): up to three lines under each name, such as the size or the modification time. Larger icons show more lines.
- **Show Hidden Files** (**`Ctrl + H`**): names that start with a dot.

<p align="center">
<img width="680" alt="Visible Columns dialog with Size, Modified and Type" src="../assets/file-browser-columns.webp" />
</p>

On some storage, the modification time and type of each file take one request per file, so a large folder opens slowly. The File Browser then offers **Hide Modified and Type**; it asks for these only when a column, a caption or the sort needs them.

## [[icon:keyboard.primary]] Keyboard

**Skip to files**, the first stop of **`Tab`**, moves to the files of the active side. The file list is one **`Tab`** stop: the arrow keys move through it, **`Shift`** extends the selection and **`Home`** and **`End`** go to the first and last item. See [Keyboard Shortcuts](keyboard-shortcuts.md#file-browser) for the rest.

## [[icon:menu.primary]] Menus

Right-click an item, the empty space of a folder, or open **Path options** (⋮ in the path bar).

| Menu              | Entries                                                                                                                                                       |
| :---------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **A file**        | Open, Copy Path, Download, Copy, Cut, Rename, Compress, Delete, Properties                                                                                    |
| **A folder**      | the same, and Open in New Tab, Open in New Window, Download as ZIP, Remove empty folders                                                                      |
| **Several items** | New Folder with Selection…, Rename Multiple…, Download as ZIP, Compress, Delete, Properties                                                                   |
| **Path options**  | Add to Bookmarks, New Folder…, Upload Files…, Upload Folder…, Download from URL…, Generate directory listings…, Reload, Copy Location, Select All, Properties |

## [[icon:download.primary]] Download and upload

- **Download** saves one file.
- **Download as ZIP** puts a folder, or several items of one remote, into one ZIP file with their subfolders and empty folders.

In the desktop app you choose where to save, and the download runs as a job you can follow and stop in the job list. In the browser, the server sends the file or the ZIP as a normal browser download. In the desktop app with the **Local** backend, files on this computer are already there, so they have no download entries: copy them, or use **Compress**.

- **Compress** creates an archive on the remote itself, next to the items.
- **Upload Files…** and **Upload Folder…** send files from your device into the current folder; you can also drop files from your file manager onto the window. In the browser, an interrupted upload can be resumed.
- **Download from URL…** lets Rclone fetch a file from the web straight into the current folder.

The upload settings for the browser (**Largest Upload Request (MiB)** and **Files Uploaded at Once**) are in **File Browser Preferences**.

## [[icon:content_copy.primary]] Copy, move and name conflicts

**`Ctrl + C`**, **`Ctrl + X`** and **`Ctrl + V`**, or dragging, copy and move items between folders and remotes. Copying into the same folder keeps both, with a new name. **`Ctrl + Z`** undoes the last copy or move.

When the destination already holds an item of the same name, the File Browser asks what to do with it:

<p align="center">
<img width="480" alt="todo.md already exists, with Cancel, Skip, Keep both and Replace" src="../assets/file-browser-conflict.webp" />
</p>

- **Skip** leaves the item where it is.
- **Keep both** copies it under a new name, such as `todo (2).md`.
- **Replace** overwrites the file there.
- **Merge** (folders) adds the incoming files to the folder. For files with the same name inside, choose **Keep the newer one**, **Keep the one there** or **Replace with the incoming one**.

With several conflicts, the dialog lists each one and offers **For all:**. Names are compared as the destination compares them: on Dropbox, OneDrive and the disks of Windows and macOS, `Report.pdf` and `report.pdf` are the same name.

> [!WARNING]
> Replaced files cannot be restored, and a replace or a merge cannot be undone.

With **Ask for the Options on Each Transfer** on in **File Browser Preferences**, uploads and every copy or move that leaves its remote first show the Rclone options for that transfer, such as checksums or chunk sizes.

## [[icon:edit.primary]] Rename, folders and properties

- **Rename** (**`F2`**) renames one item. **Rename Multiple…** renames a selection with a template (original name, counter, date, extension) or with find and replace; the preview marks names already in use, and a renamed sequence never overwrites a file.
- **New Folder with Selection…** creates a folder and moves the selected items into it.
- **Remove empty folders** deletes the empty folders inside the folder. Files are not touched.
- **Properties** (**`Alt + Enter`**) shows the location, modification time, size and metadata, the storage use of the remote, and its checksums. Hashes are calculated only when you select a hash type under **Calculate more:**. The star button adds the item to **Starred**.
- **Generate directory listings…** writes an `index.html` (or JSON) listing into a folder and every folder below it, so it can be served as a static website.

> [!IMPORTANT]
> The File Browser asks before you delete, rename or move the `rclone.conf` file Rclone is using, or a folder that holds it: without it, Rclone loses its remotes the next time it starts.

## [[icon:description.primary]] File viewer

Opening a file shows it in the viewer: images, videos, audio, PDFs, text and the contents of archives. Text files open in an editor with **Find**, **Go to line**, syntax highlighting and an encoding menu; select the pencil to edit and save.

<p align="center">
<img width="1280" alt="A 13 MB log file in the viewer with the position slider" src="../assets/text-viewer-large.webp" />
</p>

A text file over 8 MiB opens with its first 1 MiB and loads more as you scroll. The slider and **`Ctrl + Home`** / **`Ctrl + End`** jump through the file. **Find** and **Go to line** cover only the part that is loaded, and the line numbers are hidden away from the start of the file, where they could not be right. You can edit a file of any size; a saved file keeps its encoding, byte order mark and line breaks.

## Related documentation

- [Keyboard Shortcuts](keyboard-shortcuts.md)
- [Remote Management](remote-management.md)
- [Settings](settings.md)
- [Configuration - Server](../platform/configuration-server.md)
