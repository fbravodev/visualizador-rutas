import { crearCuadricula, type Cuadricula, type Terreno } from './nucleo/cuadricula';
import { ahora } from './movimiento';

/** Lo que comparten todos los paneles: el mapa, el inicio, la meta y el cursor del teclado. */
export interface Mundo {
  c: Cuadricula;
  inicio: number;
  meta: number;
  cursor: number;
  /** Momento en que cambió el terreno de cada casilla, para animarlo. */
  cuandoTerreno: Float64Array;
}

/** Mapa apaisado en pantallas anchas y vertical en el móvil. Lados impares, para los laberintos. */
export function crearMundo(): Mundo {
  const estrecha = matchMedia('(max-width: 700px)').matches;
  const c = crearCuadricula(estrecha ? 19 : 41, estrecha ? 25 : 23);
  const mundo: Mundo = { c, inicio: 0, meta: 0, cursor: 0, cuandoTerreno: new Float64Array(c.terreno.length) };
  vaciar(mundo);
  mundo.cursor = mundo.inicio;
  return mundo;
}

/** Quita todo el terreno y deja el inicio y la meta a media altura, uno a cada lado. */
export function vaciar(mundo: Mundo): void {
  const { c } = mundo;
  c.terreno.fill('libre');
  mundo.cuandoTerreno.fill(-Infinity);
  const filaCentral = Math.floor(c.filas / 2) * c.columnas;
  mundo.inicio = filaCentral + 2;
  mundo.meta = filaCentral + c.columnas - 3;
}

export function ponerTerreno(mundo: Mundo, casilla: number, terreno: Terreno): void {
  mundo.c.terreno[casilla] = terreno;
  mundo.cuandoTerreno[casilla] = ahora();
}

/**
 * Mapa con el que se abre la página: una charca en medio del camino directo
 * (para ver quién la rodea y quién la cruza) y un par de muros que obligan a dar un rodeo.
 */
export function mapaInicial(mundo: Mundo): void {
  const { c } = mundo;
  const columna = (parte: number) => Math.round(parte * (c.columnas - 1));
  const fila = (parte: number) => Math.round(parte * (c.filas - 1));
  const rectangulo = (terreno: Terreno, izquierda: number, arriba: number, derecha: number, abajo: number) => {
    for (let f = fila(arriba); f <= fila(abajo); f++) {
      for (let col = columna(izquierda); col <= columna(derecha); col++) c.terreno[f * c.columnas + col] = terreno;
    }
  };

  rectangulo('barro', 0.4, 0.25, 0.6, 0.75);
  rectangulo('agua', 0.44, 0.31, 0.56, 0.69);
  rectangulo('muro', 0.22, 0.1, 0.22, 0.62);
  rectangulo('muro', 0.82, 0.3, 0.82, 0.7);
  rectangulo('muro', 0.74, 0.3, 0.82, 0.3);
  rectangulo('muro', 0.74, 0.7, 0.82, 0.7);
}
