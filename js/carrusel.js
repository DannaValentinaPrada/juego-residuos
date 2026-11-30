// ================== CARRUSEL DE RESIDUOS (se carga DESPUÉS de juego.js) ==================

const VELOCIDAD_CARRUSEL = 0.8;    // sube el número para que vaya más rápido
const ESPACIO_ENTRE_TARJETAS = 12; // igual al "gap" del CSS
const sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let sobreZona = false;
let arrastrandoResiduo = false;
let posicionCarrusel = 0;
let pausaHasta = 0;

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
      if (ultima) {
        const ancho = ultima.offsetWidth + ESPACIO_ENTRE_TARJETAS;
        zonaResiduos.insertBefore(ultima, zonaResiduos.firstElementChild);
        posicionCarrusel += ancho;
      }
    }

    zonaResiduos.scrollLeft = posicionCarrusel;
  }

  requestAnimationFrame(moverCarrusel);
}

requestAnimationFrame(moverCarrusel);

// ===== Flechas del carrusel =====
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