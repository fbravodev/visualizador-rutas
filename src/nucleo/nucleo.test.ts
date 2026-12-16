import { describe, expect, test } from 'vitest';
import { aEstrella } from './a-estrella';
import { ALGORITMOS } from './algoritmos';
import { bfs } from './bfs';
import { costeCamino, resolver } from './busqueda';
import { ColaPrioridad } from './cola-prioridad';
import { COSTE, crearCuadricula, type Cuadricula, type Terreno, vecinas } from './cuadricula';
import { dijkstra } from './dijkstra';
import { type Aleatorio, charcas, type Constructor, laberintoPerfecto, murosAleatorios } from './laberintos';

/** Números al azar con semilla (mulberry32), para que las pruebas salgan siempre igual. */
function conSemilla(semilla: number): Aleatorio {
  return () => {
    semilla = (semilla + 0x6d2b79f5) | 0;
    let t = Math.imul(semilla ^ (semilla >>> 15), 1 | semilla);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Mapa de 12 × 9 con cada casilla elegida al azar de la lista; inicio y meta en esquinas opuestas. */
function mapaAlAzar(aleatorio: Aleatorio, terrenos: Terreno[]) {
  const c = crearCuadricula(12, 9);
  c.terreno = c.terreno.map(() => terrenos[Math.floor(aleatorio() * terrenos.length)]);
  const inicio = 0;
  const meta = c.terreno.length - 1;
  c.terreno[inicio] = 'libre';
  c.terreno[meta] = 'libre';
  return { c, inicio, meta };
}

/**
 * Coste mínimo del inicio a la meta por fuerza bruta (Bellman-Ford): repasa todas las
 * casillas una y otra vez hasta que ninguna mejora. Infinity si no hay camino.
 */
function costeMinimo(c: Cuadricula, inicio: number, meta: number, costeDe: (terreno: Terreno) => number): number {
  const coste = new Array<number>(c.terreno.length).fill(Infinity);
  coste[inicio] = 0;
  let haMejorado = true;
  while (haMejorado) {
    haMejorado = false;
    for (let casilla = 0; casilla < coste.length; casilla++) {
      for (const vecina of vecinas(c, casilla)) {
        const costeNuevo = coste[casilla] + costeDe(c.terreno[vecina]);
        if (costeNuevo < coste[vecina]) {
          coste[vecina] = costeNuevo;
          haMejorado = true;
        }
      }
    }
  }
  return coste[meta];
}

/** Mapa con una columna de muros de arriba abajo que separa el inicio de la meta. */
function mapaPartido() {
  const c = crearCuadricula(9, 5);
  for (let fila = 0; fila < c.filas; fila++) c.terreno[fila * c.columnas + 4] = 'muro';
  return { c, inicio: 0, meta: c.terreno.length - 1 };
}

const CON_TODO: Terreno[] = ['libre', 'libre', 'libre', 'barro', 'agua', 'muro'];
const SIN_PESOS: Terreno[] = ['libre', 'libre', 'muro'];

describe('algoritmos de búsqueda', () => {
  test.each([
    ['Dijkstra', dijkstra],
    ['A*', aEstrella],
  ])('%s encuentra siempre el camino de menor coste', (_nombre, buscar) => {
    const aleatorio = conSemilla(1);
    for (let i = 0; i < 300; i++) {
      const { c, inicio, meta } = mapaAlAzar(aleatorio, CON_TODO);
      const esperado = costeMinimo(c, inicio, meta, (terreno) => COSTE[terreno]);
      const { camino } = resolver(buscar(c, inicio, meta));
      if (esperado === Infinity) expect(camino).toEqual([]);
      else expect(costeCamino(c, camino)).toBe(esperado);
    }
  });

  test('BFS encuentra el camino con menos pasos cuando no hay pesos', () => {
    const aleatorio = conSemilla(2);
    for (let i = 0; i < 300; i++) {
      const { c, inicio, meta } = mapaAlAzar(aleatorio, SIN_PESOS);
      const esperado = costeMinimo(c, inicio, meta, () => 1);
      const { camino } = resolver(bfs(c, inicio, meta));
      if (esperado === Infinity) expect(camino).toEqual([]);
      else expect(camino.length - 1).toBe(esperado);
    }
  });

  test('BFS cruza el agua y Dijkstra la rodea', () => {
    // Tres filas; en la del medio hay agua entre el inicio y la meta.
    const c = crearCuadricula(5, 3);
    for (const casilla of [6, 7, 8]) c.terreno[casilla] = 'agua';
    const [inicio, meta] = [5, 9];
    const anchura = resolver(bfs(c, inicio, meta)).camino;
    const barato = resolver(dijkstra(c, inicio, meta)).camino;
    expect(anchura).toEqual([5, 6, 7, 8, 9]);
    expect(costeCamino(c, anchura)).toBe(19);
    expect(barato.length - 1).toBe(6);
    expect(costeCamino(c, barato)).toBe(6);
  });

  test('A* explora menos casillas que Dijkstra en campo abierto', () => {
    const c = crearCuadricula(20, 20);
    const [inicio, meta] = [0, c.terreno.length - 1];
    expect(resolver(aEstrella(c, inicio, meta)).exploradas).toBeLessThan(
      resolver(dijkstra(c, inicio, meta)).exploradas,
    );
  });

  describe.each(ALGORITMOS)('$nombre', ({ buscar }) => {
    test('devuelve un camino que va del inicio a la meta, casilla a casilla y sin atravesar muros', () => {
      const aleatorio = conSemilla(3);
      for (let i = 0; i < 200; i++) {
        const { c, inicio, meta } = mapaAlAzar(aleatorio, CON_TODO);
        const hayCamino = costeMinimo(c, inicio, meta, () => 1) < Infinity;
        const { camino } = resolver(buscar(c, inicio, meta));
        if (!hayCamino) {
          expect(camino).toEqual([]);
          continue;
        }
        expect(camino[0]).toBe(inicio);
        expect(camino[camino.length - 1]).toBe(meta);
        expect(new Set(camino).size).toBe(camino.length);
        for (let j = 1; j < camino.length; j++) expect(vecinas(c, camino[j - 1])).toContain(camino[j]);
      }
    });

    test('avisa cuando no hay camino', () => {
      const { c, inicio, meta } = mapaPartido();
      const { camino, exploradas } = resolver(buscar(c, inicio, meta));
      expect(camino).toEqual([]);
      // Ha explorado toda la mitad del inicio antes de rendirse.
      expect(exploradas).toBe(20);
    });
  });
});

describe('cola de prioridad', () => {
  test('saca primero la prioridad más baja y, si empatan, la última que entró', () => {
    const cola = new ColaPrioridad();
    const prioridades = [5, 1, 3, 1, 4, 3];
    prioridades.forEach((prioridad, casilla) => cola.meter(casilla, prioridad));
    const orden: number[] = [];
    while (!cola.vacia) orden.push(cola.sacar());
    expect(orden).toEqual([3, 1, 5, 2, 4, 0]);
  });
});

describe('mapas generados', () => {
  const TAMANOS = [
    [41, 23],
    [19, 25],
    [7, 5],
  ];

  /** Construye el mapa entero con el inicio y la meta en las esquinas interiores. */
  function construir(constructor: Constructor, columnas: number, filas: number, semilla: number) {
    const c = crearCuadricula(columnas, filas);
    const inicio = columnas + 1;
    const meta = c.terreno.length - columnas - 2;
    for (const _ of constructor(c, inicio, meta, conSemilla(semilla)));
    return { c, inicio, meta };
  }

  function contar(c: Cuadricula, terreno: Terreno): number {
    return c.terreno.filter((t) => t === terreno).length;
  }

  test.each(TAMANOS)(
    'el laberinto perfecto de %i × %i se puede resolver y tiene un único camino',
    (columnas, filas) => {
      for (let semilla = 1; semilla <= 25; semilla++) {
        const { c, inicio, meta } = construir(laberintoPerfecto, columnas, filas, semilla);
        expect(resolver(bfs(c, inicio, meta)).camino.length).toBeGreaterThan(0);

        // Es un árbol: todas las casillas libres están conectadas y hay una unión menos que casillas.
        const libres = contar(c, 'libre');
        const uniones =
          c.terreno.reduce(
            (total, _, casilla) => total + (c.terreno[casilla] === 'libre' ? vecinas(c, casilla).length : 0),
            0,
          ) / 2;
        expect(resolver(bfs(c, inicio, -1)).exploradas).toBe(libres);
        expect(uniones).toBe(libres - 1);
      }
    },
  );

  test.each(TAMANOS)('los muros aleatorios de %i × %i nunca cierran el paso', (columnas, filas) => {
    for (let semilla = 1; semilla <= 25; semilla++) {
      const { c, inicio, meta } = construir(murosAleatorios, columnas, filas, semilla);
      expect(resolver(bfs(c, inicio, meta)).camino.length).toBeGreaterThan(0);
      expect(contar(c, 'muro')).toBeGreaterThan(c.terreno.length * 0.15);
    }
  });

  test.each(TAMANOS)('las charcas de %i × %i dejan agua y barro, pero ningún muro', (columnas, filas) => {
    for (let semilla = 1; semilla <= 25; semilla++) {
      const { c, inicio, meta } = construir(charcas, columnas, filas, semilla);
      expect(resolver(bfs(c, inicio, meta)).camino.length).toBeGreaterThan(0);
      expect(contar(c, 'muro')).toBe(0);
      expect(c.terreno[inicio]).toBe('libre');
      expect(c.terreno[meta]).toBe('libre');
    }
  });
});
