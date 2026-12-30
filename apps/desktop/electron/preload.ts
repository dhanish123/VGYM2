import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('vgymDesktop', {
  getVersion: (): Promise<string> => ipcRenderer.invoke('app:getVersion'),
  platform: process.platform,
});
