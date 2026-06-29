// Nastavitve — vnos in shranjevanje Anthropic API ključa (prek glavnega procesa).
function odpriNastavitve() {
  document.getElementById('modalNastavitve').classList.remove('skrito');
  osveziStatusKljuca();
}

function zapriNastavitve() {
  document.getElementById('modalNastavitve').classList.add('skrito');
}

async function osveziStatusKljuca() {
  const stanje = await window.cad.preberiKljuc();
  const el = document.getElementById('statusKljuc');
  el.textContent = stanje.nastavljen
    ? '✓ Ključ je nastavljen.'
    : '⚠ Ključ še ni nastavljen — AI uvoz ne bo deloval.';
  el.style.color = stanje.nastavljen ? '#2ecc40' : '#e0a040';
}

async function shraniKljuc() {
  const vnos = document.getElementById('vnosKljuc');
  const kljuc = vnos.value.trim();
  if (!kljuc) { alert('Vnesi API ključ.'); return; }
  await window.cad.shraniKljuc(kljuc);
  vnos.value = '';
  osveziStatusKljuca();
}
