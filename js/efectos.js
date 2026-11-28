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

// ================== SONIDOS ==================
let audioCtx = null;
let sonidoActivo = true;

// Una nota: frecuencia, cuándo empieza, cuánto dura, tipo de onda y volumen
function tono(frecuencia, inicio, duracion, tipo, volumen) {
  const osc = audioCtx.createOscillator();
  const gan = audioCtx.createGain();
  const t = audioCtx.currentTime + inicio;

  osc.type = tipo || 'sine';
  osc.frequency.value = frecuencia;
  gan.gain.setValueAtTime(0.0001, t);
  gan.gain.exponentialRampToValueAtTime(volumen || 0.2, t + 0.02);
  gan.gain.exponentialRampToValueAtTime(0.0001, t + duracion);

  osc.connect(gan);
  gan.connect(audioCtx.destination);
  osc.start(t);
  osc.stop(t + duracion + 0.05);
}

// nombre: 'clic', 'acierto', 'error' o 'final'
function sonido(nombre) {
  if (!sonidoActivo) return;

  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();

    if (nombre === 'clic') {
      tono(660, 0, 0.08, 'sine', 0.15);
    } else if (nombre === 'acierto') {
      tono(523, 0, 0.15, 'triangle', 0.2);
      tono(659, 0.12, 0.15, 'triangle', 0.2);
      tono(784, 0.24, 0.3, 'triangle', 0.2);
    } else if (nombre === 'error') {
      tono(220, 0, 0.18, 'sawtooth', 0.12);
      tono(165, 0.16, 0.35, 'sawtooth', 0.12);
    } else if (nombre === 'final') {
      [523, 659, 784, 1047].forEach(function (f, i) {
        tono(f, i * 0.14, 0.4, 'triangle', 0.2);
      });
    }
  } catch (e) {
    // si el navegador no permite audio, el juego sigue sin sonido
  }
}

// Sonido de clic en botones y tarjetas de residuos
document.addEventListener('click', function (evento) {
  if (evento.target.closest('.boton-menu, .boton-juego, .residuo, .flecha')) {
    sonido('clic');
  }
});

// Botón para silenciar / activar el sonido
const botonSonido = document.createElement('button');
botonSonido.className = 'boton-sonido';
botonSonido.textContent = '🔊';
botonSonido.setAttribute('aria-label', 'Activar o silenciar sonido');
botonSonido.addEventListener('click', function () {
  sonidoActivo = !sonidoActivo;
  botonSonido.textContent = sonidoActivo ? '🔊' : '🔇';
});
document.body.appendChild(botonSonido);

// ===== Fondo con hojitas y gotas flotando =====
(function () {
  const fondo = document.createElement('div');
  fondo.className = 'fondo-animado';
  const iconos = ['🍃', '🌱', '♻️', '🌿', '💧', '🌍', '🍂'];

  for (let i = 0; i < 16; i++) {
    const h = document.createElement('span');
    h.textContent = iconos[i % iconos.length];
    h.style.left = (Math.random() * 100) + '%';
    h.style.fontSize = (1.2 + Math.random() * 1.6) + 'rem';
    h.style.animationDuration = (12 + Math.random() * 14) + 's';
    h.style.animationDelay = (-Math.random() * 20) + 's';
    fondo.appendChild(h);
  }
  document.body.prepend(fondo);
})();