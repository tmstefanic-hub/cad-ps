// Preload — varen most med glavnim in renderer procesom.
// Renderer nima dostopa do Node.js; sem izpostavljene so samo te funkcije.
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('cad', {
  verzija: '0.2.0',
  preberiKljuc: () => ipcRenderer.invoke('kljuc:preberi'),
  shraniKljuc: (kljuc) => ipcRenderer.invoke('kljuc:shrani', kljuc),
  analizirajSkico: (base64, mediaType) =>
    ipcRenderer.invoke('skica:analiziraj', { base64, mediaType }),
});
