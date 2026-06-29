# CAD-PS

Namizna CAD aplikacija, zgrajena z [Electron](https://www.electronjs.org/).

## Zahteve

- [Node.js](https://nodejs.org/) (nameščen: v24)

## Namestitev

```bash
npm install
```

## Zagon

```bash
npm start        # zaženi aplikacijo
npm run dev      # zaženi z odprtim DevTools
```

## Struktura

| Datoteka | Vloga |
|----------|-------|
| `main.js` | Glavni proces — ustvari okno, življenjski cikel aplikacije |
| `preload.js` | Varen most (contextBridge) med glavnim in renderer procesom |
| `src/index.html` | Vmesnik (orodjarna + platno) |
| `src/renderer.js` | Risarska logika na `<canvas>` |
| `src/styles.css` | Slogi |

## Orodja (trenutni skelet)

- **Izberi** (V), **Črta** (L), **Pravokotnik** (R), **Krog** (C)
- Risanje z vlečenjem miške, mreža v ozadju, prikaz koordinat.
