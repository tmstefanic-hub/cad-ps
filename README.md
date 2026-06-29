# CAD-PS

Namizna aplikacija ([Electron](https://www.electronjs.org/)) za risanje **požarnih in evakuacijskih načrtov** zgradb. Vmesnik in koda sta v slovenščini.

Posebnost: skenirano **ročno skico tlorisa** lahko program s pomočjo umetne inteligence (Claude vision API) samodejno prepozna in preriše v uredljive vektorske zidove, vrata in napise prostorov.

## Zahteve

- [Node.js](https://nodejs.org/) (v24)
- Anthropic API ključ (za AI uvoz skice) — vneseš ga v **Nastavitve**; shrani se lokalno.

## Namestitev in zagon

```bash
npm install
npm start        # zaženi aplikacijo
npm run dev      # z odprtim DevTools
```

> Opomba: če zaganjaš `electron .` ročno, najprej počisti `ELECTRON_RUN_AS_NODE`
> (`set "ELECTRON_RUN_AS_NODE="`). Skripti `npm start` / `npm run dev` to že naredita.

## Zgradba

| Datoteka | Vloga |
|----------|-------|
| `main.js` | Glavni proces: okno, lokalno shranjevanje API ključa, klic Claude vision API |
| `preload.js` | Varen most (contextBridge) — izpostavi `window.cad.*` |
| `src/index.html` | Vmesnik: orodjarna, panel slojev, paleta simbolov, modalna okna |
| `src/state.js` | Globalno stanje (sloji, oblike, pogled) |
| `src/canvas.js` | Risanje na platno, pan/zoom, izbira in premikanje |
| `src/simboli.js` | Knjižnica požarnih simbolov in paleta |
| `src/sloji.js` | Panel slojev (prikaz/skrij, aktivni sloj) |
| `src/uvoz.js` | AI uvoz skice (slika → Claude → vektorji) |
| `src/nastavitve.js` | Vnos/shranjevanje API ključa |
| `src/app.js` | Zagon in povezovanje vmesnika |

## Funkcije (trenutna različica)

- **Sloji** (kot v Photoshopu): tloris, evakuacijske poti, simboli, legenda — prikaz/skrij, aktivni sloj.
- **Orodja**: Izberi/premakni (V), Zid (L), Pravokotnik (R), Pot s puščico (P).
- **Požarni simboli**: izhod, smer izhoda, gasilnik, hidrant, javljalnik, zbirno mesto, moj položaj.
- **Pan/zoom**: kolešček za zoom, srednji gumb ali Shift+vlek za pomik.
- **AI uvoz skice**: skenirana skica → samodejno prepoznani zidovi/vrata/prostori; skica ostane kot polprosojna podlaga.

## Kako deluje AI uvoz

Slika gre iz renderer procesa prek `preload` v **glavni proces**, ki pokliče Anthropic API
(`claude-opus-4-8`, vid + strukturiran izhod) in vrne JSON s koordinatami zidov/vrat/prostorov.
API ključ nikoli ni v spletnem (renderer) delu.
