export type Terreno = 'libre' | 'barro' | 'agua' | 'muro';

/** Lo que cuesta entrar en una casilla de cada terreno. */
export const COSTE: Record<Terreno, number> = { libre: 1, barro: 3, agua: 6, muro: Infinity };

/**
 * El mapa. Las casillas se numeran fila a fila:
 * la casilla (columna, fila) es la número `fila * columnas + columna`.
 */
export interface Cuadricula {
  columnas: number;
  filas: number;
  terreno: Terreno[];
}

export function crearCuadricula(columnas: number, filas: number): Cuadricula {
  return { columnas, filas, terreno: new Array<Terreno>(columnas * filas).fill('libre') };
}

/** Casillas vecinas por las que se puede pasar: arriba, derecha, abajo e izquierda. */
export function vecinas(c: Cuadricula, casilla: number): number[] {
  const columna = casilla % c.columnas;
  const fila = Math.floor(casilla / c.columnas);
  const candidatas: number[] = [];
  if (fila > 0) candidatas.push(casilla - c.columnas);
  if (columna < c.columnas - 1) candidatas.push(casilla + 1);
  if (fila < c.filas - 1) candidatas.push(casilla + c.columnas);
  if (columna > 0) candidatas.push(casilla - 1);
  return candidatas.filter((vecina) => c.terreno[vecina] !== 'muro');
}

/** Pasos entre dos casillas si no hubiera muros (distancia Manhattan). */
export function distancia(c: Cuadricula, a: number, b: number): number {
  const columnas = Math.abs((a % c.columnas) - (b % c.columnas));
  const filas = Math.abs(Math.floor(a / c.columnas) - Math.floor(b / c.columnas));
  return columnas + filas;
}
