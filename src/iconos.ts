// Iconos de Phosphor (licencia MIT), metidos en el paquete al construir: nada se descarga al usar la página.
import iniciar from '@phosphor-icons/core/assets/fill/play-fill.svg?raw';
import pausar from '@phosphor-icons/core/assets/fill/pause-fill.svg?raw';
import paso from '@phosphor-icons/core/assets/bold/skip-forward-bold.svg?raw';
import limpiar from '@phosphor-icons/core/assets/bold/arrow-counter-clockwise-bold.svg?raw';
import laberinto from '@phosphor-icons/core/assets/bold/path-bold.svg?raw';
import muros from '@phosphor-icons/core/assets/bold/dice-five-bold.svg?raw';
import charcas from '@phosphor-icons/core/assets/bold/drop-bold.svg?raw';
import vacio from '@phosphor-icons/core/assets/bold/broom-bold.svg?raw';
import sol from '@phosphor-icons/core/assets/bold/sun-bold.svg?raw';
import luna from '@phosphor-icons/core/assets/bold/moon-bold.svg?raw';
import teclado from '@phosphor-icons/core/assets/bold/keyboard-bold.svg?raw';

const ICONOS: Record<string, string> = {
  iniciar,
  pausar,
  paso,
  limpiar,
  laberinto,
  muros,
  charcas,
  vacio,
  sol,
  luna,
  teclado,
};

/** Pone el dibujo en cada `<span data-icono="nombre">` de la página. */
export function ponerIconos(): void {
  for (const hueco of document.querySelectorAll<HTMLElement>('[data-icono]')) {
    hueco.innerHTML = ICONOS[hueco.dataset.icono!];
    hueco.setAttribute('aria-hidden', 'true');
  }
}
