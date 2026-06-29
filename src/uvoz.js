// Uvoz skenirane skice -> Claude vision -> uredljivi vektorji na slojih.
function zacniUvoz() {
  document.getElementById('vnosDatoteke').click();
}

function obravnavajDatoteko(e) {
  const dat = e.target.files && e.target.files[0];
  e.target.value = ''; // dovoli ponovno izbiro iste datoteke
  if (!dat) return;

  const bralec = new FileReader();
  bralec.onload = () => {
    const dataUrl = bralec.result;
    const slika = new Image();
    slika.onload = () => posljiNaAnalizo(dataUrl, dat.type, slika);
    slika.src = dataUrl;
  };
  bralec.readAsDataURL(dat);
}

async function posljiNaAnalizo(dataUrl, mediaType, slika) {
  const base64 = String(dataUrl).split(',')[1];

  // Skica kot podlaga (1 svetovna enota = 1 slikovna pika).
  ozadje = {
    slika, x: 0, y: 0, sirina: slika.naturalWidth, visina: slika.naturalHeight,
    vidno: true, prosojnost: Number(document.getElementById('ozadjeProsojnost').value) / 100,
  };
  prilagodiPogledNaSliko(slika.naturalWidth, slika.naturalHeight);
  izrisi();

  pokaziNalaganje(true, 'Analiziram skico z AI…');
  const odgovor = await window.cad.analizirajSkico(base64, mediaType);
  pokaziNalaganje(false);

  if (odgovor.napaka) {
    alert('Uvoz ni uspel:\n' + odgovor.napaka);
    return;
  }
  vneseiRezultat(odgovor.podatki);
}

function vneseiRezultat(p) {
  if (!p) return;
  (p.zidovi || []).forEach((z) => {
    oblike.push({ id: novId(), sloj: 'tloris', tip: 'crta', x1: z.x1, y1: z.y1, x2: z.x2, y2: z.y2 });
  });
  (p.vrata || []).forEach((v) => {
    // Vrata kot ločen, tanjši odsek na sloju tlorisa (svetlejši — uporabnik jih po želji popravi).
    oblike.push({ id: novId(), sloj: 'tloris', tip: 'crta', x1: v.x1, y1: v.y1, x2: v.x2, y2: v.y2 });
  });
  (p.prostori || []).forEach((s) => {
    oblike.push({ id: novId(), sloj: 'legenda', tip: 'besedilo', x: s.x, y: s.y, besedilo: s.naziv });
  });
  izrisi();

  const st = (p.zidovi || []).length;
  alert(`Uvoz končan: prepoznanih ${st} zidov, ${(p.vrata || []).length} vrat, ${(p.prostori || []).length} prostorov.\n` +
        'Skico lahko zdaj urejaš in dodaš evakuacijske poti ter simbole.');
}

function prilagodiPogledNaSliko(w, h) {
  const r = platno.getBoundingClientRect();
  const rob = 40;
  const scale = Math.min((r.width - rob * 2) / w, (r.height - rob * 2) / h, 1);
  pogled.scale = scale > 0 ? scale : 1;
  pogled.ox = (r.width - w * pogled.scale) / 2;
  pogled.oy = (r.height - h * pogled.scale) / 2;
}

function pokaziNalaganje(prikazi, besedilo) {
  const el = document.getElementById('nalaganje');
  if (besedilo) document.getElementById('nalaganjeBesedilo').textContent = besedilo;
  el.classList.toggle('skrito', !prikazi);
}
