// Zagon in povezovanje vmesnika.
function izberiOrodje(t, gumb) {
  orodje = t;
  aktivniSimbol = null;
  izbrana = null;
  document.querySelectorAll('#orodjarna button[data-orodje]')
    .forEach((b) => b.classList.toggle('aktivno', b === gumb));
  document.querySelectorAll('.simbol-gumb').forEach((g) => g.classList.remove('aktiven'));
  izrisi();
}

function poveziVmesnik() {
  // Orodja
  document.querySelectorAll('#orodjarna button[data-orodje]').forEach((b) => {
    b.addEventListener('click', () => izberiOrodje(b.dataset.orodje, b));
  });

  // Glavni gumbi
  document.getElementById('uvoziBtn').addEventListener('click', zacniUvoz);
  document.getElementById('vnosDatoteke').addEventListener('change', obravnavajDatoteko);
  document.getElementById('nastavitveBtn').addEventListener('click', odpriNastavitve);
  document.getElementById('shraniKljucBtn').addEventListener('click', shraniKljuc);
  document.querySelectorAll('[data-zapri-modal]').forEach((b) =>
    b.addEventListener('click', zapriNastavitve));

  document.getElementById('pocistiBtn').addEventListener('click', () => {
    if (!confirm('Počistim celoten načrt (oblike in podlago)?')) return;
    oblike = [];
    ozadje = null;
    izbrana = null;
    izrisi();
  });

  // Podlaga (skica)
  document.getElementById('ozadjeVidno').addEventListener('change', (e) => {
    if (ozadje) { ozadje.vidno = e.target.checked; izrisi(); }
  });
  document.getElementById('ozadjeProsojnost').addEventListener('input', (e) => {
    if (ozadje) { ozadje.prosojnost = Number(e.target.value) / 100; izrisi(); }
  });

  // Tipkovne bližnjice za orodja
  window.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT') return;
    const map = { v: 'izberi', l: 'zid', r: 'pravokotnik', p: 'pot' };
    const t = map[e.key.toLowerCase()];
    if (t) {
      const gumb = document.querySelector(`#orodjarna button[data-orodje="${t}"]`);
      if (gumb) izberiOrodje(t, gumb);
    }
  });
}

window.addEventListener('load', () => {
  zgradiPanelSlojev();
  zgradiPaletoSimbolov();
  poveziVmesnik();
  prilagodiVelikost();
  osveziStatusKljuca();
  console.log('CAD-PS pripravljen. Verzija:', window.cad && window.cad.verzija);
});
