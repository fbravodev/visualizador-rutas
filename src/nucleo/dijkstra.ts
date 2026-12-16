import { type Busqueda, reconstruir } from './busqueda';
import { ColaPrioridad } from './cola-prioridad';
import { COSTE, type Cuadricula, vecinas } from './cuadricula';

/** Dijkstra: explora siempre la casilla a la que sale más barato llegar desde el inicio. */
export function* dijkstra(c: Cuadricula, inicio: number, meta: number): Busqueda {
  const padre = new Map<number, number>();
  const coste = new Map<number, number>([[inicio, 0]]);
  const exploradas = new Set<number>();
  const cola = new ColaPrioridad();
  cola.meter(inicio, 0);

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
        cola.meter(vecina, costeNuevo);
        nuevas.push(vecina);
      }
    }
    yield { explorada: actual, frontera: nuevas };
  }
  return [];
}
