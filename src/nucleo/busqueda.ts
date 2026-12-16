import { COSTE, type Cuadricula } from './cuadricula';

/** Lo que hace un algoritmo en cada paso: explora una casilla y apunta otras para más tarde. */
export interface Paso {
  explorada: number;
  frontera: number[];
}

/**
 * Una búsqueda en marcha. Va entregando pasos y, al acabar, devuelve el camino
 * del inicio a la meta (vacío si no hay ninguno).
 */
export type Busqueda = Generator<Paso, number[]>;

export type Algoritmo = (c: Cuadricula, inicio: number, meta: number) => Busqueda;

/** Recorre hacia atrás quién descubrió a quién para sacar el camino del inicio a la meta. */
export function reconstruir(padre: Map<number, number>, inicio: number, meta: number): number[] {
  const camino = [meta];
  while (camino[0] !== inicio) camino.unshift(padre.get(camino[0])!);
  return camino;
}

/** Suma lo que cuesta entrar en cada casilla del camino (la de salida no cuenta). */
export function costeCamino(c: Cuadricula, camino: number[]): number {
  return camino.slice(1).reduce((total, casilla) => total + COSTE[c.terreno[casilla]], 0);
}

/** Ejecuta una búsqueda de un tirón y devuelve el camino y las casillas exploradas. */
export function resolver(busqueda: Busqueda): { camino: number[]; exploradas: number } {
  let exploradas = 0;
  let paso = busqueda.next();
  while (!paso.done) {
    exploradas++;
    paso = busqueda.next();
  }
  return { camino: paso.value, exploradas };
}
