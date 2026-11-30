// ================== TIPS ESCRITOS EN EL ENCABEZADO ==================

const TIPS = [
  {
    icono: '🌎',
    dato: '12 millones de toneladas',
    texto: 'de residuos genera Colombia cada año y se recicla menos del 20 %. ¡Separar en casa ayuda a mejorar esa cifra!',
    fuente: 'Fuente: Superservicios'
  },
  {
    icono: '🧴',
    dato: 'Más de 400 millones',
    texto: 'de toneladas de plástico se producen cada año en el mundo y menos del 10 % se recicla. ¡Reduce y reutiliza!',
    fuente: 'Fuente: ONU / PNUMA'
  },
  {
    icono: '🥫',
    dato: 'Hasta 95 % de energía',
    texto: 'se ahorra al reciclar aluminio en lugar de fabricarlo desde cero. ¡Tus latas valen mucho!',
    fuente: 'Fuente: Instituto Internacional del Aluminio'
  },
  {
    icono: '🍎',
    dato: '1.050 millones de toneladas',
    texto: 'de comida se desperdiciaron en el mundo en 2022: casi una quinta parte (19 %) de la que llega a los consumidores.',
    fuente: 'Fuente: PNUMA, Índice de Desperdicio de Alimentos 2024'
  },
  {
    icono: '🌍',
    dato: 'Entre 8 y 10 %',
    texto: 'de las emisiones mundiales de gases de efecto invernadero se relacionan con la pérdida y el desperdicio de comida. ¡Aprovecha tus sobras!',
    fuente: 'Fuente: PNUMA, 2024'
  },
  {
    icono: '📰',
    dato: '17 árboles',
    texto: 'se salvan al reciclar una tonelada de papel, según la agencia ambiental de EE. UU.',
    fuente: 'Fuente: EPA (EE. UU.)'
  },
  {
    icono: '🍾',
    dato: 'Infinitas veces',
    texto: 'se puede reciclar el vidrio sin perder su calidad. ¡Una botella puede volver a ser botella!',
    fuente: 'Fuente: industria del vidrio'
  },
  {
    icono: '🧼',
    dato: 'Limpia y escurre',
    texto: 'tus envases antes de echarlos a la caneca blanca: los restos de comida pueden dañar todo lo que se recicla junto.',
    fuente: 'Consejo ecológico'
  },
  {
    icono: '🛍️',
    dato: 'Las 3 R',
    texto: 'Reducir, reutilizar y reciclar. Llevar tu propia bolsa y botella evita residuos desde el origen.',
    fuente: 'Consejo ecológico'
  },
  {
    icono: '🌱',
    dato: 'Orgánicos = abono',
    texto: 'las cáscaras y restos de frutas y verduras pueden convertirse en abono. ¡Sepáralos en la caneca verde!',
    fuente: 'Consejo ecológico'
  }
];

const TEXTO_PREGUNTA = '¿Sabías que…?';

// Milisegundos entre letra y letra (más bajo = escribe más rápido)
const VELOCIDAD_ESCRITURA = 32;

// Cuánto tiempo se queda el tip completo antes de pasar al siguiente
const PAUSA_LECTURA = 5000;

// Guardamos los elementos de la página
const cajaTips    = document.getElementById('tips');
const pistaTips   = document.getElementById('tips-pista');
const puntosTips  = document.getElementById('tips-puntos');
const botonTipAnt = document.getElementById('tips-anterior');
const botonTipSig = document.getElementById('tips-siguiente');
const menosMovimientoTips = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let tipActual = 0;
let tokenEscritura = 0;   // sirve para cancelar una escritura si cambian de tip
let esperaTips = null;
let escrito = false;
let encimaTips = false;
const tarjetasTips = [];

// Prepara un texto para escribirse: la parte escrita, el cursor y la parte pendiente
// (la pendiente es invisible pero ocupa su lugar, así nada se mueve mientras se escribe)
function prepararEscritura(el, texto) {
  el.classList.add('escr');
  el.innerHTML = '<span class="esc"></span><span class="cursor"></span><span class="pend"></span>';
  el._texto = Array.from(texto);
  el._esc = el.querySelector('.esc');
  el._pend = el.querySelector('.pend');
  el._pend.textContent = texto;
}

// Creamos un tip y un puntito por cada dato
TIPS.forEach(function (tip, indice) {
  const tarjeta = document.createElement('div');
  tarjeta.className = 'tip';
  tarjeta.innerHTML =
    '<p class="tip-pregunta"><span class="tip-bombilla">💡</span> <span data-k="pregunta"></span></p>' +
    '<p class="tip-dato"><span class="tip-emoji">' + tip.icono + '</span> <span data-k="dato"></span></p>' +
    '<p class="tip-texto" data-k="texto"></p>' +
    '<p class="tip-fuente" data-k="fuente"></p>';

  prepararEscritura(tarjeta.querySelector('[data-k="pregunta"]'), TEXTO_PREGUNTA);
  prepararEscritura(tarjeta.querySelector('[data-k="dato"]'), tip.dato);
  prepararEscritura(tarjeta.querySelector('[data-k="texto"]'), tip.texto);
  prepararEscritura(tarjeta.querySelector('[data-k="fuente"]'), tip.fuente);
  tarjeta._segmentos = Array.from(tarjeta.querySelectorAll('.escr'));

  pistaTips.appendChild(tarjeta);
  tarjetasTips.push(tarjeta);

  const punto = document.createElement('button');
  punto.className = 'tips-punto';
  punto.setAttribute('aria-label', 'Ir al tip ' + (indice + 1));
  punto.addEventListener('click', function () { irATip(indice); });
  puntosTips.appendChild(punto);
});

// Dejar un tip "en blanco" (todo pendiente)
function reiniciarEscritura(tarjeta) {
  tarjeta._segmentos.forEach(function (seg) {
    seg.classList.remove('escribiendo');
    seg._esc.textContent = '';
    seg._pend.textContent = seg._texto.join('');
  });
}

// Mostrar un tip completo de golpe (para quien prefiere menos movimiento)
function mostrarTodo(tarjeta) {
  tarjeta._segmentos.forEach(function (seg) {
    seg._esc.textContent = seg._texto.join('');
    seg._pend.textContent = '';
  });
}

// La máquina de escribir: una línea después de otra
function escribirTip(tarjeta, alTerminar) {
  const mio = ++tokenEscritura;
  const segmentos = tarjeta._segmentos;
  let s = 0;

  function siguiente() {
    if (mio !== tokenEscritura) return;
    if (s >= segmentos.length) { alTerminar(); return; }

    const seg = segmentos[s++];
    segmentos.forEach(function (o) { o.classList.remove('escribiendo'); });
    seg.classList.add('escribiendo');

    let n = 0;
    (function letra() {
      if (mio !== tokenEscritura) return;
      n++;
      seg._esc.textContent = seg._texto.slice(0, n).join('');
      seg._pend.textContent = seg._texto.slice(n).join('');

      if (n < seg._texto.length) {
        // una pausita extra en las comas y los puntos, como cuando alguien escribe
        const pausa = /[.,;:!?…]/.test(seg._texto[n - 1]) ? 140 : 0;
        setTimeout(letra, VELOCIDAD_ESCRITURA + pausa);
      } else {
        setTimeout(siguiente, 220);
      }
    })();
  }

  siguiente();
}

// Cuando termina de escribirse, esperamos un rato y pasamos al siguiente
function programarAvance() {
  clearTimeout(esperaTips);
  if (menosMovimientoTips || !escrito || encimaTips) return;

  esperaTips = setTimeout(function () {
    irATip(tipActual + 1);
  }, PAUSA_LECTURA);
}

// Mostrar un tip concreto
function irATip(numero) {
  tipActual = (numero + TIPS.length) % TIPS.length;
  tokenEscritura++;
  clearTimeout(esperaTips);
  escrito = false;

  tarjetasTips.forEach(function (tarjeta, i) {
    const activa = i === tipActual;
    tarjeta.classList.toggle('actual', activa);
    tarjeta.setAttribute('aria-hidden', activa ? 'false' : 'true');
    reiniciarEscritura(tarjeta);
  });

  puntosTips.querySelectorAll('.tips-punto').forEach(function (punto, i) {
    punto.classList.toggle('actual', i === tipActual);
  });

  const tarjeta = tarjetasTips[tipActual];

  if (menosMovimientoTips) {
    mostrarTodo(tarjeta);
    escrito = true;
    return;
  }

  escribirTip(tarjeta, function () {
    escrito = true;
    programarAvance();
  });
}

// Flechas
botonTipAnt.addEventListener('click', function () { irATip(tipActual - 1); });
botonTipSig.addEventListener('click', function () { irATip(tipActual + 1); });

// Mientras el mouse está encima, el tip completo no cambia
cajaTips.addEventListener('mouseenter', function () {
  encimaTips = true;
  clearTimeout(esperaTips);
});

cajaTips.addEventListener('mouseleave', function () {
  encimaTips = false;
  programarAvance();
});

// Deslizar con el dedo en el celular
let inicioToque = 0;

cajaTips.addEventListener('touchstart', function (evento) {
  inicioToque = evento.touches[0].clientX;
  encimaTips = true;
  clearTimeout(esperaTips);
}, { passive: true });

cajaTips.addEventListener('touchend', function (evento) {
  const diferencia = evento.changedTouches[0].clientX - inicioToque;
  encimaTips = false;

  if (Math.abs(diferencia) > 40) {
    irATip(tipActual + (diferencia < 0 ? 1 : -1));
  } else {
    programarAvance();
  }
});

// Arrancar
irATip(0);