import type { Terreno } from './nucleo/cuadricula';
import { type Mundo, ponerTerreno } from './mundo';

interface Opciones {
  /** Con qué terreno se pinta ahora mismo. */
  pincel: () => Terreno;
  /** Se llama cada vez que cambia el mapa, el inicio o la meta. */
  alEditar: () => void;
  /** Se llama cuando solo hay que volver a pintar (se ha movido el cursor). */
  alMoverCursor: () => void;
}

/** Hace que un lienzo edite el mapa con el ratón, el dedo y el teclado. */
export function conectarEdicion(
  lienzo: HTMLCanvasElement,
  mundo: Mundo,
  { pincel, alEditar, alMoverCursor }: Opciones,
): void {
  const { c } = mundo;
  /** Qué se está arrastrando (el inicio o la meta) o con qué terreno se está pintando. */
  let arrastre: 'inicio' | 'meta' | Terreno | null = null;
  let anterior = 0;

  const casillaBajo = (evento: PointerEvent): number => {
    const caja = lienzo.getBoundingClientRect();
    const columna = Math.floor(((evento.clientX - caja.left) / caja.width) * c.columnas);
    const fila = Math.floor(((evento.clientY - caja.top) / caja.height) * c.filas);
    return limitar(fila, c.filas) * c.columnas + limitar(columna, c.columnas);
  };

  const ocupada = (casilla: number) => casilla === mundo.inicio || casilla === mundo.meta;

  const aplicar = (casilla: number) => {
    if (ocupada(casilla)) return;
    if (arrastre === 'inicio' || arrastre === 'meta') {
      if (c.terreno[casilla] !== 'muro') mundo[arrastre] = casilla;
    } else if (arrastre !== null && c.terreno[casilla] !== arrastre) {
      ponerTerreno(mundo, casilla, arrastre);
    }
  };

  /** Si la casilla ya tiene el terreno del pincel, se borra; si no, se pinta. */
  const pincelSobre = (casilla: number): Terreno => (c.terreno[casilla] === pincel() ? 'libre' : pincel());

  lienzo.addEventListener('pointerdown', (evento) => {
    if (evento.button !== 0) return;
    lienzo.setPointerCapture(evento.pointerId);
    const casilla = casillaBajo(evento);
    arrastre = casilla === mundo.inicio ? 'inicio' : casilla === mundo.meta ? 'meta' : pincelSobre(casilla);
    anterior = casilla;
    aplicar(casilla);
    alEditar();
  });

  lienzo.addEventListener('pointermove', (evento) => {
    const casilla = casillaBajo(evento);
    if (arrastre === null || casilla === anterior) return;
    // Si el puntero va rápido se salta casillas: se rellenan las que quedan en medio.
    for (const intermedia of tramo(anterior, casilla, c.columnas)) aplicar(intermedia);
    anterior = casilla;
    alEditar();
  });

  const soltar = () => (arrastre = null);
  lienzo.addEventListener('pointerup', soltar);
  lienzo.addEventListener('pointercancel', soltar);

  lienzo.addEventListener('keydown', (evento) => {
    const columna = mundo.cursor % c.columnas;
    const fila = Math.floor(mundo.cursor / c.columnas);
    const tecla = evento.key.toLowerCase();

    if (tecla.startsWith('arrow')) {
      const nuevaColumna = limitar(
        columna + Number(tecla === 'arrowright') - Number(tecla === 'arrowleft'),
        c.columnas,
      );
      const nuevaFila = limitar(fila + Number(tecla === 'arrowdown') - Number(tecla === 'arrowup'), c.filas);
      mundo.cursor = nuevaFila * c.columnas + nuevaColumna;
      alMoverCursor();
    } else if (tecla === 'enter') {
      arrastre = pincelSobre(mundo.cursor);
      aplicar(mundo.cursor);
      alEditar();
    } else if (tecla === 'i' || tecla === 'm') {
      arrastre = tecla === 'i' ? 'inicio' : 'meta';
      aplicar(mundo.cursor);
      alEditar();
    } else {
      return;
    }
    arrastre = null;
    evento.preventDefault();
  });
}

function limitar(valor: number, tope: number): number {
  return Math.max(0, Math.min(tope - 1, valor));
}

/** Casillas en línea recta desde una casilla (sin incluirla) hasta otra (incluida). */
function tramo(desde: number, hasta: number, columnas: number): number[] {
  const [columna, fila] = [desde % columnas, Math.floor(desde / columnas)];
  const saltoColumna = (hasta % columnas) - columna;
  const saltoFila = Math.floor(hasta / columnas) - fila;
  const pasos = Math.max(Math.abs(saltoColumna), Math.abs(saltoFila));
  return Array.from({ length: pasos }, (_, i) => {
    const parte = (i + 1) / pasos;
    return Math.round(fila + saltoFila * parte) * columnas + Math.round(columna + saltoColumna * parte);
  });
}
