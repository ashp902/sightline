import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('studioBridge', {
  openFile: (filters?: Electron.FileFilter[]) => ipcRenderer.invoke('dialog:open-file', filters),
  saveFile: (options: Electron.SaveDialogOptions) => ipcRenderer.invoke('dialog:save-file', options),
  readFile: (filePath: string) => ipcRenderer.invoke('fs:read-file', filePath),
  writeText: (filePath: string, contents: string) => ipcRenderer.invoke('fs:write-text', filePath, contents),
  writeBytes: (filePath: string, contents: ArrayBuffer) => ipcRenderer.invoke('fs:write-bytes', filePath, contents),
  getVersion: () => ipcRenderer.invoke('app:get-version'),
});
