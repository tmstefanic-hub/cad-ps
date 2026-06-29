// Platno — risanje, pan/zoom, interakcija z mišjo.
const platno = document.getElementById('platno');
const ctx = platno.getContext('2d');
const statusKoordinate = document.getElementById('statusKoordinate');

const VELIKOST_MREZE = 25; // svetovne enote

let dpr = window.devicePixelRatio || 1;
let risanje = null;       // oblika med risanjem
let panAktiven = false;
let panZacetek = null;    // {mx,my,ox,oy}
let premikZacetek = null; // {wx,wy} za premikanje izbrane oblike

function prilagodiVelikost() {
  dpr = window.devicePixelRatio || 1;
  const r = platno.getBoundingClientRect();
  platno.width = Math.round(r.width * dpr);
  platno.height = Math.round(r.height * dpr);
  izrisi();
}
window.addEventListener('resize', prilagodiVelikost);

// --- Pretvorbe koordinat ---
function zaslonVSvet(e) {
  const r = platno.getBoundingClientRect();
  const sx = e.clientX - r.left;
  const sy = e.clientY - r.top;
  return { x: (sx - pogled.ox) / pogled.scale, y: (sy - pogled.oy) / pogled.scale };
}

// --- Glavni izris ---
function izrisi() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, platno.width, platno.height);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.translate(pogled.ox, pogled.oy);
  ctx.scale(pogled.scale, pogled.scale);

  izrisiPodlago();
  izrisiMrezo();
  for (const s of SLOJI) {
    if (!s.vidno) continue;
    for (const o of oblike) if (o.sloj === s.id) izrisiObliko(o, s.barva);
  }
  if (risanje) izrisiObliko(risanje, najdiSloj(aktivniSloj).barva);
  if (izbrana) izrisiOznako(izbrana);
}

function izrisiPodlago() {
  if (!ozadje || !ozadje.vidno || !ozadje.slika) return;
  ctx.globalAlpha = ozadje.prosojnost;
  ctx.drawImage(ozadje.slika, ozadje.x, ozadje.y, ozadje.sirina, ozadje.visina);
  ctx.globalAlpha = 1;
}

function izrisiMrezo() {
  const r = platno.getBoundingClientRect();
  const x0 = -pogled.ox / pogled.scale;
  const y0 = -pogled.oy / pogled.scale;
  const x1 = x0 + r.width / pogled.scale;
  const y1 = y0 + r.height / pogled.scale;
  ctx.strokeStyle = 'rgba(0,0,0,0.06)';
  ctx.lineWidth = 1 / pogled.scale;
  ctx.beginPath();
  for (let x = Math.floor(x0 / VELIKOST_MREZE) * VELIKOST_MREZE; x < x1; x += VELIKOST_MREZE) {
    ctx.moveTo(x, y0); ctx.lineTo(x, y1);
  }
  for (let y = Math.floor(y0 / VELIKOST_MREZE) * VELIKOST_MREZE; y < y1; y += VELIKOST_MREZE) {
    ctx.moveTo(x0, y); ctx.lineTo(x1, y);
  }
  ctx.stroke();
}

function izrisiObliko(o, barva) {
  ctx.strokeStyle = barva;
  ctx.fillStyle = barva;
  ctx.lineWidth = (o.sloj === 'tloris' ? 3 : 2) / pogled.scale;

  if (o.tip === 'crta') {
    ctx.beginPath();
    ctx.moveTo(o.x1, o.y1); ctx.lineTo(o.x2, o.y2);
    ctx.stroke();
  } else if (o.tip === 'pravokotnik') {
    ctx.strokeRect(o.x1, o.y1, o.x2 - o.x1, o.y2 - o.y1);
  } else if (o.tip === 'pot') {
    ctx.setLineDash([10 / pogled.scale, 6 / pogled.scale]);
    ctx.beginPath();
    ctx.moveTo(o.x1, o.y1); ctx.lineTo(o.x2, o.y2);
    ctx.stroke();
    ctx.setLineDash([]);
    narisiPuscico(o.x1, o.y1, o.x2, o.y2, barva);
  } else if (o.tip === 'simbol') {
    narisiSimbol(ctx, o.simbol, o.x, o.y, 24 / pogled.scale);
  } else if (o.tip === 'besedilo') {
    ctx.font = `${14 / pogled.scale}px sans-serif`;
    ctx.fillText(o.besedilo, o.x, o.y);
  }
}

function narisiPuscico(x1, y1, x2, y2, barva) {
  const kot = Math.atan2(y2 - y1, x2 - x1);
  const d = 12 / pogled.scale;
  ctx.fillStyle = barva;
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - d * Math.cos(kot - 0.4), y2 - d * Math.sin(kot - 0.4));
  ctx.lineTo(x2 - d * Math.cos(kot + 0.4), y2 - d * Math.sin(kot + 0.4));
  ctx.closePath();
  ctx.fill();
}

function izrisiOznako(o) {
  const m = sredisce(o);
  ctx.strokeStyle = '#0e639c';
  ctx.lineWidth = 1.5 / pogled.scale;
  ctx.setLineDash([4 / pogled.scale, 4 / pogled.scale]);
  const r = 16 / pogled.scale;
  ctx.strokeRect(m.x - r, m.y - r, r * 2, r * 2);
  ctx.setLineDash([]);
}

function sredisce(o) {
  if (o.tip === 'simbol' || o.tip === 'besedilo') return { x: o.x, y: o.y };
  return { x: (o.x1 + o.x2) / 2, y: (o.y1 + o.y2) / 2 };
}

// --- Zadetek (hit-test) za izbiro ---
function najdiPodKurzorjem(w) {
  const prag = 8 / pogled.scale;
  for (let i = oblike.length - 1; i >= 0; i--) {
    const o = oblike[i];
    if (!najdiSloj(o.sloj).vidno) continue;
    if (o.tip === 'simbol' || o.tip === 'besedilo') {
      if (Math.hypot(w.x - o.x, w.y - o.y) < 18 / pogled.scale) return o;
    } else if (o.tip === 'pravokotnik') {
      if (w.x > Math.min(o.x1, o.x2) - prag && w.x < Math.max(o.x1, o.x2) + prag &&
          w.y > Math.min(o.y1, o.y2) - prag && w.y < Math.max(o.y1, o.y2) + prag) return o;
    } else { // crta / pot
      if (razdaljaDoDaljice(w, o) < prag) return o;
    }
  }
  return null;
}

function razdaljaDoDaljice(p, o) {
  const dx = o.x2 - o.x1, dy = o.y2 - o.y1;
  const dolz2 = dx * dx + dy * dy || 1;
  let t = ((p.x - o.x1) * dx + (p.y - o.y1) * dy) / dolz2;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(p.x - (o.x1 + t * dx), p.y - (o.y1 + t * dy));
}

// --- Dogodki miške ---
platno.addEventListener('mousedown', (e) => {
  // Srednji gumb ali Shift+levi -> pomik pogleda.
  if (e.button === 1 || (e.button === 0 && e.shiftKey)) {
    panAktiven = true;
    panZacetek = { mx: e.clientX, my: e.clientY, ox: pogled.ox, oy: pogled.oy };
    e.preventDefault();
    return;
  }
  if (e.button !== 0) return;
  const w = zaslonVSvet(e);

  if (orodje === 'izberi') {
    izbrana = najdiPodKurzorjem(w);
    if (izbrana) premikZacetek = { wx: w.x, wy: w.y };
    izrisi();
    return;
  }
  if (orodje === 'simbol' && aktivniSimbol) {
    oblike.push({ id: novId(), sloj: 'simboli', tip: 'simbol', simbol: aktivniSimbol, x: w.x, y: w.y });
    izrisi();
    return;
  }
  // Risarska orodja (zid/pravokotnik/pot)
  const tip = orodje === 'zid' ? 'crta' : orodje === 'pot' ? 'pot' : 'pravokotnik';
  const sloj = orodje === 'pot' ? 'poti' : 'tloris';
  risanje = { id: novId(), sloj, tip, x1: w.x, y1: w.y, x2: w.x, y2: w.y };
});

platno.addEventListener('mousemove', (e) => {
  const w = zaslonVSvet(e);
  statusKoordinate.textContent = `x: ${Math.round(w.x)}, y: ${Math.round(w.y)}`;

  if (panAktiven) {
    pogled.ox = panZacetek.ox + (e.clientX - panZacetek.mx);
    pogled.oy = panZacetek.oy + (e.clientY - panZacetek.my);
    izrisi();
    return;
  }
  if (premikZacetek && izbrana) {
    const dx = w.x - premikZacetek.wx, dy = w.y - premikZacetek.wy;
    premakniObliko(izbrana, dx, dy);
    premikZacetek = { wx: w.x, wy: w.y };
    izrisi();
    return;
  }
  if (risanje) { risanje.x2 = w.x; risanje.y2 = w.y; izrisi(); }
});

window.addEventListener('mouseup', () => {
  if (panAktiven) { panAktiven = false; return; }
  if (premikZacetek) { premikZacetek = null; return; }
  if (risanje) {
    // Ne dodaj ničelnih oblik (klik brez vlečenja).
    if (Math.hypot(risanje.x2 - risanje.x1, risanje.y2 - risanje.y1) > 3) oblike.push(risanje);
    risanje = null;
    izrisi();
  }
});

function premakniObliko(o, dx, dy) {
  if (o.tip === 'simbol' || o.tip === 'besedilo') { o.x += dx; o.y += dy; }
  else { o.x1 += dx; o.y1 += dy; o.x2 += dx; o.y2 += dy; }
}

// Zoom s kolescem (proti kurzorju).
platno.addEventListener('wheel', (e) => {
  e.preventDefault();
  const r = platno.getBoundingClientRect();
  const mx = e.clientX - r.left, my = e.clientY - r.top;
  const faktor = e.deltaY < 0 ? 1.1 : 1 / 1.1;
  const nova = Math.max(0.1, Math.min(8, pogled.scale * faktor));
  // ohrani točko pod kurzorjem
  pogled.ox = mx - (mx - pogled.ox) * (nova / pogled.scale);
  pogled.oy = my - (my - pogled.oy) * (nova / pogled.scale);
  pogled.scale = nova;
  izrisi();
}, { passive: false });

// Brisanje izbrane oblike.
window.addEventListener('keydown', (e) => {
  if ((e.key === 'Delete' || e.key === 'Backspace') && izbrana) {
    oblike = oblike.filter((o) => o !== izbrana);
    izbrana = null;
    izrisi();
  }
});
