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

// ================== BOTELLITA AYUDANTE (da pistas después de varios errores) ==================

// Cada cuántos errores aparece la pista (para probar rápido, pon 1)
const ERRORES_PARA_PISTA = 2;

// La pista de cada caneca: describe la categoría sin decir el color
const PISTAS_POR_CANECA = {
  blanca: 'Piensa: ¿puede tener una segunda vida? ♻️',
  negra:  'Piensa: ¿de verdad se puede reciclar? 🤔',
  roja:   'Ojo: ¿podría lastimar o contaminar? ⚠️',
  verde:  'Piensa: ¿de dónde viene? 🌿',
  linea:  'Piensa: ¿cabe en una caneca normal? 📏'
};

// El dibujo de la botella
const SVG_BOTELLITA = `
<svg viewBox="0 -20 100 180" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Botellita ayudante">
  <!-- Hojita sobre la tapa -->
  <path d="M50 4 C50 -6 58 -11 67 -9 C65 0 58 4 50 4 Z" fill="#6a9c78"/>
  <!-- Tapa -->
  <rect x="38" y="4" width="24" height="13" rx="3" fill="#3f9a4d"/>
  <!-- Cuerpo de la botella -->
  <path d="M40 17 L60 17 L60 30 C60 38 82 42 82 62 L82 138 C82 150 74 156 64 156 L36 156 C26 156 18 150 18 138 L18 62 C18 42 40 38 40 30 Z"
        fill="#cdeefa" stroke="#6bb8d8" stroke-width="3" stroke-linejoin="round"/>
  <!-- Brillo -->
  <path d="M27 66 L27 128" stroke="#ffffff" stroke-width="5" stroke-linecap="round" opacity="0.7"/>
  <!-- Ojos -->
  <g class="ojo">
    <ellipse cx="38" cy="88" rx="8" ry="9" fill="#ffffff" stroke="#2f3a33" stroke-width="1.5"/>
    <circle cx="39" cy="89" r="4.5" fill="#2f3a33"/>
    <circle cx="40.6" cy="87.2" r="1.5" fill="#ffffff"/>
  </g>
  <g class="ojo">
    <ellipse cx="62" cy="88" rx="8" ry="9" fill="#ffffff" stroke="#2f3a33" stroke-width="1.5"/>
    <circle cx="63" cy="89" r="4.5" fill="#2f3a33"/>
    <circle cx="64.6" cy="87.2" r="1.5" fill="#ffffff"/>
  </g>
  <!-- Pestañas -->
  <g stroke="#2f3a33" stroke-width="2" stroke-linecap="round">
    <path d="M31 82 L26 78"/><path d="M35 79.5 L32 74"/><path d="M40 78.5 L40 73"/>
    <path d="M69 82 L74 78"/><path d="M65 79.5 L68 74"/><path d="M60 78.5 L60 73"/>
  </g>
  <!-- Mejillas -->
  <ellipse cx="28" cy="102" rx="5" ry="3" fill="#ff9fb2" opacity="0.6"/>
  <ellipse cx="72" cy="102" rx="5" ry="3" fill="#ff9fb2" opacity="0.6"/>
  <!-- Sonrisa -->
  <path d="M43 104 Q50 113 57 104" stroke="#2f3a33" stroke-width="2.5" fill="none" stroke-linecap="round"/>
  <!-- Símbolo de reciclaje -->
  <text x="50" y="142" font-size="14" text-anchor="middle">♻️</text>
</svg>`;

// Armamos la botellita y la agregamos a la página (escondida)
const botellita = document.createElement('div');
botellita.className = 'botellita oculto';
botellita.innerHTML =
  '<div class="botellita-cuerpo">' + SVG_BOTELLITA + '</div>' +
  '<div class="botellita-globo">' +
    '<button class="botellita-cerrar" aria-label="Cerrar pista">✕</button>' +
    '<strong>💡 ¡Pista!</strong>' +
    '<p class="botellita-texto"></p>' +
  '</div>';
document.body.appendChild(botellita);

const botellitaTexto = botellita.querySelector('.botellita-texto');
let temporizadorBotellita;

// Mostrar la botellita con una pista
function botellitaPista(texto) {
  botellitaTexto.textContent = texto;
  botellita.classList.remove('oculto');
  reanimar(botellita, 'entra');
  sonido('clic');

  clearTimeout(temporizadorBotellita);
  temporizadorBotellita = setTimeout(ocultarBotellita, 10000);
}

// Esconder la botellita
function ocultarBotellita() {
  clearTimeout(temporizadorBotellita);
  botellita.classList.add('oculto');
}

botellita.querySelector('.botellita-cerrar').addEventListener('click', ocultarBotellita);

// Texto que sube y se desvanece (por ejemplo "+1 ⭐")
function puntoFlotante(origen, texto, malo) {
  const caja = origen.getBoundingClientRect();
  const p = document.createElement('span');
  p.className = 'punto-flotante' + (malo ? ' malo' : '');
  p.textContent = texto;
  p.style.left = (caja.left + caja.width / 2) + 'px';
  p.style.top = (caja.top + 20) + 'px';
  document.body.appendChild(p);
  setTimeout(function () { p.remove(); }, 1100);
}

// ================== AVANCE AUTOMÁTICO DESPUÉS DE RESPONDER ==================
const SEGUNDOS_AVANCE = 5;

// Crea la barrita que se vacía y la pone justo después del elemento que le indiques
function crearBarraAvance(referencia) {
  const caja = document.createElement('div');
  caja.className = 'avance oculto';
  caja.innerHTML = '<div class="avance-pista"><span></span></div><small></small>';
  referencia.after(caja);
  return caja;
}

function hayVentanaAbierta() {
  const ventana = document.querySelector('.modal-fondo');
  return !!ventana && !ventana.classList.contains('oculto');
}

// Cuenta regresiva y luego llama a alTerminar. Se pausa si la persona está en otra sección
// o hay una ventana abierta. Devuelve el reloj para poder cancelarlo con clearInterval.
function avanceAutomatico(seccion, caja, alTerminar) {
  const total = SEGUNDOS_AVANCE * 1000;
  const relleno = caja.querySelector('span');
  const texto = caja.querySelector('small');
  let restante = total;
  let ultimo = Date.now();

  relleno.style.width = '100%';
  texto.textContent = 'Siguiente en ' + SEGUNDOS_AVANCE + ' s…';
  caja.classList.remove('oculto');

  const reloj = setInterval(function () {
    const ahora = Date.now();
    const pausado = !seccion.classList.contains('visible') || hayVentanaAbierta();
    if (!pausado) restante -= (ahora - ultimo);
    ultimo = ahora;

    relleno.style.width = Math.max(0, restante / total * 100) + '%';
    texto.textContent = 'Siguiente en ' + Math.max(1, Math.ceil(restante / 1000)) + ' s…';

    if (restante <= 0) {
      clearInterval(reloj);
      caja.classList.add('oculto');
      alTerminar();
    }
  }, 100);

  return reloj;
}