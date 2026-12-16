import { type Busqueda, reconstruir } from './busqueda';
import { ColaPrioridad } from './cola-prioridad';
import { COSTE, type Cuadricula, distancia, vecinas } from './cuadricula';

/**
 * A*: como Dijkstra, pero ordena las casillas por lo que cuesta llegar a ellas
 * más lo que, como mínimo, falta hasta la meta.
 */
export function* aEstrella(c: Cuadricula, inicio: number, meta: number): Busqueda {
  const padre = new Map<number, number>();
  const coste = new Map<number, number>([[inicio, 0]]);
  const exploradas = new Set<number>();
  const cola = new ColaPrioridad();
  cola.meter(inicio, distancia(c, inicio, meta));

  while (!cola.vacia) {
    const actual = cola.sacar();
    if (exploradas.has(actual)) continue;
    exploradas.add(actual);
    if (actual === meta) return reconstruir(padre, inicio, meta);

    const nuevas: number[] = [];
    for (const vecina of vecinas(c, actual)) {
      const costeNuevo = coste.get(actual)! + COSTE[c.terreno[vecina]];
      if (costeNuevo < (coste.get(vecina) ?? Infinity)) {
        coste.set(vecina, costeNuevo);
        padre.set(vecina, actual);
        cola.meter(vecina, costeNuevo + distancia(c, vecina, meta));
        nuevas.push(vecina);
      }
    }
    yield { explorada: actual, frontera: nuevas };
  }
  return [];
}
