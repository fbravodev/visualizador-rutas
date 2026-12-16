import { ALGORITMOS } from './nucleo/algoritmos';
import { type Busqueda, costeCamino } from './nucleo/busqueda';
import type { Mundo } from './mundo';

export const SIN_VER = 0;
export const EN_COLA = 1;
export const EXPLORADA = 2;

/** Grosor en píxeles del borde del mapa (el mismo que en la hoja de estilos). */
const BORDE = 1.5;

const numero = new Intl.NumberFormat('es');

/** Un mapa con su algoritmo: lleva la búsqueda paso a paso y muestra sus cifras. */
export class Panel {
  readonly raiz = document.createElement('article');
  readonly marco: HTMLElement;
  readonly lienzo: HTMLCanvasElement;
  ficha = ALGORITMOS[0];

  /** Qué sabe la búsqueda de cada casilla: SIN_VER, EN_COLA o EXPLORADA. */
  readonly estado: Uint8Array;
  /** En qué puesto se exploró cada casilla. */
  readonly orden: Uint16Array;
  /** Momento del último cambio de cada casilla, para animarlo. */
  readonly cuando: Float64Array;
  exploradas = 0;
  /** El camino encontrado: `null` mientras la búsqueda no acaba y vacío si no hay ninguno. */
  camino: number[] | null = null;
  cuandoCamino = 0;
  coste = 0;
  private busqueda: Busqueda | null = null;

  constructor(indice: number, casillas: number, alElegir: () => void) {
    this.estado = new Uint8Array(casillas);
    this.orden = new Uint16Array(casillas);
    this.cuando = new Float64Array(casillas);

    const opciones = ALGORITMOS.map(
      (ficha) =>
        `<label class="opcion"><input type="radio" name="algoritmo-${indice}" value="${ficha.id}" /><span>${ficha.nombre}</span></label>`,
    );
    this.raiz.className = 'panel';
    this.raiz.innerHTML = `
      <div class="panel__marco">
        <canvas class="mapa" tabindex="0" role="application"
          aria-label="Mapa. Flechas para mover el cursor, Intro para pintar o borrar, I y M para llevar el inicio y la meta al cursor."></canvas>
      </div>
      <div class="ficha">
        <div class="ficha__algoritmos" role="radiogroup" aria-label="Algoritmo">${opciones.join('')}</div>
        <div class="ficha__texto">
          <h2></h2>
          <p class="garantia"></p>
          <p class="explicacion"></p>
        </div>
        <dl class="cifras">
          <div><dt>Casillas exploradas</dt><dd data-cifra="exploradas"></dd></div>
          <div><dt>Pasos del camino</dt><dd data-cifra="pasos"></dd></div>
          <div><dt>Coste del camino</dt><dd data-cifra="coste"></dd></div>
        </dl>
        <p class="aviso" role="status" hidden>
          No hay camino. La meta ha quedado encerrada: borra algún muro o muévela.
        </p>
      </div>`;
    this.marco = this.raiz.querySelector('.panel__marco')!;
    this.lienzo = this.raiz.querySelector('canvas')!;
    this.raiz.querySelector('.ficha__algoritmos')!.addEventListener('change', (evento) => {
      this.elegir((evento.target as HTMLInputElement).value);
      alElegir();
    });
  }

  get terminada(): boolean {
    return this.camino !== null;
  }

  elegir(id: string): void {
    this.ficha = ALGORITMOS.find((ficha) => ficha.id === id)!;
    this.raiz.querySelector<HTMLInputElement>(`input[value="${id}"]`)!.checked = true;
    this.raiz.querySelector('h2')!.textContent = this.ficha.nombreLargo;
    const garantia = this.raiz.querySelector<HTMLElement>('.garantia')!;
    garantia.textContent = this.ficha.garantia;
    garantia.dataset.optimo = String(this.ficha.optimo);
    this.raiz.querySelector('.explicacion')!.textContent = this.ficha.explicacion;
  }

  /** Ajusta el lienzo al ancho disponible con casillas de un número entero de píxeles reales. */
  ajustar(mundo: Mundo): void {
    const lado = Math.floor(((this.marco.clientWidth - 2 * BORDE) * devicePixelRatio) / mundo.c.columnas);
    if (lado < 1) return;
    this.lienzo.width = lado * mundo.c.columnas;
    this.lienzo.height = lado * mundo.c.filas;
    this.lienzo.style.width = `${this.lienzo.width / devicePixelRatio}px`;
    // La ficha, cuando va debajo del mapa, mide lo mismo que él.
    this.raiz.style.setProperty('--ancho-mapa', this.lienzo.style.width);
  }

  limpiar(): void {
    this.busqueda = null;
    this.estado.fill(SIN_VER);
    this.exploradas = 0;
    this.camino = null;
  }

  empezar(mundo: Mundo): void {
    this.limpiar();
    this.busqueda = this.ficha.buscar(mundo.c, mundo.inicio, mundo.meta);
  }

  /** Avanza la búsqueda un paso. `instante` fecha los cambios para animarlos. */
  paso(mundo: Mundo, instante: number): void {
    const { done, value } = this.busqueda!.next();
    if (done) {
      this.camino = value;
      this.cuandoCamino = instante;
      this.coste = costeCamino(mundo.c, value);
      return;
    }
    this.estado[value.explorada] = EXPLORADA;
    this.orden[value.explorada] = this.exploradas++;
    this.cuando[value.explorada] = instante;
    for (const casilla of value.frontera) {
      if (this.estado[casilla] !== SIN_VER) continue;
      this.estado[casilla] = EN_COLA;
      this.cuando[casilla] = instante;
    }
  }

  /** Hace la búsqueda entera de golpe, sin animación. */
  resolver(mundo: Mundo): void {
    this.empezar(mundo);
    while (!this.terminada) this.paso(mundo, -Infinity);
  }

  mostrarCifras(): void {
    const hayCamino = this.terminada && this.camino!.length > 0;
    this.cifra('exploradas', this.exploradas);
    this.cifra('pasos', hayCamino ? this.camino!.length - 1 : null);
    this.cifra('coste', hayCamino ? this.coste : null);
    this.raiz.querySelector<HTMLElement>('.aviso')!.hidden = !this.terminada || hayCamino;
  }

  private cifra(nombre: string, valor: number | null): void {
    this.raiz.querySelector(`[data-cifra="${nombre}"]`)!.textContent = valor === null ? '–' : numero.format(valor);
  }
}
