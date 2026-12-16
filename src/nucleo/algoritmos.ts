import { aEstrella } from './a-estrella';
import { bfs } from './bfs';
import type { Algoritmo } from './busqueda';
import { dfs } from './dfs';
import { dijkstra } from './dijkstra';
import { voraz } from './voraz';

export interface Ficha {
  id: string;
  nombre: string;
  nombreLargo: string;
  buscar: Algoritmo;
  /** Si el camino que encuentra es siempre el mejor posible. */
  optimo: boolean;
  /** Lo que garantiza, en dos o tres palabras, para la lista de algoritmos. */
  nota: string;
  garantia: string;
  explicacion: string;
}

export const ALGORITMOS: Ficha[] = [
  {
    id: 'bfs',
    nombre: 'BFS',
    nombreLargo: 'Búsqueda en anchura',
    buscar: bfs,
    optimo: false,
    nota: 'Menos pasos',
    garantia: 'Da el camino con menos pasos, pero no mira el coste',
    explicacion:
      'Explora en ondas: primero las casillas que están a un paso, luego las que están a dos, y así hasta dar con la meta. ' +
      'Llega siempre con el menor número de pasos, pero para ella todas las casillas valen lo mismo: ' +
      'cruza el barro y el agua aunque rodearlos saliera más barato.',
  },
  {
    id: 'dfs',
    nombre: 'DFS',
    nombreLargo: 'Búsqueda en profundidad',
    buscar: dfs,
    optimo: false,
    nota: 'Sin garantía',
    garantia: 'No garantiza el camino más corto',
    explicacion:
      'Tira por un camino hasta que no puede seguir y solo entonces vuelve atrás para probar otro. ' +
      'Si hay salida la encuentra, pero suele ser larga y enrevesada. ' +
      'Sirve más para recorrer un laberinto entero que para buscar la mejor ruta.',
  },
  {
    id: 'dijkstra',
    nombre: 'Dijkstra',
    nombreLargo: 'Algoritmo de Dijkstra',
    buscar: dijkstra,
    optimo: true,
    nota: 'Menor coste',
    garantia: 'Garantiza el camino de menor coste',
    explicacion:
      'Explora siempre la casilla a la que sale más barato llegar desde el inicio, así que rodea el barro y el agua cuando compensa. ' +
      'El camino que encuentra es el de menor coste. ' +
      'A cambio explora en todas direcciones, porque no sabe hacia dónde queda la meta.',
  },
  {
    id: 'a-estrella',
    nombre: 'A*',
    nombreLargo: 'A estrella',
    buscar: aEstrella,
    optimo: true,
    nota: 'Menor coste',
    garantia: 'Garantiza el camino de menor coste',
    explicacion:
      'Hace lo mismo que Dijkstra, pero a lo que cuesta llegar a cada casilla le suma lo que, como mínimo, falta hasta la meta. ' +
      'Con esa pista deja de perder tiempo en la dirección contraria: ' +
      'llega al mismo camino de menor coste explorando muchas menos casillas.',
  },
  {
    id: 'voraz',
    nombre: 'Voraz',
    nombreLargo: 'Búsqueda voraz',
    buscar: voraz,
    optimo: false,
    nota: 'Sin garantía',
    garantia: 'No garantiza el camino más corto',
    explicacion:
      'Va siempre a la casilla que parece más cerca de la meta, sin tener en cuenta lo que lleva recorrido. ' +
      'En campo abierto es la más rápida, pero se mete en callejones, no mira el terreno ' +
      'y el camino que da puede ser bastante peor que el mejor.',
  },
];
