import type { Colores } from './colores';
import type { Mundo } from './mundo';
import { EN_COLA, EXPLORADA, type Panel } from './panel';

/** Milisegundos que tarda una casilla en «brotar» cuando cambia. */
const BROTE = 260;
/** Milisegundos que tarda en trazarse cada tramo del camino, y el máximo para el camino entero. */
const TRAMO = 25;
const TRAZADO_MAXIMO = 900;

/** Pinta el mapa de un panel tal como está en el instante `ahora`. */
export function dibujar(panel: Panel, mundo: Mundo, colores: Colores, ahora: number): void {
  const { c } = mundo;
  const ctx = panel.lienzo.getContext('2d')!;
  const lado = panel.lienzo.width / c.columnas;
  const raya = Math.max(1, Math.round(lado / 24));
  const interior = lado - raya;
  // El degradado va de la primera casilla explorada a la última: así se ve por dónde avanza la búsqueda.
  const tonoPorPuesto = (colores.exploradas.length - 1) / Math.max(1, panel.exploradas - 1);

  /** Cuadrado centrado en la casilla que empieza en (x, y), a la escala indicada. */
  const cuadrado = (x: number, y: number, tamano: number, escala: number, color: string) => {
    const margen = (tamano * (1 - escala)) / 2;
    ctx.fillStyle = color;
    ctx.fillRect(x + margen, y + margen, tamano * escala, tamano * escala);
  };

  ctx.fillStyle = colores.linea;
  ctx.fillRect(0, 0, panel.lienzo.width, panel.lienzo.height);

  for (let casilla = 0; casilla < c.terreno.length; casilla++) {
    const x = (casilla % c.columnas) * lado;
    const y = Math.floor(casilla / c.columnas) * lado;
    const terreno = c.terreno[casilla];
    const explorada = panel.estado[casilla] === EXPLORADA;
    const broteTerreno = brote(ahora - mundo.cuandoTerreno[casilla]);
    const broteBusqueda = brote(ahora - panel.cuando[casilla]);

    cuadrado(x, y, interior, 1, colores.fondo);
    if (terreno === 'muro') {
      // Los muros ocupan también la raya, para que los que se tocan formen un bloque.
      cuadrado(x, y, lado, broteTerreno, colores.muro);
      continue;
    }
    if (terreno !== 'libre') cuadrado(x, y, interior, broteTerreno, colores[terreno]);
    if (explorada) {
      const tono = Math.round(panel.orden[casilla] * tonoPorPuesto);
      const color = { libre: colores.exploradas[tono], barro: colores.barroExplorado, agua: colores.aguaExplorada }[
        terreno
      ];
      cuadrado(x, y, interior, broteBusqueda, color);
    }
    if (panel.estado[casilla] === EN_COLA) cuadrado(x, y, interior, 0.4 * broteBusqueda, colores.cola);
    else if (terreno === 'barro') motas(ctx, x, y, lado, colores.barroTrazo);
    else if (terreno === 'agua') ondas(ctx, x, y, lado, colores.aguaTrazo);
  }

  const centro = (casilla: number): [number, number] => [
    (casilla % c.columnas) * lado + interior / 2,
    Math.floor(casilla / c.columnas) * lado + interior / 2,
  ];

  if (panel.camino) trazarCamino(ctx, panel.camino.map(centro), lado, colores, ahora - panel.cuandoCamino);

  ctx.lineJoin = 'round';
  ctx.lineWidth = Math.max(2, lado * 0.1);
  ctx.strokeStyle = colores.ruta;
  ctx.fillStyle = colores.fondo;
  triangulo(ctx, ...centro(mundo.inicio), lado * 0.42);
  circulo(ctx, ...centro(mundo.meta), lado * 0.38);
  circulo(ctx, ...centro(mundo.meta), lado * 0.18);

  if (panel.lienzo.matches(':focus-visible')) {
    const [x, y] = centro(mundo.cursor);
    ctx.strokeStyle = colores.tinta;
    ctx.strokeRect(x - interior / 2, y - interior / 2, interior, interior);
  }
}

/** Escala de una casilla que cambió hace `transcurrido` ms: crece de 0,3 a 1 pasándose un poco. */
function brote(transcurrido: number): number {
  const falta = parte(transcurrido, BROTE) - 1;
  return 1 + 0.7 * (2.2 * falta ** 3 + 1.2 * falta ** 2);
}

/** Qué parte de una animación de `duracion` ms se ha completado, entre 0 y 1. */
function parte(transcurrido: number, duracion: number): number {
  return Math.min(1, Math.max(0, transcurrido / duracion));
}

/** Línea del camino, que se va trazando desde el inicio. */
function trazarCamino(
  ctx: CanvasRenderingContext2D,
  puntos: [number, number][],
  lado: number,
  colores: Colores,
  transcurrido: number,
): void {
  if (puntos.length < 2) return;
  const tramos = puntos.length - 1;
  const visibles = tramos * parte(transcurrido, Math.min(TRAZADO_MAXIMO, tramos * TRAMO));
  const enteros = Math.floor(visibles);

  ctx.beginPath();
  ctx.moveTo(...puntos[0]);
  for (let i = 1; i <= enteros; i++) ctx.lineTo(...puntos[i]);
  if (enteros < tramos) {
    const [desde, hasta] = [puntos[enteros], puntos[enteros + 1]];
    const resto = visibles - enteros;
    ctx.lineTo(desde[0] + (hasta[0] - desde[0]) * resto, desde[1] + (hasta[1] - desde[1]) * resto);
  }

  // Primero un halo del color del papel, para que la línea se lea sobre cualquier terreno.
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.globalAlpha = 0.6;
  ctx.strokeStyle = colores.fondo;
  ctx.lineWidth = lado * 0.44;
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = colores.ruta;
  ctx.lineWidth = lado * 0.2;
  ctx.stroke();
}

function triangulo(ctx: CanvasRenderingContext2D, x: number, y: number, radio: number): void {
  ctx.beginPath();
  ctx.moveTo(x, y - radio);
  ctx.lineTo(x + radio * 0.87, y + radio * 0.6);
  ctx.lineTo(x - radio * 0.87, y + radio * 0.6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

function circulo(ctx: CanvasRenderingContext2D, x: number, y: number, radio: number): void {
  ctx.beginPath();
  ctx.arc(x, y, radio, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

/** Tres motas: la marca del barro. */
function motas(ctx: CanvasRenderingContext2D, x: number, y: number, lado: number, color: string): void {
  ctx.fillStyle = color;
  for (const [px, py] of [
    [0.28, 0.32],
    [0.66, 0.44],
    [0.4, 0.72],
  ]) {
    ctx.beginPath();
    ctx.arc(x + px * lado, y + py * lado, lado * 0.055, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Dos rayas cortas: la marca del agua. */
function ondas(ctx: CanvasRenderingContext2D, x: number, y: number, lado: number, color: string): void {
  ctx.fillStyle = color;
  const grosor = Math.max(1, Math.round(lado * 0.07));
  ctx.fillRect(Math.round(x + lado * 0.16), Math.round(y + lado * 0.34), Math.round(lado * 0.36), grosor);
  ctx.fillRect(Math.round(x + lado * 0.44), Math.round(y + lado * 0.6), Math.round(lado * 0.36), grosor);
}
