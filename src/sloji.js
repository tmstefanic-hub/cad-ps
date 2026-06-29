// Panel slojev — prikaz/skrivanje in izbira aktivnega sloja.
function zgradiPanelSlojev() {
  const seznam = document.getElementById('seznamSlojev');
  seznam.innerHTML = '';
  for (const s of SLOJI) {
    const li = document.createElement('li');
    li.classList.toggle('aktiven', s.id === aktivniSloj);

    const oko = document.createElement('input');
    oko.type = 'checkbox';
    oko.checked = s.vidno;
    oko.title = 'Prikaži / skrij sloj';
    oko.addEventListener('click', (e) => {
      e.stopPropagation();
      s.vidno = oko.checked;
      izrisi();
    });

    const pika = document.createElement('span');
    pika.className = 'pika';
    pika.style.background = s.barva;

    const naziv = document.createElement('span');
    naziv.textContent = s.naziv;

    li.appendChild(oko);
    li.appendChild(pika);
    li.appendChild(naziv);
    li.addEventListener('click', () => {
      aktivniSloj = s.id;
      zgradiPanelSlojev();
    });
    seznam.appendChild(li);
  }
}
