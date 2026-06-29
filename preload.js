// Preload — varen most med glavnim procesom in renderer procesom.
// Tukaj izpostaviš samo to, kar renderer res potrebuje (preko contextBridge).
const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('cad', {
  verzija: '0.1.0',
  // Primer: kasneje sem dodaš funkcije, npr. shranjevanje/odpiranje datotek
  // preko ipcRenderer.invoke(...), da renderer ostane brez Node dostopa.
});
