// ================== PUNTAJES GENERALES (se carga DESPUÉS de juego.js) ==================

const PUNTOS_ACIERTO = 100;
const PUNTOS_ERROR = 20;
const SEGUNDOS_BONO = 900;
const PUNTOS_POR_SEGUNDO = 1;

const TOTAL_ACTIVIDADES = 3;
const CLAVE_PUNTAJES = 'ecojuego-puntajes-v2';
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
// ----- Avatares (solo emojis simples, de un solo símbolo) -----
const AVATARES = [
  '🐼', '🦊', '🐸', '🐢', '🦋',
  '🐝', '🐬', '🦉', '🐙', '🦄',
  '🐧', '🐨', '🐯', '🦁', '🐰',
  '🌻', '🌳', '🍀', '🐞', '🌍'
];
const CLAVE_AVATAR = 'ecojuego-avatar';

// Si el avatar no está en la lista (o no existe), usamos una plantita
function avatarSeguro(a) {
  return AVATARES.indexOf(a) >= 0 ? a : '🌱';
}

let avatarJugador = '🌱';
try {
  avatarJugador = avatarSeguro(localStorage.getItem(CLAVE_AVATAR));
} catch (e) {}

// Pone el avatar en la barra de arriba
function mostrarAvatar() {
  const caja = document.querySelector('.bj-avatar');
  if (caja) caja.textContent = avatarJugador;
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

function ordenar(lista) {
  return lista.sort(function (a, b) {
    return b.puntos - a.puntos || a.segundos - b.segundos;
  });
}

// Si la base de datos no responde en unos segundos, seguimos sin ella
function conTiempo(promesa, ms) {
  return Promise.race([
    promesa,
    new Promise(function (_, rechazar) {
      setTimeout(function () { rechazar(new Error('tiempo agotado')); }, ms);
    })
  ]);
}

try {
  nombreJugador = localStorage.getItem(CLAVE_JUGADOR) || '';
} catch (e) {
  nombreJugador = '';
}

// ----- Respaldo: tabla guardada solo en este equipo -----
function leerLocal() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE_PUNTAJES)) || [];
  } catch (e) {
    return [];
  }
}

function guardarLocal(entrada) {
  const lista = leerLocal();
  lista.push(entrada);
  const top = ordenar(lista).slice(0, 10);
  try { localStorage.setItem(CLAVE_PUNTAJES, JSON.stringify(top)); } catch (e) {}
  return top;
}

// ----- Tabla compartida (Firebase) -----
function hayBase() {
  return window.baseDatos && window.baseDatos.conectada;
}

async function leerTop() {
  if (hayBase()) {
    try {
      const lista = await conTiempo(window.baseDatos.top(), 7000);
      return { lista: ordenar(lista).slice(0, 10), enLinea: true };
    } catch (e) {
      console.warn('No se pudo leer la tabla en línea:', e);
    }
  }
  return { lista: leerLocal(), enLinea: false };
}

function notaOrigen(enLinea) {
  return enLinea
    ? '<p class="nota-origen">🌐 Tabla compartida con todos los equipos</p>'
    : '<p class="nota-origen">⚠️ No se pudo conectar con la tabla compartida. Revisa tu internet y toca Reintentar.</p>';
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
  if (e.key === 'Escape' &&
      !document.getElementById('campo-nombre') &&
      !document.getElementById('boton-comenzar-juego') &&
      !document.querySelector('.cuenta-numero')) {
    cerrarModal();
  }
});

// ----- Barra superior: jugador, tiempo y progreso (siempre visible arriba) -----
document.body.insertAdjacentHTML('afterbegin',
  '<div class="barra-jugador">' +
    '<div class="bj-chip bj-jugador">' +
      '<span class="bj-avatar">🌱</span>' +
      '<strong id="nombre-jugador"></strong>' +
      '<button id="cambiar-jugador" class="bj-cambiar" title="Cambiar de jugador" aria-label="Cambiar de jugador">✏️</button>' +
    '</div>' +
    '<div class="bj-chip bj-tiempo">⏱️ <strong id="tiempo">0:00</strong></div>' +
    '<div class="bj-pasos" id="progreso" aria-label="Actividades completadas">' +
      '<span class="bj-paso" data-paso="canecas" title="Canecas">🗑️</span>' +
      '<span class="bj-paso" data-paso="quiz" title="Quiz">❓</span>' +
      '<span class="bj-paso" data-paso="vf" title="Verdadero o falso">✅</span>' +
    '</div>' +
    '<button id="ver-top" class="bj-top">🏆 <span>Top 10</span></button>' +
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
  const hechas = Object.keys(resultados).length;

  // Cada actividad terminada se ilumina en la barra
  document.querySelectorAll('.bj-paso').forEach(function (paso) {
    paso.classList.toggle('hecho', !!resultados[paso.dataset.paso]);
  });

  textoProgreso.title = 'Actividades: ' + hechas + ' de ' + TOTAL_ACTIVIDADES;
}

function iniciarPartida() {
  clearInterval(relojJuego);
  inicioJuego = Date.now();
  partidaActiva = true;
  mostrarTiempo();
  relojJuego = setInterval(mostrarTiempo, 250);
}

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

// ----- Pedir el nombre y el avatar -----
function pedirNombre(alTerminar) {
  let elegido = avatarJugador;

  const opciones = AVATARES.map(function (a) {
    return '<button type="button" class="avatar-op' + (a === elegido ? ' elegido' : '') +
           '" data-avatar="' + a + '" aria-label="Elegir avatar ' + a + '">' + a + '</button>';
  }).join('');

  abrirModal(
    '<h3>👋 ¡Hola, ecologista!</h3>' +
    '<p>Escribe tu nombre y elige tu avatar. Vas a completar 3 actividades y tu tiempo cuenta.</p>' +
    '<div class="avatar-vista"><span id="avatar-grande" class="avatar-grande">' + elegido + '</span></div>' +
    '<input id="campo-nombre" class="campo-nombre" maxlength="14" placeholder="Tu nombre" autocomplete="off">' +
    '<p class="avatar-titulo">Elige tu avatar:</p>' +
    '<div class="avatar-grilla" id="avatar-grilla">' + opciones + '</div>' +
    '<button id="boton-empezar" class="boton-juego">▶️ ¡Empezar a jugar!</button>'
  );

  const campo = document.getElementById('campo-nombre');
  const grande = document.getElementById('avatar-grande');
  campo.value = nombreJugador;
  campo.focus();

  // Al tocar un avatar: se marca y se agranda en la vista previa
  document.getElementById('avatar-grilla').addEventListener('click', function (e) {
    const boton = e.target.closest('.avatar-op');
    if (!boton) return;

    elegido = boton.dataset.avatar;
    document.querySelectorAll('.avatar-op').forEach(function (b) {
      b.classList.toggle('elegido', b === boton);
    });
    grande.textContent = elegido;
    reanimar(grande, 'salta');
    sonido('clic');
  });

  function confirmar() {
    const nombre = campo.value.trim();
    if (!nombre) {
      reanimar(campo, 'sacudida');
      campo.focus();
      return;
    }
    nombreJugador = nombre;
    avatarJugador = avatarSeguro(elegido);
    textoJugador.textContent = nombre;
    mostrarAvatar();
    try {
      localStorage.setItem(CLAVE_JUGADOR, nombre);
      localStorage.setItem(CLAVE_AVATAR, avatarJugador);
    } catch (e) {}
    mostrarInstrucciones(alTerminar);
  }

  document.getElementById('boton-empezar').addEventListener('click', confirmar);
  campo.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') confirmar();
  });
}

// ----- Instrucciones: la partida empieza cuando la persona toca "Comenzar" -----
function mostrarInstrucciones(alTerminar) {
  abrirModal(
    '<h3>📋 ¿Cómo se juega?</h3>' +
        '<p>¡Hola, ' + avatarJugador + ' <strong>' + limpiar(nombreJugador) + '</strong>! Para terminar el reto debes completar ' +
    TOTAL_ACTIVIDADES + ' actividades:</p>' +
    '<ul class="lista-instrucciones">' +
      '<li>🗑️ <strong>Canecas:</strong> arrastra cada residuo a su caneca. En el celular, toca el residuo y luego la caneca.</li>' +
      '<li>❓ <strong>Quiz:</strong> responde preguntas sobre reciclaje.</li>' +
      '<li>✅ <strong>Verdadero o falso:</strong> decide si cada afirmación es cierta.</li>' +
    '</ul>' +
    '<p>🏆 Cada acierto suma ' + PUNTOS_ACIERTO + ' puntos y cada error resta ' + PUNTOS_ERROR +
    '. Mientras más rápido termines, más puntos extra ganas.</p>' +
    '<p>⏱️ Tu tiempo empieza a contar cuando toques <strong>Comenzar</strong>.</p>' +
    '<button id="boton-comenzar-juego" class="boton-juego">▶️ ¡Comenzar!</button>'
  );

  document.getElementById('boton-comenzar-juego').addEventListener('click', function () {
    cuentaRegresiva(alTerminar);
  });
}

// ----- Pitido corto (usa tus funciones de efectos.js) -----
function pitido(frecuencia) {
  if (!sonidoActivo) return;

  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();
    tono(frecuencia, 0, 0.18, 'triangle', 0.25);
  } catch (e) {
    // si el navegador no permite audio, la cuenta sigue sin sonido
  }
}

// ----- Cuenta regresiva: 3, 2, 1, ¡YA! -----
function cuentaRegresiva(alTerminar) {
  const pasos = ['3', '2', '1', '¡YA!'];
  let paso = 0;

  function mostrarPaso() {
    const esUltimo = paso === pasos.length - 1;

    abrirModal('<p class="cuenta-numero' + (esUltimo ? ' ya' : '') + '">' + pasos[paso] + '</p>');
    pitido(esUltimo ? 880 : 440);

    if (esUltimo) {
      setTimeout(function () {
        cerrarModal();
        alTerminar();
      }, 700);
    } else {
      paso++;
      setTimeout(mostrarPaso, 1000);
    }
  }

  mostrarPaso();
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
            '<td><span class="avatar-tabla">' + avatarSeguro(p.avatar) + '</span>' + limpiar(p.nombre) + '</td>' +
      '<td>' + p.aciertos + (p.de ? '/' + p.de : '') + '</td>' +
      '<td>' + formatoTiempo(p.segundos) + '</td>' +
      '<td><strong>' + p.puntos + '</strong></td>' +
    '</tr>';
  }).join('');

  return '<div class="tabla-caja"><table class="tabla-puntajes">' +
    '<thead><tr><th>#</th><th>Jugador</th><th>✅</th><th>⏱️</th><th>Puntos</th></tr></thead>' +
    '<tbody>' + filas + '</tbody></table></div>';
}

async function verPuntajes() {
  abrirModal('<h3>🏆 Los 10 mejores</h3><p>Cargando… ⏳</p>');
  const r = await leerTop();

  // El botón de borrar solo existe para la tabla local (la compartida se limpia desde Firebase)
  const botonBorrar = r.enLinea ? '' :
    '<button id="borrar-tabla" class="boton-juego secundario">🗑️ Borrar tabla</button>';

  abrirModal(
    '<h3>🏆 Los 10 mejores</h3>' +
    tablaHTML(r.lista, null) +
    notaOrigen(r.enLinea) +
    '<div class="modal-botones">' +
      '<button id="cerrar-tabla" class="boton-juego">Cerrar</button>' + botonBorrar +
    '</div>'
  );

  document.getElementById('cerrar-tabla').addEventListener('click', cerrarModal);
  const borrar = document.getElementById('borrar-tabla');
  if (borrar) {
    borrar.addEventListener('click', function () {
      if (confirm('¿Seguro que quieres borrar los puntajes de este equipo?')) {
        try { localStorage.removeItem(CLAVE_PUNTAJES); } catch (e) {}
        verPuntajes();
      }
    });
  }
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
    nombre: nombreJugador || 'Anónimo',
    avatar: avatarJugador,
    aciertos: aciertos,
    errores: errores,
    de: de,
    segundos: segundos,
    puntos: calcularPuntos(aciertos, errores, segundos)
  };

  const detalle = ['canecas', 'quiz', 'vf'].map(function (clave) {
    const r = resultados[clave];
    return '<li>' + NOMBRES_ACTIVIDADES[clave] + ': <strong>' + r.aciertos +
           ' de ' + r.total + '</strong> (' + r.errores + ' errores)</li>';
  }).join('');

  // Esperamos un momento para que se vea el mensaje de la última actividad
  setTimeout(async function () {
    abrirModal(
      '<h3>🌍 ¡Completaste las 3 actividades!</h3>' +
      '<p>Guardando tu resultado… ⏳</p>'
    );

    // 1) Guardamos: primero en la base de datos; si falla, en este equipo
    let guardadoEnLinea = false;
    if (hayBase()) {
      try {
        entrada.id = await conTiempo(window.baseDatos.guardar(entrada), 7000);
        guardadoEnLinea = true;
      } catch (e) {
        console.warn('No se pudo guardar en línea:', e);
      }
    }
    if (!guardadoEnLinea) {
      entrada.id = 'local-' + Date.now();
      guardarLocal(entrada);
    }

    // 2) Leemos el Top 10
    const r = guardadoEnLinea ? await leerTop() : { lista: leerLocal(), enLinea: false };
    const posicion = r.lista.findIndex(function (p) { return p.id === entrada.id; });

    let aviso;
    if (posicion === 0) {
      aviso = '🥇 ¡Eres el número 1!';
    } else if (posicion >= 0) {
      aviso = '🎉 ¡Quedaste en el puesto ' + (posicion + 1) + '!';
    } else {
      aviso = 'No entraste al Top 10 esta vez. ¡Inténtalo de nuevo!';
    }

    abrirModal(
      '<h3>🌍 ¡Completaste las 3 actividades!</h3>' +
      '<p class="aviso-puesto">' + aviso + '</p>' +
      '<ul class="lista-resumen">' + detalle + '</ul>' +
      '<p class="resumen-final">✅ ' + aciertos + ' de ' + de + ' aciertos &nbsp; ⏱️ ' +
      formatoTiempo(segundos) + '</p>' +
      '<p class="puntos-final">' + entrada.puntos + ' puntos</p>' +
      tablaHTML(r.lista, entrada.id) +
      notaOrigen(r.enLinea && guardadoEnLinea) +
      '<div class="modal-botones">' +
        '<button id="jugar-otra" class="boton-juego">🔄 Nueva partida</button>' +
        '<button id="cerrar-final" class="boton-juego secundario">Cerrar</button>' +
      '</div>'
    );

    if (posicion >= 0) confeti(cajaModal);
    sonido('final');

    document.getElementById('jugar-otra').addEventListener('click', function () {
      cerrarModal();
      pedirNombre(nuevaPartida);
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
mostrarAvatar();
pedirNombre(iniciarPartida);

// ===== Etiquetas del pendón: cada una lleva a su lugar =====

// Resalta un elemento unos segundos (la animación vive en el CSS)
function senalar(elemento, ms) {
  reanimar(elemento, 'senalado');
  clearTimeout(elemento._tSenal);
  elemento._tSenal = setTimeout(function () {
    elemento.classList.remove('senalado');
  }, ms || 4200);
}

// 🎯 3 retos: baja al menú y señala los tres botones
document.getElementById('ir-retos').addEventListener('click', function () {
  sonido('clic');
  document.querySelector('.menu').scrollIntoView({ behavior: 'smooth', block: 'center' });

  document.querySelectorAll('.boton-menu').forEach(function (boton, i) {
    boton.style.setProperty('--retraso', (i * 0.3) + 's');
    senalar(boton);
  });
});

// ⏱️ Contra el reloj: va directo a Verdadero o Falso
document.getElementById('ir-reloj').addEventListener('click', function () {
  sonido('clic');
  document.querySelector('.boton-menu[data-seccion="vf"]').click();
  setTimeout(function () {
    document.getElementById('vf').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 80);
});

// 🏆 Top 10: señala el botón de la barra de arriba
document.getElementById('ir-top').addEventListener('click', function () {
  sonido('clic');
  senalar(document.querySelector('.bj-top'));
});