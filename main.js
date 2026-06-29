// Glavni proces (main process) — okno, shranjevanje API ključa, klic Claude API.
const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

const jeRazvoj = process.argv.includes('--dev');

// --- Pot do datoteke z nastavitvami (lokalno na računalniku uporabnika) ---
function potNastavitev() {
  return path.join(app.getPath('userData'), 'nastavitve.json');
}

function preberiNastavitve() {
  try {
    return JSON.parse(fs.readFileSync(potNastavitev(), 'utf8'));
  } catch {
    return {};
  }
}

function shraniNastavitve(obj) {
  fs.writeFileSync(potNastavitev(), JSON.stringify(obj, null, 2), 'utf8');
}

function ustvariOkno() {
  const okno = new BrowserWindow({
    width: 1400,
    height: 880,
    minWidth: 900,
    minHeight: 600,
    backgroundColor: '#1e1e1e',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  okno.loadFile(path.join(__dirname, 'src', 'index.html'));
  if (jeRazvoj) okno.webContents.openDevTools();
}

// --- IPC: API ključ ---
ipcMain.handle('kljuc:preberi', () => {
  const n = preberiNastavitve();
  // Rendererju vrnemo samo, ali ključ obstaja — ne samega ključa.
  return { nastavljen: Boolean(n.anthropicKljuc) };
});

ipcMain.handle('kljuc:shrani', (_e, kljuc) => {
  const n = preberiNastavitve();
  n.anthropicKljuc = String(kljuc || '').trim();
  shraniNastavitve(n);
  return { nastavljen: Boolean(n.anthropicKljuc) };
});

// --- IPC: analiza skenirane skice prek Claude vision API ---
ipcMain.handle('skica:analiziraj', async (_e, { base64, mediaType }) => {
  const n = preberiNastavitve();
  const kljuc = n.anthropicKljuc;
  if (!kljuc) {
    return { napaka: 'Ni nastavljenega API ključa. Odpri Nastavitve in vnesi Anthropic API ključ.' };
  }

  // Strukturiran izhod: Claude mora vrniti točno to JSON shemo.
  // Opomba: strukturirane sheme ne podpirajo numeričnih omejitev (min/max),
  // zato jih ne navajamo — vrednosti preverimo na strani aplikacije.
  const shema = {
    type: 'object',
    additionalProperties: false,
    properties: {
      sirina_slike: { type: 'integer', description: 'Širina analizirane slike v slikovnih pikah' },
      visina_slike: { type: 'integer', description: 'Višina analizirane slike v slikovnih pikah' },
      zidovi: {
        type: 'array',
        description: 'Ravni odseki zidov kot daljice v slikovnih pikah (izhodišče zgoraj levo).',
        items: {
          type: 'object',
          additionalProperties: false,
          properties: {
            x1: { type: 'number' }, y1: { type: 'number' },
            x2: { type: 'number' }, y2: { type: 'number' },
          },
          required: ['x1', 'y1', 'x2', 'y2'],
        },
      },
      vrata: {
        type: 'array',
        description: 'Odprtine za vrata kot kratke daljice na liniji zidu.',
        items: {
          type: 'object',
          additionalProperties: false,
          properties: {
            x1: { type: 'number' }, y1: { type: 'number' },
            x2: { type: 'number' }, y2: { type: 'number' },
          },
          required: ['x1', 'y1', 'x2', 'y2'],
        },
      },
      prostori: {
        type: 'array',
        description: 'Prepoznani prostori z napisom (npr. KUHINJA, SANITARIJE) in približnim središčem.',
        items: {
          type: 'object',
          additionalProperties: false,
          properties: {
            naziv: { type: 'string' },
            x: { type: 'number' }, y: { type: 'number' },
          },
          required: ['naziv', 'x', 'y'],
        },
      },
    },
    required: ['sirina_slike', 'visina_slike', 'zidovi', 'vrata', 'prostori'],
  };

  const navodilo =
    'To je skenirana ročna skica tlorisa zgradbe na kariranem papirju. ' +
    'Prepoznaj nosilno strukturo: zunanje in notranje zidove kot RAVNE daljice, ' +
    'odprtine za vrata in napise prostorov. Mrežo kariranega papirja IGNORIRAJ. ' +
    'Vse koordinate vrni v slikovnih pikah te slike (izhodišče zgoraj levo, x desno, y navzdol). ' +
    'Daljše stene razdeli v ravne odseke; postavi krajišča natančno na vogale.';

  try {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': kljuc,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-opus-4-8',
        max_tokens: 16000,
        messages: [
          {
            role: 'user',
            content: [
              { type: 'image', source: { type: 'base64', media_type: mediaType, data: base64 } },
              { type: 'text', text: navodilo },
            ],
          },
        ],
        output_config: { format: { type: 'json_schema', schema: shema } },
      }),
    });

    if (!res.ok) {
      const besedilo = await res.text();
      return { napaka: `Napaka API (${res.status}): ${besedilo.slice(0, 500)}` };
    }

    const odgovor = await res.json();
    if (odgovor.stop_reason === 'refusal') {
      return { napaka: 'Model je zavrnil obdelavo te slike.' };
    }
    const blok = (odgovor.content || []).find((b) => b.type === 'text');
    if (!blok) return { napaka: 'Prazen odgovor modela.' };

    let podatki;
    try {
      podatki = JSON.parse(blok.text);
    } catch {
      return { napaka: 'Odgovor modela ni veljaven JSON.' };
    }
    return { podatki };
  } catch (e) {
    return { napaka: `Klic ni uspel: ${e.message}` };
  }
});

app.whenReady().then(() => {
  ustvariOkno();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) ustvariOkno();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
