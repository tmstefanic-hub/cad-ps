// Glavni proces (main process) — ustvari okno aplikacije in upravlja življenjski cikel.
const { app, BrowserWindow } = require('electron');
const path = require('path');

const jeRazvoj = process.argv.includes('--dev');

function ustvariOkno() {
  const okno = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    backgroundColor: '#1e1e1e',
    webPreferences: {
      // Varne nastavitve: renderer nima neposrednega dostopa do Node.js.
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  okno.loadFile(path.join(__dirname, 'src', 'index.html'));

  if (jeRazvoj) {
    okno.webContents.openDevTools();
  }
}

app.whenReady().then(() => {
  ustvariOkno();

  // macOS: ponovno odpri okno, ko se klikne ikona v Docku.
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) ustvariOkno();
  });
});

// Zapri aplikacijo, ko se zaprejo vsa okna (razen na macOS).
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
