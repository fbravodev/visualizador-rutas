import { bfs } from './bfs';
import { resolver } from './busqueda';
import type { Cuadricula } from './cuadricula';

/** Devuelve un número al azar entre 0 y 1, como `Math.random`. */
export type Aleatorio = () => number;

/**
 * Un mapa a medio construir. Va cambiando la cuadrícula y en cada paso
 * entrega las casillas que acaba de tocar.
 */
export type Construccion = Generator<number[], void>;

export type Constructor = (c: Cuadricula, inicio: number, meta: number, aleatorio: Aleatorio) => Construccion;

/**
 * Laberinto perfecto (backtracking recursivo): entre dos casillas libres hay un único camino.
 * Parte de un bloque macizo y excava pasillos saltando de dos en dos casillas; cuando se queda
 * sin salida, vuelve atrás. Necesita columnas y filas impares, y que el inicio y la meta estén
 * en columna y fila impares.
 */
export function* laberintoPerfecto(c: Cuadricula, inicio: number, _meta: number, aleatorio: Aleatorio): Construccion {
  c.terreno.fill('muro');
  c.terreno[inicio] = 'libre';
  yield todas(c);

  const pila = [inicio];
  while (pila.length > 0) {
    const actual = pila[pila.length - 1];
    const salidas = saltos(c, actual).filter((salto) => c.terreno[salto.destino] === 'muro');
    if (salidas.length === 0) {
      pila.pop();
      continue;
    }
    const { pared, destino } = salidas[Math.floor(aleatorio() * salidas.length)];
    c.terreno[pared] = 'libre';
    c.terreno[destino] = 'libre';
    pila.push(destino);
    yield [pared, destino];
  }
}

/** Muros sueltos en tres de cada diez casillas, sin llegar nunca a cerrar el paso a la meta. */
export function* murosAleatorios(c: Cuadricula, inicio: number, meta: number, aleatorio: Aleatorio): Construccion {
  c.terreno.fill('libre');
  yield todas(c);

  const candidatas = barajar(todas(c), aleatorio).slice(0, Math.round(c.terreno.length * 0.3));
  for (const casilla of candidatas) {
    if (casilla === inicio || casilla === meta) continue;
    c.terreno[casilla] = 'muro';
    if (resolver(bfs(c, inicio, meta)).camino.length === 0) {
      c.terreno[casilla] = 'libre';
      continue;
    }
    yield [casilla];
  }
}

/** Charcas de agua rodeadas de barro, sin muros: para ver qué algoritmos miran el coste. */
export function* charcas(c: Cuadricula, inicio: number, meta: number, aleatorio: Aleatorio): Construccion {
  c.terreno.fill('libre');
  yield todas(c);

  const cuantas = Math.round(c.terreno.length / 110);
  for (let i = 0; i < cuantas; i++) {
    const centroColumna = aleatorio() * c.columnas;
    const centroFila = aleatorio() * c.filas;
    const radio = 1.5 + aleatorio() * 2;
    const tocadas: number[] = [];
    for (const casilla of todas(c)) {
      if (casilla === inicio || casilla === meta || c.terreno[casilla] === 'agua') continue;
      const lejos = Math.hypot((casilla % c.columnas) - centroColumna, Math.floor(casilla / c.columnas) - centroFila);
      if (lejos > radio + 1.5) continue;
      c.terreno[casilla] = lejos <= radio ? 'agua' : 'barro';
      tocadas.push(casilla);
    }
    yield tocadas;
  }
}

function todas(c: Cuadricula): number[] {
  return c.terreno.map((_, casilla) => casilla);
}

/** Casillas a dos de distancia (sin salirse del borde) y la pared que queda en medio. */
function saltos(c: Cuadricula, casilla: number): { pared: number; destino: number }[] {
  const columna = casilla % c.columnas;
  const fila = Math.floor(casilla / c.columnas);
  const lista: { pared: number; destino: number }[] = [];
  if (fila > 2) lista.push({ pared: casilla - c.columnas, destino: casilla - 2 * c.columnas });
  if (columna < c.columnas - 3) lista.push({ pared: casilla + 1, destino: casilla + 2 });
  if (fila < c.filas - 3) lista.push({ pared: casilla + c.columnas, destino: casilla + 2 * c.columnas });
  if (columna > 2) lista.push({ pared: casilla - 1, destino: casilla - 2 });
  return lista;
}

/** Desordena una lista (Fisher-Yates). */
function barajar(lista: number[], aleatorio: Aleatorio): number[] {
  for (let i = lista.length - 1; i > 0; i--) {
    const j = Math.floor(aleatorio() * (i + 1));
    [lista[i], lista[j]] = [lista[j], lista[i]];
  }
  return lista;
}
