# [[icon:keyboard.primary]] Keyboard Shortcuts

The shortcuts work in the desktop app and in the browser with the server. On macOS, use **`Cmd`** where this page says **`Ctrl`**.

Press **`Ctrl + ?`** anywhere in the app to open **Keyboard Shortcuts**, the list of the shortcuts that work where you are.

<p align="center">
  <img src="../assets/keyboard-shortcuts.png" alt="Keyboard Shortcuts dialog" />
</p>

---

## [[icon:apps.primary]] Application

| Shortcut               | Action                         | What it does                                                  |
| :--------------------- | :----------------------------- | :------------------------------------------------------------ |
| **`Ctrl + Q`**         | **Quit Application**           | Quits the app.                                                |
| **`Ctrl + ?`**         | **Show Keyboard Shortcuts**    | Opens the list of shortcuts.                                  |
| **`Ctrl + ,`**         | **Open Preferences**           | Opens [Preferences](settings.md).                             |
| **`Ctrl + .`**         | **Open Rclone Flags**          | Opens the [Rclone Flags](settings.md#rclone-flags) window.    |
| **`Ctrl + Alt + R`**   | **Open RC Console**            | Opens the console for running any rclone remote-control call. |
| **`Ctrl + Alt + M`**   | **Template Manager**           | Opens the manager for saved option templates.                 |
| **`Ctrl + Alt + V`**   | **Open Vault**                 | Opens the vault.                                              |
| **`Ctrl + Alt + A`**   | **Alerts**                     | Opens alert rules and notification channels.                  |
| **`Ctrl + Alt + C`**   | **rclone config file**         | Opens the [config file editor](config-file-editor.md).        |
| **`Ctrl + Alt + F`**   | **Toggle Flow Workspace**      | Opens or closes Flow (workflows and quick runs).              |
| **`Ctrl + Shift + M`** | **Force Check Mounts**         | Checks again which mounts are active.                         |
| **`Ctrl + Shift + S`** | **Force Check Served Remotes** | Checks again which serves are running.                        |
| **`Ctrl + N`**         | **Add New Remote**             | Opens the dialog for adding a remote.                         |
| **`Ctrl + I`**         | **Load Configuration**         | Opens the import dialog for a backup.                         |
| **`Ctrl + E`**         | **Export Configuration**       | Opens the export dialog.                                      |
| **`Ctrl + B`**         | **Toggle File Browser**        | Opens or closes the [File Browser](file-browser.md).          |
| **`Escape`**           | **Close Dialog**               | Closes the open dialog.                                       |

---

## [[icon:folder_open.primary]] File Browser

These shortcuts work in the [File Browser](file-browser.md) while no text field has focus.

### Navigation and tabs

| Shortcut                         | Action                 | What it does                                          |
| :------------------------------- | :--------------------- | :---------------------------------------------------- |
| **`Enter`**                      | **Open**               | Opens the selected folder, or the file in the viewer. |
| **`Ctrl + Enter`**               | **Open in New Tab**    | Opens the selected folder in a new tab.               |
| **`Shift + Enter`**              | **Open in New Window** | Opens the selected folder in a new window.            |
| **`Backspace`** / **`Alt + Up`** | **Go Up**              | Opens the parent folder.                              |
| **`Alt + Left`**                 | **Back**               | Goes back in the folder history.                      |
| **`Alt + Right`**                | **Forward**            | Goes forward in the folder history.                   |
| **`Ctrl + L`**                   | **Focus Path Bar**     | Lets you type a path.                                 |
| **`Ctrl + T`**                   | **New Tab**            | Opens a new tab.                                      |
| **`Ctrl + W`**                   | **Close Tab**          | Closes the current tab.                               |
| **`Ctrl + Tab`**                 | **Next Tab**           | Switches to the tab on the right.                     |
| **`Ctrl + Shift + Tab`**         | **Previous Tab**       | Switches to the tab on the left.                      |
| **`Ctrl + Shift + Left`**        | **Move Tab Left**      | Moves the current tab one place to the left.          |
| **`Ctrl + Shift + Right`**       | **Move Tab Right**     | Moves the current tab one place to the right.         |
| **`Ctrl + Shift + T`**           | **Duplicate Tab**      | Opens the current folder in a new tab.                |
| **`Ctrl + /`**                   | **Toggle Split View**  | Shows two folders side by side.                       |
| **`Ctrl + I`**                   | **Switch Pane**        | In split view, moves to the other side and its files. |

### Files

| Shortcut                                | Action                | What it does                                                                                    |
| :-------------------------------------- | :-------------------- | :---------------------------------------------------------------------------------------------- |
| **Arrow keys**                          | **Move**              | Moves through the files. **`Shift`** extends the selection, **`Ctrl`** moves without selecting. |
| **`Home`** / **`End`**                  | **First / Last**      | Moves to the first or the last item.                                                            |
| **`Ctrl + A`**                          | **Select All**        | Selects every item in the folder.                                                               |
| **`Ctrl + C`**                          | **Copy**              | Copies the selection.                                                                           |
| **`Ctrl + X`**                          | **Cut**               | Cuts the selection, to move it.                                                                 |
| **`Ctrl + V`**                          | **Paste**             | Copies or moves what you copied or cut into this folder.                                        |
| **`Ctrl + Z`**                          | **Undo**              | Undoes the last copy or move.                                                                   |
| **`Ctrl + Shift + Z`** / **`Ctrl + Y`** | **Redo**              | Does it again.                                                                                  |
| **`F2`**                                | **Rename**            | Renames the selected item.                                                                      |
| **`Delete`**                            | **Delete**            | Deletes the selection, after you confirm.                                                       |
| **`Ctrl + Shift + N`**                  | **New Folder**        | Creates a folder here.                                                                          |
| **`Ctrl + F`**                          | **Search**            | Filters the folder by name.                                                                     |
| **`Ctrl + H`**                          | **Show Hidden Files** | Shows or hides names that start with a dot.                                                     |
| **`Alt + Enter`**                       | **Properties**        | Opens the properties of the selection.                                                          |
| **`F5`** / **`Ctrl + R`**               | **Reload**            | Lists the folder again.                                                                         |
| **`Escape`**                            | **Cancel**            | Closes the search, or clears the selection, or else the clipboard.                              |

---

## [[icon:account_tree.primary]] Flow

| Shortcut                       | Action              | What it does                                |
| :----------------------------- | :------------------ | :------------------------------------------ |
| **`Ctrl + S`**                 | **Save Workflow**   | Saves the workflow.                         |
| **`Delete`** / **`Backspace`** | **Delete Selected** | Removes the selected nodes and connections. |
| **`Escape`**                   | **Close**           | Closes Flow.                                |

---

### Related documentation

- [File Browser](file-browser.md)
- [Visual Workflows](workflows.md)
- [Settings](settings.md)
