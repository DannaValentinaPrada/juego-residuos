// ================== PUNTAJES GENERALES (se carga DESPUÉS de juego.js) ==================

// ----- Cómo se calculan los puntos (puedes cambiar estos números) -----
const PUNTOS_ACIERTO = 100;
const PUNTOS_ERROR = 20;
const SEGUNDOS_BONO = 900;
const PUNTOS_POR_SEGUNDO = 1;

const TOTAL_ACTIVIDADES = 3;
const CLAVE_PUNTAJES = 'ecojuego-puntajes-v2'; // v2: tabla nueva, no se mezcla con la anterior
const CLAVE_JUGADOR = 'ecojuego-jugador';
const NOMBRES_ACTIVIDADES = {
  canecas: '🗑️ Canecas',
  quiz: '❓ Quiz',
  vf: '✅ Verdadero o falso'
};

let nombreJugador = '';
let inicioJuego = 0;
let relojJuego = null;
let partidaActiva = false;
let resultados = {};

// ----- Guardar y leer en el navegador -----
function leerPuntajes() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE_PUNTAJES)) || [];
  } catch (e) {
    return [];
  }
}

function guardarLista(lista) {
  try {
    localStorage.setItem(CLAVE_PUNTAJES, JSON.stringify(lista));
  } catch (e) { /* si no deja guardar, el juego sigue igual */ }
}

try {
  nombreJugador = localStorage.getItem(CLAVE_JUGADOR) || '';
} catch (e) {
  nombreJugador = '';
}

// ----- Utilidades -----
function formatoTiempo(segundos) {
  const m = Math.floor(segundos / 60);
  const s = segundos % 60;
  return m + ':' + (s < 10 ? '0' : '') + s;
}

function limpiar(texto) {
  return String(texto)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function calcularPuntos(aciertos, errores, segundos) {
  const bono = Math.max(0, SEGUNDOS_BONO - segundos) * PUNTOS_POR_SEGUNDO;
  return Math.max(0, aciertos * PUNTOS_ACIERTO - errores * PUNTOS_ERROR + bono);
}

// ----- Ventana emergente (modal) -----
const fondoModal = document.createElement('div');
fondoModal.className = 'modal-fondo oculto';
fondoModal.innerHTML = '<div class="modal-caja" role="dialog" aria-modal="true"></div>';
document.body.appendChild(fondoModal);
const cajaModal = fondoModal.firstChild;

function abrirModal(html) {
  cajaModal.innerHTML = html;
  fondoModal.classList.remove('oculto');
}

function cerrarModal() {
  fondoModal.classList.add('oculto');
}

document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape' && !document.getElementById('campo-nombre')) cerrarModal();
});

// ----- Barra fija: jugador, tiempo y progreso (visible en las 3 secciones) -----
document.querySelector('.menu').insertAdjacentHTML('afterend',
  '<div class="barra-jugador">' +
    '<span>👤 <strong id="nombre-jugador"></strong> ' +
    '<button id="cambiar-jugador" class="enlace-boton">cambiar</button></span>' +
    '<span>⏱️ <strong id="tiempo">0:00</strong></span>' +
    '<span id="progreso">Actividades: 0 de ' + TOTAL_ACTIVIDADES + '</span>' +
    '<button id="ver-top" class="enlace-boton">🏆 Top 10</button>' +
  '</div>'
);

const textoTiempo = document.getElementById('tiempo');
const textoJugador = document.getElementById('nombre-jugador');
const textoProgreso = document.getElementById('progreso');

function mostrarTiempo() {
  const seg = Math.floor((Date.now() - inicioJuego) / 1000);
  textoTiempo.textContent = formatoTiempo(seg);
}

function actualizarProgreso() {
  textoProgreso.textContent =
    'Actividades: ' + Object.keys(resultados).length + ' de ' + TOTAL_ACTIVIDADES;
}

function iniciarPartida() {
  clearInterval(relojJuego);
  inicioJuego = Date.now();
  partidaActiva = true;
  mostrarTiempo();
  relojJuego = setInterval(mostrarTiempo, 250);
}

// Empieza una partida desde cero: reinicia las 3 actividades y el cronómetro
function nuevaPartida() {
  resultados = {};
  reiniciarJuego();
  reiniciarQuiz();
  reiniciarVF();
  document.querySelectorAll('.boton-menu').forEach(function (b) {
    b.classList.remove('hecha');
  });
  actualizarProgreso();
  iniciarPartida();
  document.querySelector('.boton-menu[data-seccion="canecas"]').click();
}

// ----- Pedir el nombre -----
function pedirNombre(alTerminar) {
  abrirModal(
    '<h3>👋 ¡Hola, ecologista!</h3>' +
    '<p>Escribe tu nombre. Vas a completar 3 actividades y tu tiempo cuenta.</p>' +
    '<input id="campo-nombre" class="campo-nombre" maxlength="14" placeholder="Tu nombre" autocomplete="off">' +
    '<button id="boton-empezar" class="boton-juego">▶️ ¡Empezar a jugar!</button>'
  );

  const campo = document.getElementById('campo-nombre');
  campo.value = nombreJugador;
  campo.focus();

  function confirmar() {
    const nombre = campo.value.trim();
    if (!nombre) {
      reanimar(campo, 'sacudida');
      campo.focus();
      return;
    }
    nombreJugador = nombre;
    textoJugador.textContent = nombre;
    try { localStorage.setItem(CLAVE_JUGADOR, nombre); } catch (e) {}
    cerrarModal();
    alTerminar();
  }

  document.getElementById('boton-empezar').addEventListener('click', confirmar);
  campo.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') confirmar();
  });
}

// ----- La tabla -----
function tablaHTML(lista, idResaltado) {
  if (lista.length === 0) {
    return '<p>Aún no hay puntajes. ¡Sé el primero!</p>';
  }

  const medallas = ['🥇', '🥈', '🥉'];
  const filas = lista.map(function (p, i) {
    return '<tr class="' + (p.id === idResaltado ? 'mio' : '') + '">' +
      '<td>' + (medallas[i] || (i + 1)) + '</td>' +
      '<td>' + limpiar(p.nombre) + '</td>' +
      '<td>' + p.aciertos + (p.de ? '/' + p.de : '') + '</td>' +
      '<td>' + formatoTiempo(p.segundos) + '</td>' +
      '<td><strong>' + p.puntos + '</strong></td>' +
    '</tr>';
  }).join('');

  return '<div class="tabla-caja"><table class="tabla-puntajes">' +
    '<thead><tr><th>#</th><th>Jugador</th><th>✅</th><th>⏱️</th><th>Puntos</th></tr></thead>' +
    '<tbody>' + filas + '</tbody></table></div>';
}

function verPuntajes() {
  abrirModal(
    '<h3>🏆 Los 10 mejores</h3>' +
    tablaHTML(leerPuntajes(), null) +
    '<div class="modal-botones">' +
      '<button id="cerrar-tabla" class="boton-juego">Cerrar</button>' +
      '<button id="borrar-tabla" class="boton-juego secundario">🗑️ Borrar tabla</button>' +
    '</div>'
  );

  document.getElementById('cerrar-tabla').addEventListener('click', cerrarModal);
  document.getElementById('borrar-tabla').addEventListener('click', function () {
    if (confirm('¿Seguro que quieres borrar todos los puntajes?')) {
      guardarLista([]);
      verPuntajes();
    }
  });
}

// ----- Cada actividad avisa aquí cuando termina -----
function actividadTerminada(nombre, aciertos, errores, total) {
  if (!partidaActiva) return;

  resultados[nombre] = { aciertos: aciertos, errores: errores, total: total };

  const boton = document.querySelector('.boton-menu[data-seccion="' + nombre + '"]');
  if (boton) boton.classList.add('hecha');
  actualizarProgreso();

  const hechas = Object.keys(resultados).length;
  if (hechas >= TOTAL_ACTIVIDADES) {
    terminarPartida();
  } else {
    const faltan = TOTAL_ACTIVIDADES - hechas;
    mascota('feliz', '¡Actividad lista! ' + (faltan === 1 ? 'Te falta 1' : 'Te faltan ' + faltan));
  }
}

// ----- Al terminar las 3 actividades -----
function terminarPartida() {
  partidaActiva = false;
  clearInterval(relojJuego);
  mostrarTiempo();

  const segundos = Math.floor((Date.now() - inicioJuego) / 1000);
  let aciertos = 0, errores = 0, de = 0;

  Object.keys(resultados).forEach(function (clave) {
    aciertos += resultados[clave].aciertos;
    errores += resultados[clave].errores;
    de += resultados[clave].total;
  });

  const entrada = {
    id: Date.now(),
    nombre: nombreJugador || 'Anónimo',
    aciertos: aciertos,
    errores: errores,
    de: de,
    segundos: segundos,
    puntos: calcularPuntos(aciertos, errores, segundos)
  };

  const lista = leerPuntajes();
  lista.push(entrada);
  lista.sort(function (a, b) {
    return b.puntos - a.puntos || a.segundos - b.segundos;
  });
  const top = lista.slice(0, 10);
  guardarLista(top);

  const posicion = top.findIndex(function (p) { return p.id === entrada.id; });
  let aviso;
  if (posicion === 0) {
    aviso = '🥇 ¡Eres el número 1!';
  } else if (posicion >= 0) {
    aviso = '🎉 ¡Quedaste en el puesto ' + (posicion + 1) + '!';
  } else {
    aviso = 'No entraste al Top 10 esta vez. ¡Inténtalo de nuevo!';
  }

  const detalle = ['canecas', 'quiz', 'vf'].map(function (clave) {
    const r = resultados[clave];
    return '<li>' + NOMBRES_ACTIVIDADES[clave] + ': <strong>' + r.aciertos +
           ' de ' + r.total + '</strong> (' + r.errores + ' errores)</li>';
  }).join('');

  // Esperamos un momento para que se vea el mensaje de la última actividad
  setTimeout(function () {
    abrirModal(
      '<h3>🌍 ¡Completaste las 3 actividades!</h3>' +
      '<p class="aviso-puesto">' + aviso + '</p>' +
      '<ul class="lista-resumen">' + detalle + '</ul>' +
      '<p class="resumen-final">✅ ' + aciertos + ' de ' + de + ' aciertos &nbsp; ⏱️ ' +
      formatoTiempo(segundos) + '</p>' +
      '<p class="puntos-final">' + entrada.puntos + ' puntos</p>' +
      tablaHTML(top, entrada.id) +
      '<div class="modal-botones">' +
        '<button id="jugar-otra" class="boton-juego">🔄 Nueva partida</button>' +
        '<button id="cerrar-final" class="boton-juego secundario">Cerrar</button>' +
      '</div>'
    );

    if (posicion >= 0) confeti(cajaModal);

    document.getElementById('jugar-otra').addEventListener('click', function () {
      cerrarModal();
      pedirNombre(nuevaPartida); // permite que entre otro estudiante
    });
    document.getElementById('cerrar-final').addEventListener('click', cerrarModal);
  }, 1200);
}

// ----- Botones de la barra -----
document.getElementById('ver-top').addEventListener('click', verPuntajes);

document.getElementById('cambiar-jugador').addEventListener('click', function () {
  partidaActiva = false;
  clearInterval(relojJuego);
  pedirNombre(nuevaPartida);
});

// ----- Al abrir la página: pedimos el nombre y arrancamos -----
textoJugador.textContent = nombreJugador;
pedirNombre(iniciarPartida);