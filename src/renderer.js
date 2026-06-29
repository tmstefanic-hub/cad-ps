// Renderer — risarska logika na <canvas>. Brez Node dostopa (glej preload.js).
const platno = document.getElementById('platno');
const ctx = platno.getContext('2d');
const statusKoordinate = document.getElementById('statusKoordinate');

// Stanje aplikacije
let orodje = 'izberi';
const oblike = [];          // shranjene oblike: {tip, x1, y1, x2, y2}
let risanje = null;         // oblika, ki se trenutno riše
const VELIKOST_MREZE = 20;  // px

// --- Velikost platna prilagodi oknu (z upoštevanjem device pixel ratio) ---
function prilagodiVelikost() {
  const dpr = window.devicePixelRatio || 1;
  const r = platno.getBoundingClientRect();
  platno.width = r.width * dpr;
  platno.height = r.height * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  izrisi();
}
window.addEventListener('resize', prilagodiVelikost);

// --- Pretvorba dogodka miške v koordinate platna ---
function koordinate(e) {
  const r = platno.getBoundingClientRect();
  return { x: e.clientX - r.left, y: e.clientY - r.top };
}

// --- Risanje mreže ---
function izrisiMrezo() {
  const w = platno.clientWidth;
  const h = platno.clientHeight;
  ctx.strokeStyle = '#2a2a2a';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 0; x <= w; x += VELIKOST_MREZE) { ctx.moveTo(x, 0); ctx.lineTo(x, h); }
  for (let y = 0; y <= h; y += VELIKOST_MREZE) { ctx.moveTo(0, y); ctx.lineTo(w, y); }
  ctx.stroke();
}

// --- Risanje ene oblike ---
function izrisiObliko(o) {
  ctx.strokeStyle = '#4ec9b0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  if (o.tip === 'crta') {
    ctx.moveTo(o.x1, o.y1);
    ctx.lineTo(o.x2, o.y2);
  } else if (o.tip === 'pravokotnik') {
    ctx.rect(o.x1, o.y1, o.x2 - o.x1, o.y2 - o.y1);
  } else if (o.tip === 'krog') {
    const r = Math.hypot(o.x2 - o.x1, o.y2 - o.y1);
    ctx.arc(o.x1, o.y1, r, 0, Math.PI * 2);
  }
  ctx.stroke();
}

// --- Celoten ponovni izris ---
function izrisi() {
  ctx.clearRect(0, 0, platno.clientWidth, platno.clientHeight);
  izrisiMrezo();
  for (const o of oblike) izrisiObliko(o);
  if (risanje) izrisiObliko(risanje);
}

// --- Dogodki miške ---
platno.addEventListener('mousedown', (e) => {
  if (orodje === 'izberi') return;
  const { x, y } = koordinate(e);
  risanje = { tip: orodje, x1: x, y1: y, x2: x, y2: y };
});

platno.addEventListener('mousemove', (e) => {
  const { x, y } = koordinate(e);
  statusKoordinate.textContent = `x: ${Math.round(x)}, y: ${Math.round(y)}`;
  if (risanje) {
    risanje.x2 = x;
    risanje.y2 = y;
    izrisi();
  }
});

window.addEventListener('mouseup', () => {
  if (risanje) {
    oblike.push(risanje);
    risanje = null;
    izrisi();
  }
});

// --- Izbira orodja ---
document.querySelectorAll('.orodja button[data-orodje]').forEach((btn) => {
  btn.addEventListener('click', () => {
    orodje = btn.dataset.orodje;
    document.querySelectorAll('.orodja button[data-orodje]')
      .forEach((b) => b.classList.toggle('aktivno', b === btn));
  });
});

// --- Tipkovne bližnjice ---
window.addEventListener('keydown', (e) => {
  const map = { v: 'izberi', l: 'crta', r: 'pravokotnik', c: 'krog' };
  const t = map[e.key.toLowerCase()];
  if (t) document.querySelector(`.orodja button[data-orodje="${t}"]`).click();
});

// --- Počisti vse ---
document.getElementById('pocistiBtn').addEventListener('click', () => {
  oblike.length = 0;
  izrisi();
});

// Zagon
prilagodiVelikost();
console.log('CAD-PS renderer pripravljen. Verzija:', window.cad?.verzija);
