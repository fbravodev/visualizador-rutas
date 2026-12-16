import { type Busqueda, reconstruir } from './busqueda';
import { type Cuadricula, vecinas } from './cuadricula';

/** Búsqueda en anchura: explora por orden de llegada, como una onda. */
export function* bfs(c: Cuadricula, inicio: number, meta: number): Busqueda {
  const padre = new Map<number, number>([[inicio, inicio]]);
  const cola = [inicio];

  while (cola.length > 0) {
    const actual = cola.shift()!;
    if (actual === meta) return reconstruir(padre, inicio, meta);

    const nuevas = vecinas(c, actual).filter((vecina) => !padre.has(vecina));
    for (const vecina of nuevas) {
      padre.set(vecina, actual);
      cola.push(vecina);
    }
    yield { explorada: actual, frontera: nuevas };
  }
  return [];
}
