// Knjižnica požarnih / evakuacijskih simbolov (risani na canvas).
// Vsak simbol ima naziv in funkcijo za risanje s središčem v (x,y) ter dano velikostjo.

const SIMBOLI = [
  { tip: 'izhod', naziv: 'Izhod' },
  { tip: 'smer', naziv: 'Smer izhoda' },
  { tip: 'gasilnik', naziv: 'Gasilnik' },
  { tip: 'hidrant', naziv: 'Hidrant' },
  { tip: 'javljalnik', naziv: 'Javljalnik' },
  { tip: 'zbirno', naziv: 'Zbirno mesto' },
  { tip: 'polozaj', naziv: 'Moj položaj' },
];

function narisiSimbol(ctx, tip, x, y, v) {
  ctx.save();
  ctx.translate(x, y);
  const r = v;
  if (tip === 'izhod' || tip === 'zbirno') {
    ctx.fillStyle = '#2ecc40';
    ctx.fillRect(-r, -r, r * 2, r * 2);
    ctx.fillStyle = '#fff';
    // tekoča figura (poenostavljeno)
    ctx.beginPath(); ctx.arc(-r * 0.2, -r * 0.5, r * 0.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(-r * 0.35, -r * 0.25, r * 0.3, r * 0.8);
    if (tip === 'izhod') {
      // puščica desno
      ctx.beginPath();
      ctx.moveTo(r * 0.1, 0); ctx.lineTo(r * 0.7, 0);
      ctx.lineWidth = r * 0.18; ctx.strokeStyle = '#fff'; ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(r * 0.7, -r * 0.2); ctx.lineTo(r * 0.85, 0); ctx.lineTo(r * 0.7, r * 0.2);
      ctx.closePath(); ctx.fill();
    }
  } else if (tip === 'smer') {
    ctx.strokeStyle = '#2ecc40'; ctx.fillStyle = '#2ecc40';
    ctx.lineWidth = r * 0.22;
    ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r * 0.4, 0); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(r * 0.4, -r * 0.45); ctx.lineTo(r, 0); ctx.lineTo(r * 0.4, r * 0.45);
    ctx.closePath(); ctx.fill();
  } else if (tip === 'gasilnik') {
    ctx.fillStyle = '#ff4136';
    ctx.fillRect(-r, -r, r * 2, r * 2);
    ctx.fillStyle = '#fff';
    ctx.fillRect(-r * 0.18, -r * 0.55, r * 0.36, r * 0.95); // telo
    ctx.fillRect(-r * 0.05, -r * 0.75, r * 0.1, r * 0.25);  // ročaj
  } else if (tip === 'hidrant') {
    ctx.fillStyle = '#ff4136';
    ctx.fillRect(-r, -r, r * 2, r * 2);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = r * 0.16;
    ctx.beginPath(); ctx.moveTo(0, -r * 0.5); ctx.lineTo(0, r * 0.5);
    ctx.moveTo(-r * 0.4, 0); ctx.lineTo(r * 0.4, 0); ctx.stroke();
  } else if (tip === 'javljalnik') {
    ctx.fillStyle = '#ff4136';
    ctx.fillRect(-r, -r, r * 2, r * 2);
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(0, 0, r * 0.4, 0, Math.PI * 2); ctx.fill();
  } else if (tip === 'polozaj') {
    ctx.fillStyle = '#1f6feb';
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = `bold ${r * 1.1}px sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('i', 0, r * 0.05);
  }
  if (tip === 'zbirno') {
    ctx.strokeStyle = '#fff'; ctx.lineWidth = r * 0.12;
    ctx.strokeRect(-r * 0.9, -r * 0.9, r * 1.8, r * 1.8);
  }
  ctx.restore();
}

// Zgradi paleto gumbov s predogledom.
function zgradiPaletoSimbolov() {
  const vsebnik = document.getElementById('paletaSimbolov');
  vsebnik.innerHTML = '';
  for (const s of SIMBOLI) {
    const gumb = document.createElement('div');
    gumb.className = 'simbol-gumb';
    gumb.dataset.tip = s.tip;

    const c = document.createElement('canvas');
    c.width = 68; c.height = 68;
    const cc = c.getContext('2d');
    narisiSimbol(cc, s.tip, 34, 30, 22);
    gumb.appendChild(c);

    const oznaka = document.createElement('span');
    oznaka.textContent = s.naziv;
    gumb.appendChild(oznaka);

    gumb.addEventListener('click', () => izberiSimbol(s.tip, gumb));
    vsebnik.appendChild(gumb);
  }
}

function izberiSimbol(tip, gumb) {
  orodje = 'simbol';
  aktivniSimbol = tip;
  document.querySelectorAll('.simbol-gumb').forEach((g) => g.classList.toggle('aktiven', g === gumb));
  document.querySelectorAll('#orodjarna button[data-orodje]').forEach((b) => b.classList.remove('aktivno'));
}
