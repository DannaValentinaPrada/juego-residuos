// 1. Guardamos en variables los botones y las secciones
const botones = document.querySelectorAll('.boton-menu');
const secciones = document.querySelectorAll('.seccion');

// 2. Recorremos cada botón y le agregamos un "clic"
botones.forEach(function (boton) {
  boton.addEventListener('click', function () {

    // 3. Quitamos "activo" de todos los botones y "visible" de todas las secciones
    botones.forEach(function (b) { b.classList.remove('activo'); });
    secciones.forEach(function (s) { s.classList.remove('visible'); });

    // 4. Activamos el botón que tocaron y mostramos su sección
    boton.classList.add('activo');
    const idSeccion = boton.dataset.seccion;
    document.getElementById(idSeccion).classList.add('visible');
  });
});

// ================== JUEGO DE CANECAS ==================

// 1. La lista de residuos: nombre, emoji y a qué caneca pertenece
const residuos = [
  // ===== CANECA BLANCA (aprovechables) =====
  { nombre: 'Botella de vidrio',        emoji: '🍾', img: 'img/residuos/botella-vidrio.png',     tipo: 'blanca' },
  { nombre: 'Botella plástica',         emoji: '🧴', img: 'img/residuos/botella-plastica.png',   tipo: 'blanca' },
  { nombre: 'Caja de cartón',           emoji: '📦', img: 'img/residuos/caja-carton.png',        tipo: 'blanca' },
  { nombre: 'Caja de pizza limpia',            emoji: '🥡', img: 'img/residuos/caja-pizza.png',         tipo: 'blanca' },
  { nombre: 'Lata de atún',             emoji: '🥫', img: 'img/residuos/lata-atun.png',          tipo: 'blanca' },
  { nombre: 'Lata de gaseosa',          emoji: '🧃', img: 'img/residuos/lata-gaseosa.png',       tipo: 'blanca' },
  { nombre: 'Libros',                   emoji: '📚', img: 'img/residuos/libros.png',             tipo: 'blanca' },
  { nombre: 'Papel apilado',            emoji: '🗂️', img: 'img/residuos/papel-apilado.png',      tipo: 'blanca' },
  { nombre: 'Hoja de papel',            emoji: '📄', img: 'img/residuos/hoja-papel.png',         tipo: 'blanca' },
  { nombre: 'Periódico',                emoji: '📰', img: 'img/residuos/periodico.png',          tipo: 'blanca' },
  { nombre: 'Vaso de refresco',         emoji: '🥤', img: 'img/residuos/vaso-refresco.png',      tipo: 'blanca' },
  { nombre: 'Recipiente de spray',      emoji: '💨', img: 'img/residuos/recipiente-spray.png',   tipo: 'blanca' },
  { nombre: 'Envase de suavizante',     emoji: '🧼', img: 'img/residuos/envase-suavizante.png',  tipo: 'blanca' },

  // ===== CANECA NEGRA (no aprovechables) =====
  { nombre: 'Bolsa roja',               emoji: '🛍️', img: 'img/residuos/bolsa-roja.png',         tipo: 'negra' },
  { nombre: 'Botella de vidrio rota',   emoji: '💥', img: 'img/residuos/botella-vidrio-rota.png',        tipo: 'negra' },
  { nombre: 'Caja de cigarrillos',      emoji: '🚭', img: 'img/residuos/caja-cigarrillos.png',   tipo: 'negra' },
  { nombre: 'Cigarrillo',               emoji: '🚬', img: 'img/residuos/cigarrillo.png',         tipo: 'negra' },
  { nombre: 'Papel higiénico',          emoji: '🧻', img: 'img/residuos/papel-higienico.png',    tipo: 'negra' },
  { nombre: 'Recipiente de yogurt',     emoji: '🥛', img: 'img/residuos/recipiente-yogurt.png',  tipo: 'negra' },
  { nombre: 'Recipiente de icopor',     emoji: '🍱', img: 'img/residuos/recipiente-icopor.png',  tipo: 'negra' },
  { nombre: 'Copa rota',                emoji: '🍱', img: 'img/residuos/copa-rota.png',              tipo: 'negra' },

  // ===== CANECA ROJA (peligrosos) =====
  { nombre: 'Cinta micropore',          emoji: '🩹', img: 'img/residuos/cinta-micropore.png',    tipo: 'roja' },
  { nombre: 'Hojas de bisturí',         emoji: '🔪', img: 'img/residuos/bisturi.png',            tipo: 'roja' },
  { nombre: 'Jeringa',                  emoji: '💉', img: 'img/residuos/jeringa.png',            tipo: 'roja' },
  { nombre: 'Tapabocas',                emoji: '😷', img: 'img/residuos/tapabocas.png',          tipo: 'roja' },
  { nombre: 'Tubo de muestra de sangre', emoji: '🩸', img: 'img/residuos/tubo-sangre.png',       tipo: 'roja' },

  // ===== CANECA VERDE (orgánicos) =====
  { nombre: 'Huesos de pollo',          emoji: '🍗', img: 'img/residuos/huesos-pollo.png',       tipo: 'verde' },
  { nombre: 'Cáscaras de huevo',        emoji: '🥚', img: 'img/residuos/cascaras-huevo.png',     tipo: 'verde' },
  { nombre: 'Manzana',                  emoji: '🍎', img: 'img/residuos/manzana.png',            tipo: 'verde' },
  { nombre: 'Naranja',                  emoji: '🍊', img: 'img/residuos/naranja.png',            tipo: 'verde' },
  { nombre: 'Pescado',                  emoji: '🐟', img: 'img/residuos/pescado.png',            tipo: 'verde' },
  { nombre: 'Pizza',                    emoji: '🍕', img: 'img/residuos/pizza.png',              tipo: 'verde' },
  { nombre: 'Plátano',                  emoji: '🍌', img: 'img/residuos/platano.png',            tipo: 'verde' },
  { nombre: 'Zanahoria',                emoji: '🥕', img: 'img/residuos/zanahoria.png',          tipo: 'verde' },

  // ===== CANECA NARANJA / LÍNEA AMIGA (voluminosos) =====
  { nombre: 'Colchón',                  emoji: '🛏️', img: 'img/residuos/colchon.png',            tipo: 'linea' },
  { nombre: 'Escombros',                emoji: '🧱', img: 'img/residuos/escombros.png',         tipo: 'linea' },
  { nombre: 'Muebles',                  emoji: '🛋️', img: 'img/residuos/muebles.png',            tipo: 'linea' }
];

// 2. Guardamos los elementos de la página en variables
const zonaResiduos   = document.getElementById('zona-residuos');
const canecas        = document.querySelectorAll('.caneca');
const textoAciertos  = document.getElementById('aciertos');
const textoErrores   = document.getElementById('errores');
const mensaje        = document.getElementById('mensaje');
const botonReiniciar = document.getElementById('reiniciar');

// 3. Variables que cambian mientras se juega
let aciertos = 0;
let errores = 0;
let residuoSeleccionado = null;

// 4. Función para mezclar la lista y que el orden cambie cada vez
function mezclar(lista) {
  return lista.slice().sort(function () {
    return Math.random() - 0.5;
  });
}

// 5. Función que crea las tarjetas de residuos en pantalla
function crearResiduos() {
  zonaResiduos.innerHTML = '';

  // ===== Carrusel automático hacia la derecha =====
const VELOCIDAD_CARRUSEL = 0.8;   // sube el número para que vaya más rápido
const ESPACIO_ENTRE_TARJETAS = 12; // igual al "gap" del CSS
const sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let sobreZona = false;
let arrastrandoResiduo = false;
let posicionCarrusel = 0;

zonaResiduos.addEventListener('mouseenter', function () { sobreZona = true; });
zonaResiduos.addEventListener('mouseleave', function () { sobreZona = false; });
zonaResiduos.addEventListener('touchstart', function () { sobreZona = true; }, { passive: true });
zonaResiduos.addEventListener('touchend', function () { sobreZona = false; });
zonaResiduos.addEventListener('dragstart', function () { arrastrandoResiduo = true; });
zonaResiduos.addEventListener('dragend', function () { arrastrandoResiduo = false; });

function moverCarrusel() {
  const hayEspacioParaMover = zonaResiduos.scrollWidth > zonaResiduos.clientWidth + 5;
  const pausado = sobreZona || arrastrandoResiduo || residuoSeleccionado || Date.now() < pausaHasta;

  if (!sinMovimiento && !pausado && hayEspacioParaMover) {
    // Si algo movió el carrusel (por ejemplo, se quitó una tarjeta), nos sincronizamos
    if (Math.abs(posicionCarrusel - zonaResiduos.scrollLeft) > 2) {
      posicionCarrusel = zonaResiduos.scrollLeft;
    }

    posicionCarrusel -= VELOCIDAD_CARRUSEL;

    // Si llegamos al inicio, la última tarjeta pasa al principio
    if (posicionCarrusel <= 0) {
      const ultima = zonaResiduos.lastElementChild;
      const ancho = ultima.offsetWidth + ESPACIO_ENTRE_TARJETAS;
      zonaResiduos.insertBefore(ultima, zonaResiduos.firstElementChild);
      posicionCarrusel += ancho;
    }

    zonaResiduos.scrollLeft = posicionCarrusel;
  }

  requestAnimationFrame(moverCarrusel);
}

requestAnimationFrame(moverCarrusel);

// ===== Flechas del carrusel =====
let pausaHasta = 0;

// Envolvemos la zona de residuos para poner las flechas a los lados
const cajaCarrusel = document.createElement('div');
cajaCarrusel.className = 'carrusel-caja';
zonaResiduos.parentNode.insertBefore(cajaCarrusel, zonaResiduos);
cajaCarrusel.appendChild(zonaResiduos);

function crearFlecha(texto, clase, direccion, etiqueta) {
  const flecha = document.createElement('button');
  flecha.className = 'flecha ' + clase;
  flecha.textContent = texto;
  flecha.setAttribute('aria-label', etiqueta);

  // Mientras el mouse está sobre la flecha, el carrusel se queda quieto
  flecha.addEventListener('mouseenter', function () { sobreZona = true; });
  flecha.addEventListener('mouseleave', function () { sobreZona = false; });

  flecha.addEventListener('click', function () {
    pausaHasta = Date.now() + 3000; // pausa 3 segundos después del clic
    zonaResiduos.scrollBy({ left: direccion * 330, behavior: 'smooth' });
  });

  cajaCarrusel.appendChild(flecha);
}

crearFlecha('◀', 'izq', -1, 'Ver residuos anteriores');
crearFlecha('▶', 'der', 1, 'Ver más residuos');

  mezclar(residuos).forEach(function (residuo, indice) {
    const tarjeta = document.createElement('div');
    tarjeta.className = 'residuo';
    tarjeta.classList.add('c' + (residuos.indexOf(residuo) % 8));
    tarjeta.id = 'residuo-' + indice;
    tarjeta.draggable = true;
    tarjeta.dataset.tipo = residuo.tipo;
    tarjeta.dataset.nombre = residuo.nombre;
    tarjeta.innerHTML =
  imagenResiduo(residuo) +
  '<span>' + residuo.nombre + '</span>';

    // Cuando empiezan a arrastrar
    tarjeta.addEventListener('dragstart', function (evento) {
      evento.dataTransfer.setData('text/plain', tarjeta.id);
      tarjeta.classList.add('arrastrando');
    });

    // Cuando terminan de arrastrar
    tarjeta.addEventListener('dragend', function () {
      tarjeta.classList.remove('arrastrando');
    });

    // Cuando la tocan (modo celular)
    tarjeta.addEventListener('click', function () {
      seleccionar(tarjeta);
    });

    zonaResiduos.appendChild(tarjeta);
  });
}

// 6. Seleccionar un residuo con un toque
function seleccionar(tarjeta) {
  if (tarjeta.classList.contains('colocado')) return;

  if (residuoSeleccionado) {
    residuoSeleccionado.classList.remove('seleccionado');
  }
  residuoSeleccionado = tarjeta;
  tarjeta.classList.add('seleccionado');
  mensaje.textContent = 'Ahora toca la caneca donde va: ' + tarjeta.dataset.nombre;
}

// 7. Pequeña animación en la caneca (acierto o error)
function animar(caneca, clase) {
  caneca.classList.add(clase);
  setTimeout(function () {
    caneca.classList.remove(clase);
  }, 600);
}

// Contador de residuos dentro de cada caneca
canecas.forEach(function (caneca) {
  const etiqueta = document.createElement('span');
  etiqueta.className = 'contador-caneca';
  etiqueta.textContent = '0 residuos';
  caneca.querySelector('.contenido').before(etiqueta);
});

function actualizarContadores() {
  canecas.forEach(function (caneca) {
    const cantidad = caneca.querySelectorAll('.contenido .residuo').length;
    const etiqueta = caneca.querySelector('.contador-caneca');
    etiqueta.textContent = cantidad + (cantidad === 1 ? ' residuo' : ' residuos');
    if (cantidad > 0) reanimar(etiqueta, 'sube');
  });
}

// 8. La función principal: soltar un residuo en una caneca
function soltarEn(caneca, tarjeta) {
  if (!tarjeta) return;

  const nombreCaneca = caneca.querySelector('h3').textContent.toLowerCase();

  if (tarjeta.dataset.tipo === caneca.dataset.tipo) {
    // ACIERTO: lo movemos dentro de la caneca
    aciertos++;
    textoAciertos.textContent = aciertos;
    tarjeta.classList.remove('seleccionado');
    tarjeta.classList.add('colocado');
    tarjeta.draggable = false;
    tarjeta.title = tarjeta.dataset.nombre;
    caneca.querySelector('.contenido').appendChild(tarjeta);
    actualizarContadores();
    mensaje.textContent = '¡Correcto! ' + tarjeta.dataset.nombre + ' va en la ' + nombreCaneca + ' 🎉';
    animar(caneca, 'correcta');
    confeti(caneca); sonido('acierto');
    mascota('feliz', '¡Muy bien!');
  } else {
    // ERROR: el residuo se queda donde estaba
    errores++;
    textoErrores.textContent = errores;
    mensaje.textContent = 'Ups, ' + tarjeta.dataset.nombre + ' no va en la ' + nombreCaneca + '. ¡Inténtalo de nuevo!';
    animar(caneca, 'incorrecta');
    mascota('triste', '¡Casi! Inténtalo otra vez'); sonido('error');
    
    // Cada 2 errores, la botellita da una pista corta
    if (errores % ERRORES_PARA_PISTA === 0) {
      setTimeout(function () {
        botellitaPista(PISTAS_POR_CANECA[tarjeta.dataset.tipo]);
      }, 700);
    }
   
  }

  residuoSeleccionado = null;
  revisarFinal();
}

// 9. Revisar si ya no quedan residuos por separar
function revisarFinal() {
  if (zonaResiduos.children.length === 0) {
    mensaje.textContent = '🌍 ¡Excelente! Separaste todos los residuos con ' + errores + ' error(es).';
    setTimeout(function () { sonido('final'); }, 600);
    actividadTerminada('canecas', aciertos, errores, aciertos);
  }
}

// 10. Eventos de cada caneca (arrastrar y tocar)
canecas.forEach(function (caneca) {

  // Mientras pasan un objeto por encima
  caneca.addEventListener('dragover', function (evento) {
    evento.preventDefault();
    caneca.classList.add('sobre');
  });

  // Cuando el objeto sale de la caneca
  caneca.addEventListener('dragleave', function () {
    caneca.classList.remove('sobre');
  });

  // Cuando sueltan el objeto
  caneca.addEventListener('drop', function (evento) {
    evento.preventDefault();
    caneca.classList.remove('sobre');
    const id = evento.dataTransfer.getData('text/plain');
    soltarEn(caneca, document.getElementById(id));
  });

  // Cuando tocan la caneca (modo celular)
  caneca.addEventListener('click', function () {
    if (residuoSeleccionado) {
      soltarEn(caneca, residuoSeleccionado);
    } else {
      mensaje.textContent = 'Primero toca un objeto 👆';
    }
  });
});

// 11. Reiniciar el juego
function reiniciarJuego() {
  aciertos = 0;
  errores = 0;
  residuoSeleccionado = null;
  textoAciertos.textContent = 0;
  textoErrores.textContent = 0;
  mensaje.textContent = '¡Empieza a jugar!';
  ocultarBotellita();

  document.querySelectorAll('.contenido').forEach(function (contenido) {
    contenido.innerHTML = '';
  });

  actualizarContadores();

  crearResiduos();
}

botonReiniciar.addEventListener('click', reiniciarJuego);

// 12. Al abrir la página, creamos los residuos por primera vez
crearResiduos();

// ================== QUIZ ==================

// 1. Las preguntas: texto, opciones, número de la correcta y explicación
const preguntas = [
  {
    pregunta: '¿En qué caneca se deposita una botella de plástico limpia?',
    opciones: ['Caneca negra', 'Caneca blanca', 'Caneca verde'],
    correcta: 1,
    explicacion: 'El plástico limpio es aprovechable y va en la caneca blanca.'
  },
  {
    pregunta: '¿Cuál de estos residuos es orgánico?',
    opciones: ['Cáscara de naranja', 'Lata de atún', 'Frasco de vidrio'],
    correcta: 0,
    explicacion: 'Los restos de frutas y verduras son orgánicos y van en la caneca verde.'
  },
  {
    pregunta: '¿Qué significa reciclar?',
    opciones: [
      'Quemar la basura para que desaparezca',
      'Enterrar los residuos',
      'Transformar residuos en nuevos productos'
    ],
    correcta: 2,
    explicacion: 'Reciclar es darle una nueva vida a los materiales para fabricar otros productos.'
  },
  {
    pregunta: '¿En qué pueden convertirse los residuos orgánicos?',
    opciones: ['En abono (compost)', 'En plástico', 'En vidrio'],
    correcta: 0,
    explicacion: 'Al descomponerse, los residuos orgánicos se convierten en abono para las plantas.'
  },
  {
    pregunta: '¿Cuál de estos residuos NO es aprovechable?',
    opciones: ['Caja de cartón', 'Papel higiénico usado', 'Periódico'],
    correcta: 1,
    explicacion: 'El papel higiénico usado va en la caneca negra porque no se puede reciclar.'
  },
  {
    pregunta: '¿Cuántas veces se puede reciclar el vidrio?',
    opciones: [
      'Solo una vez',
      'Máximo tres veces',
      'Muchas veces sin perder calidad'
    ],
    correcta: 2,
    explicacion: 'El vidrio se puede reciclar una y otra vez sin perder sus propiedades.'
  },
  {
    pregunta: '¿Qué debes hacer con un envase antes de echarlo a la caneca blanca?',
    opciones: ['Llenarlo de agua', 'Limpiarlo y escurrirlo', 'Mezclarlo con comida'],
    correcta: 1,
    explicacion: 'Los residuos sucios pueden dañar todo lo que se recicla junto con ellos.'
  },
  {
    pregunta: '¿Cuáles son las tres R de la ecología?',
    opciones: [
      'Reducir, reutilizar y reciclar',
      'Romper, reunir y regalar',
      'Rechazar, repartir y revender'
    ],
    correcta: 0,
    explicacion: 'Reducir lo que consumimos, reutilizar lo que podemos y reciclar el resto.'
  },
  {
    pregunta: '¿De qué color es la caneca para los residuos orgánicos?',
    opciones: ['Azul', 'Roja', 'Verde'],
    correcta: 2,
    explicacion: 'La caneca verde es para los residuos orgánicos, como restos de comida.'
  },
  {
    pregunta: '¿Cuál es una buena forma de reducir los residuos?',
    opciones: [
      'Reutilizar bolsas y botellas',
      'Usar productos desechables',
      'Comprar más empaques'
    ],
    correcta: 0,
    explicacion: 'Reutilizar evita que objetos útiles se conviertan en basura.'
  }
];

// 2. Guardamos los elementos de la página
const quizJuego          = document.getElementById('quiz-juego');
const quizFinal          = document.getElementById('quiz-final');
const textoPregunta      = document.getElementById('pregunta-quiz');
const contadorQuiz       = document.getElementById('contador-quiz');
const barraQuiz          = document.getElementById('barra-quiz');
const contenedorOpciones = document.getElementById('opciones-quiz');
const explicacionQuiz    = document.getElementById('explicacion-quiz');
const botonSiguiente     = document.getElementById('siguiente-quiz');
const tituloFinal        = document.getElementById('titulo-final');
const puntajeFinal       = document.getElementById('puntaje-final');
const botonReiniciarQuiz = document.getElementById('reiniciar-quiz');

// 3. Variables que cambian durante el quiz
let listaPreguntas = mezclar(preguntas);
let indiceActual = 0;
let puntajeQuiz = 0;
let respondida = false;

// 4. Mostrar la pregunta actual
function mostrarPregunta() {
  const actual = listaPreguntas[indiceActual];
  respondida = false;

  textoPregunta.textContent = actual.pregunta;
  contadorQuiz.textContent = 'Pregunta ' + (indiceActual + 1) + ' de ' + listaPreguntas.length;
  barraQuiz.style.width = (indiceActual / listaPreguntas.length * 100) + '%';

  explicacionQuiz.textContent = '';
  explicacionQuiz.className = 'explicacion';
  botonSiguiente.classList.add('oculto');
  contenedorOpciones.innerHTML = '';

  // Creamos un botón por cada opción
  actual.opciones.forEach(function (texto, indice) {
    const boton = document.createElement('button');
    boton.className = 'opcion';
    boton.textContent = texto;
    boton.addEventListener('click', function () {
      responder(indice, boton);
    });
    contenedorOpciones.appendChild(boton);
  });
}

// 5. Qué pasa cuando eligen una respuesta
function responder(indice, boton) {
  if (respondida) return;
  respondida = true;

  const actual = listaPreguntas[indiceActual];
  const botonesOpciones = contenedorOpciones.querySelectorAll('.opcion');

  // Bloqueamos todos los botones
  botonesOpciones.forEach(function (b) {
    b.disabled = true;
  });

  // Siempre marcamos la correcta en verde
  botonesOpciones[actual.correcta].classList.add('correcta');

  if (indice === actual.correcta) {
    puntajeQuiz++;
    explicacionQuiz.textContent = '✅ ¡Correcto! ' + actual.explicacion;
    explicacionQuiz.classList.add('bien');
    sonido('acierto');
  } else {
    boton.classList.add('incorrecta');
    explicacionQuiz.textContent = '❌ Casi. ' + actual.explicacion;
    explicacionQuiz.classList.add('mal');
    sonido('error');
  }

  // Cambiamos el texto del botón si es la última pregunta
  if (indiceActual === listaPreguntas.length - 1) {
    botonSiguiente.textContent = 'Ver resultado 🏆';
  } else {
    botonSiguiente.textContent = 'Siguiente ➡️';
  }
  botonSiguiente.classList.remove('oculto');
}

// 6. Pasar a la siguiente pregunta (o al resultado)
function siguientePregunta() {
  indiceActual++;

  if (indiceActual < listaPreguntas.length) {
    mostrarPregunta();
  } else {
    mostrarResultado();
  }
}

// 7. Mostrar la pantalla final
function mostrarResultado() {
  barraQuiz.style.width = '100%';
  quizJuego.classList.add('oculto');
  quizFinal.classList.remove('oculto');

  const porcentaje = puntajeQuiz / listaPreguntas.length * 100;

   if (porcentaje >= 80) {
    tituloFinal.textContent = '🌟 ¡Eres un experto ecológico!';
  } else if (porcentaje >= 50) {
    tituloFinal.textContent = '🌱 ¡Muy bien! Ya casi lo dominas';
  } else {
    tituloFinal.textContent = '📚 ¡Sigue practicando!';
  }

  sonido('final');

  puntajeFinal.textContent = 'Acertaste ' + puntajeQuiz + ' de ' + listaPreguntas.length;
  actividadTerminada('quiz', puntajeQuiz, listaPreguntas.length - puntajeQuiz, listaPreguntas.length);
}

// 8. Reiniciar el quiz
function reiniciarQuiz() {
  listaPreguntas = mezclar(preguntas);
  indiceActual = 0;
  puntajeQuiz = 0;
  quizFinal.classList.add('oculto');
  quizJuego.classList.remove('oculto');
  mostrarPregunta();
}

// 9. Conectar los botones
botonSiguiente.addEventListener('click', siguientePregunta);
botonReiniciarQuiz.addEventListener('click', reiniciarQuiz);

// 10. Arrancar el quiz al abrir la página
mostrarPregunta();

// ================== VERDADERO O FALSO ==================

// 1. Las afirmaciones: texto, si es verdadera (true) o falsa (false), y explicación
const afirmaciones = [
  {
    texto: 'El papel higiénico usado va en la caneca blanca.',
    respuesta: false,
    explicacion: 'Va en la caneca negra, porque no se puede reciclar.'
  },
  {
    texto: 'Los restos de comida pueden convertirse en abono.',
    respuesta: true,
    explicacion: 'Al descomponerse, los residuos orgánicos se transforman en compost.'
  },
  {
    texto: 'El vidrio se puede reciclar muchas veces.',
    respuesta: true,
    explicacion: 'El vidrio se recicla una y otra vez sin perder calidad.'
  },
  {
    texto: 'Todo el plástico va en la caneca verde.',
    respuesta: false,
    explicacion: 'El plástico limpio va en la blanca. La verde es solo para residuos orgánicos.'
  },
  {
    texto: 'Una cáscara de banano es un residuo orgánico.',
    respuesta: true,
    explicacion: 'Los restos de frutas y verduras son orgánicos y van en la caneca verde.'
  },
  {
    texto: 'Las servilletas sucias de grasa se pueden reciclar.',
    respuesta: false,
    explicacion: 'La grasa y la comida contaminan el papel. Van en la caneca negra.'
  },
  {
    texto: 'Una lata de gaseosa limpia es un residuo aprovechable.',
    respuesta: true,
    explicacion: 'El metal es aprovechable y va en la caneca blanca.'
  },
  {
    texto: 'Reducir es lo mismo que reciclar.',
    respuesta: false,
    explicacion: 'Reducir es consumir menos; reciclar es transformar residuos en nuevos productos.'
  },
  {
    texto: 'Un envase limpio y seco se recicla mejor que uno con restos de comida.',
    respuesta: true,
    explicacion: 'Los restos de comida pueden dañar todo el material que se recicla junto con ellos.'
  },
  {
    texto: 'El icopor va en la caneca blanca.',
    respuesta: false,
    explicacion: 'El icopor es no aprovechable y va en la caneca negra.'
  }
];

// 2. Guardamos los elementos de la página
const seccionVF         = document.getElementById('vf');
const vfInicio          = document.getElementById('vf-inicio');
const vfJuego           = document.getElementById('vf-juego');
const vfFinal           = document.getElementById('vf-final');
const botonComenzarVF   = document.getElementById('boton-comenzar-vf');
const tarjetaVF         = document.getElementById('tarjeta-vf');
const iconoTarjetaVF    = document.getElementById('icono-tarjeta-vf');
const textoAfirmacion   = document.getElementById('afirmacion-vf');
const contadorVF        = document.getElementById('contador-vf');
const barraVF           = document.getElementById('barra-vf');
const botonVerdadero    = document.getElementById('boton-verdadero');
const botonFalso        = document.getElementById('boton-falso');
const explicacionVF     = document.getElementById('explicacion-vf');
const botonSiguienteVF  = document.getElementById('siguiente-vf');
const tituloVF          = document.getElementById('titulo-vf');
const puntajeVF         = document.getElementById('puntaje-vf');
const botonReiniciarVF  = document.getElementById('reiniciar-vf');
const textoAciertosVF   = document.getElementById('aciertos-vf');
const textoRachaVF      = document.getElementById('racha-vf');
const relojVF           = document.getElementById('reloj-vf');
const textoRelojVF      = document.getElementById('tiempo-vf');
const manecillaVF       = document.getElementById('manecilla-vf');

// 3. Variables que cambian durante el juego
const TIEMPO_VF = 300;               // 5 minutos expresados en segundos
let listaAfirmaciones = mezclar(afirmaciones);
let indiceVF = 0;
let aciertosVF = 0;
let erroresVF = 0;
let rachaVF = 0;
let mejorRachaVF = 0;
let respondidaVF = false;
let tiempoRestanteVF = TIEMPO_VF;
let cronometroVF = null;             // aquí guardamos el cronómetro que cuenta cada segundo
let ticAlternoVF = false;            // para alternar entre "tic" y "tac"


// Convertir segundos a formato 5:00
function formatearRelojVF(segundos) {
  const minutos = Math.floor(segundos / 60);
  const resto = segundos % 60;
  return minutos + ':' + (resto < 10 ? '0' : '') + resto;
}

// 4. Actualizar el reloj (números, manecilla y color)
function actualizarRelojVF() {
    textoRelojVF.textContent = formatearRelojVF(tiempoRestanteVF);

  const segundosPasados = TIEMPO_VF - tiempoRestanteVF;
  manecillaVF.style.transform = 'translateX(-50%) rotate(' + (segundosPasados * 6) + 'deg)';

  relojVF.classList.toggle('urgente', tiempoRestanteVF <= 30);
}

// 5. El sonido "tic" y "tac" (usa tus funciones de efectos.js)
function sonarTicTacVF() {
  if (!sonidoActivo) return;

  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();

    tono(ticAlternoVF ? 800 : 1100, 0, 0.07, 'square', 0.12);
    ticAlternoVF = !ticAlternoVF;
  } catch (e) {
    // si el navegador no permite audio, el juego sigue sin sonido
  }
}

// 6. Lo que pasa cada segundo
function ticVF() {
  // Pausa si la persona está en otra sección
  if (!seccionVF.classList.contains('visible')) return;

  // Pausa si hay una ventana abierta (por ejemplo, el Top 10)
  const ventana = document.querySelector('.modal-fondo');
  if (ventana && !ventana.classList.contains('oculto')) return;

  tiempoRestanteVF--;
  actualizarRelojVF();

  if (tiempoRestanteVF <= 0) {
    mostrarResultadoVF(true);
    return;
  }

  sonarTicTacVF();
}

// 7. Mostrar la afirmación actual
function mostrarAfirmacion() {
  const actual = listaAfirmaciones[indiceVF];
  respondidaVF = false;

  textoAfirmacion.textContent = actual.texto;
  contadorVF.textContent = 'Afirmación ' + (indiceVF + 1) + ' de ' + listaAfirmaciones.length;
  barraVF.style.width = (indiceVF / listaAfirmaciones.length * 100) + '%';

  explicacionVF.textContent = '';
  explicacionVF.className = 'explicacion';
  botonSiguienteVF.classList.add('oculto');
  iconoTarjetaVF.textContent = '🤔';

  // La tarjeta entra deslizándose (reanimar viene de efectos.js)
  tarjetaVF.classList.remove('acierto', 'error');
  reanimar(tarjetaVF, 'entrando');

  [botonVerdadero, botonFalso].forEach(function (boton) {
    boton.disabled = false;
    boton.classList.remove('correcta', 'incorrecta');
  });
}

// 8. Qué pasa cuando eligen Verdadero o Falso
function responderVF(eleccion, botonElegido) {
  if (respondidaVF) return;
  respondidaVF = true;

  const actual = listaAfirmaciones[indiceVF];

  // Bloqueamos los dos botones
  botonVerdadero.disabled = true;
  botonFalso.disabled = true;

  // Resaltamos el botón correcto
  const botonCorrecto = actual.respuesta ? botonVerdadero : botonFalso;
  botonCorrecto.classList.add('correcta');

  tarjetaVF.classList.remove('entrando');

  if (eleccion === actual.respuesta) {
    aciertosVF++;
    rachaVF++;
    if (rachaVF > mejorRachaVF) mejorRachaVF = rachaVF;

    iconoTarjetaVF.textContent = '🎉';
    reanimar(tarjetaVF, 'acierto');
    explicacionVF.textContent = '✅ ¡Correcto! ' + actual.explicacion;
    explicacionVF.classList.add('bien');
    sonido('acierto');
    confeti(tarjetaVF);

    if (rachaVF >= 3) {
      mascota('feliz', '¡Racha de ' + rachaVF + '! 🔥');
    } else {
      mascota('feliz', '¡Muy bien!');
    }
  } else {
    erroresVF++;
    rachaVF = 0;

    iconoTarjetaVF.textContent = '😅';
    reanimar(tarjetaVF, 'error');
    botonElegido.classList.add('incorrecta');
    explicacionVF.textContent = '❌ Casi. ' + actual.explicacion;
    explicacionVF.classList.add('mal');
    sonido('error');
    mascota('triste', '¡Casi! La próxima sí');
  }

  textoAciertosVF.textContent = aciertosVF;
  textoRachaVF.textContent = rachaVF;

  if (indiceVF === listaAfirmaciones.length - 1) {
    botonSiguienteVF.textContent = 'Ver resultado 🏆';
  } else {
    botonSiguienteVF.textContent = 'Siguiente ➡️';
  }
  botonSiguienteVF.classList.remove('oculto');
}

// 9. Pasar a la siguiente afirmación (o al resultado)
function siguienteAfirmacion() {
  indiceVF++;

  if (indiceVF < listaAfirmaciones.length) {
    mostrarAfirmacion();
  } else {
    mostrarResultadoVF(false);
  }
}

// 10. Mostrar la pantalla final
function mostrarResultadoVF(tiempoAgotado) {
  clearInterval(cronometroVF);
  barraVF.style.width = '100%';
  vfJuego.classList.add('oculto');
  vfFinal.classList.remove('oculto');

  const porcentaje = aciertosVF / listaAfirmaciones.length * 100;

  if (tiempoAgotado) {
    tituloVF.textContent = '⏰ ¡Se acabó el tiempo!';
    sonido('error');
  } else {
    if (porcentaje >= 80) {
      tituloVF.textContent = '🌟 ¡Eres un experto ecológico!';
    } else if (porcentaje >= 50) {
      tituloVF.textContent = '🌱 ¡Muy bien! Ya casi lo dominas';
    } else {
      tituloVF.textContent = '📚 ¡Sigue practicando!';
    }
    sonido('final');
  }

  puntajeVF.textContent =
    'Acertaste ' + aciertosVF + ' de ' + listaAfirmaciones.length +
    ' · Mejor racha: ' + mejorRachaVF + ' 🔥' +
        ' · Tiempo: ' + formatearRelojVF(TIEMPO_VF - tiempoRestanteVF);

  actividadTerminada('vf', aciertosVF, erroresVF, listaAfirmaciones.length);
}

// 11. Empezar el reto
function comenzarVF() {
  // Dejamos todo en cero
  listaAfirmaciones = mezclar(afirmaciones);
  indiceVF = 0;
  aciertosVF = 0;
  erroresVF = 0;
  rachaVF = 0;
  mejorRachaVF = 0;
  tiempoRestanteVF = TIEMPO_VF;
  textoAciertosVF.textContent = 0;
  textoRachaVF.textContent = 0;
  actualizarRelojVF();

  vfInicio.classList.add('oculto');
  vfFinal.classList.add('oculto');
  vfJuego.classList.remove('oculto');
  mostrarAfirmacion();

  // La función ticVF se ejecuta cada 1000 ms (1 segundo)
  clearInterval(cronometroVF);
  cronometroVF = setInterval(ticVF, 1000);
}

// 12. Volver a la pantalla de inicio (también la usa puntajes.js al empezar una nueva partida)
function reiniciarVF() {
  clearInterval(cronometroVF);
  tiempoRestanteVF = TIEMPO_VF;
  actualizarRelojVF();

  vfFinal.classList.add('oculto');
  vfJuego.classList.add('oculto');
  vfInicio.classList.remove('oculto');
}

// 13. Conectar los botones
botonComenzarVF.addEventListener('click', comenzarVF);

botonVerdadero.addEventListener('click', function () {
  responderVF(true, botonVerdadero);
});

botonFalso.addEventListener('click', function () {
  responderVF(false, botonFalso);
});

botonSiguienteVF.addEventListener('click', siguienteAfirmacion);
botonReiniciarVF.addEventListener('click', reiniciarVF);

// 14. Dejar el reloj listo al abrir la página
actualizarRelojVF();

CUANTOS_POR_CANECA = 1;