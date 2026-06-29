// Globalno stanje aplikacije (deljeno med moduli — brez import/export, kot v lero projektu).

// Sloji (kot v Photoshopu). Vrstni red določa risanje (zgornji se nariše zadnji).
const SLOJI = [
  { id: 'tloris', naziv: 'Tloris (zidovi)', vidno: true, barva: '#444444' },
  { id: 'poti', naziv: 'Evakuacijske poti', vidno: true, barva: '#2ecc40' },
  { id: 'simboli', naziv: 'Simboli', vidno: true, barva: '#ff4136' },
  { id: 'legenda', naziv: 'Legenda / besedilo', vidno: true, barva: '#1f6feb' },
];

let aktivniSloj = 'tloris';
let orodje = 'izberi';        // izberi | zid | pravokotnik | pot | simbol
let aktivniSimbol = null;     // tip simbola, ko je orodje === 'simbol'

// Oblike na načrtu. Vsaka: { id, sloj, tip, ... }
//   tip 'crta'        -> x1,y1,x2,y2
//   tip 'pravokotnik' -> x1,y1,x2,y2
//   tip 'simbol'      -> simbol, x, y
//   tip 'besedilo'    -> x, y, besedilo
let oblike = [];

// Skenirana skica kot podlaga.
let ozadje = null; // { slika:Image, x, y, sirina, visina, vidno, prosojnost }

// Pogled (pan/zoom). ox/oy v CSS pikslih, scale = povečava.
const pogled = { ox: 60, oy: 60, scale: 1 };

let izbrana = null;   // trenutno izbrana oblika (orodje 'izberi')
let naslednjiId = 1;

function novId() { return naslednjiId++; }

function najdiSloj(id) { return SLOJI.find((s) => s.id === id); }
