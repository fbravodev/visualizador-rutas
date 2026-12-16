import { type Busqueda, reconstruir } from './busqueda';
import { type Cuadricula, vecinas } from './cuadricula';

/** Búsqueda en profundidad: sigue por la última casilla descubierta hasta que no puede más. */
export function* dfs(c: Cuadricula, inicio: number, meta: number): Busqueda {
  const padre = new Map<number, number>();
  const exploradas = new Set<number>();
  const pila = [inicio];

  while (pila.length > 0) {
    const actual = pila.pop()!;
    if (exploradas.has(actual)) continue;
    exploradas.add(actual);
    if (actual === meta) return reconstruir(padre, inicio, meta);

    const nuevas = vecinas(c, actual).filter((vecina) => !exploradas.has(vecina));
    for (const vecina of nuevas) {
      padre.set(vecina, actual);
      pila.push(vecina);
    }
    yield { explorada: actual, frontera: nuevas };
  }
  return [];
}
