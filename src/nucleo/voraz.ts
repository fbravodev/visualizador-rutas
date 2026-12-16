import { type Busqueda, reconstruir } from './busqueda';
import { ColaPrioridad } from './cola-prioridad';
import { type Cuadricula, distancia, vecinas } from './cuadricula';

/** Búsqueda voraz: explora siempre la casilla que parece más cerca de la meta. */
export function* voraz(c: Cuadricula, inicio: number, meta: number): Busqueda {
  const padre = new Map<number, number>([[inicio, inicio]]);
  const cola = new ColaPrioridad();
  cola.meter(inicio, distancia(c, inicio, meta));

  while (!cola.vacia) {
    const actual = cola.sacar();
    if (actual === meta) return reconstruir(padre, inicio, meta);

    const nuevas = vecinas(c, actual).filter((vecina) => !padre.has(vecina));
    for (const vecina of nuevas) {
      padre.set(vecina, actual);
      cola.meter(vecina, distancia(c, vecina, meta));
    }
    yield { explorada: actual, frontera: nuevas };
  }
  return [];
}
