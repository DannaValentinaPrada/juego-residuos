// ================== EFECTOS (se carga ANTES de juego.js) ==================

// Reiniciar una animación CSS sobre un elemento
function reanimar(elemento, clase) {
  elemento.classList.remove(clase);
  void elemento.offsetWidth;
  elemento.classList.add(clase);
}

// Confeti ecológico
function confeti(origen, emojis) {
  const caja = origen.getBoundingClientRect();
  const lista = emojis || ['🍃', '♻️', '🌱', '⭐', '🌍'];

  for (let i = 0; i < 18; i++) {
    const p = document.createElement('span');
    const angulo = Math.random() * Math.PI * 2;
    const distancia = 80 + Math.random() * 130;

    p.className = 'confeti';
    p.textContent = lista[i % lista.length];
    p.style.left = (caja.left + caja.width / 2) + 'px';
    p.style.top = (caja.top + caja.height / 2) + 'px';
    p.style.setProperty('--dx', Math.cos(angulo) * distancia + 'px');
    p.style.setProperty('--dy', (Math.sin(angulo) * distancia - 70) + 'px');
    p.style.setProperty('--giro', (Math.random() * 720 - 360) + 'deg');

    document.body.appendChild(p);
    setTimeout(function () { p.remove(); }, 1300);
  }
}

// Mascota que reacciona
const mascotaEl = document.createElement('div');
mascotaEl.className = 'mascota';
mascotaEl.innerHTML = '<div class="globo oculto"></div><div class="cara">🌍</div>';
document.body.appendChild(mascotaEl);

const globoMascota = mascotaEl.querySelector('.globo');
const caraMascota = mascotaEl.querySelector('.cara');
let temporizadorMascota;

function mascota(estado, texto) {
  const caras = { feliz: '🥳', triste: '😟', normal: '🌍' };
  caraMascota.textContent = caras[estado] || caras.normal;
  mascotaEl.className = 'mascota ' + estado;
  reanimar(mascotaEl, 'reaccion');

  globoMascota.textContent = texto;
  globoMascota.classList.toggle('oculto', !texto);

  clearTimeout(temporizadorMascota);
  temporizadorMascota = setTimeout(function () {
    mascotaEl.className = 'mascota normal';
    caraMascota.textContent = caras.normal;
    globoMascota.classList.add('oculto');
  }, 2800);
}

// Imagen de un residuo: usa la foto si existe; si falla, usa el emoji
function imagenResiduo(r) {
  const emoji = '<span class="emoji">' + r.emoji + '</span>';
  if (!r.img) return emoji;
  return '<img class="foto" src="' + r.img + '" alt="' + r.nombre + '" ' +
         'onerror="this.outerHTML=\'<span class=emoji>' + r.emoji + '</span>\'">';
}