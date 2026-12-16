import { ALGORITMOS } from './nucleo/algoritmos';
import { type Busqueda, costeCamino } from './nucleo/busqueda';
import type { Mundo } from './mundo';

export const SIN_VER = 0;
export const EN_COLA = 1;
export const EXPLORADA = 2;

/** Grosor en píxeles del borde del mapa (el mismo que en la hoja de estilos). */
const BORDE = 1.5;

const numero = new Intl.NumberFormat('es');

/** «1 paso», «12 pasos»: la cifra resaltada y la palabra en singular o plural. */
function cuenta(cantidad: number, singular: string, plural: string): string {
  return `<strong>${numero.format(cantidad)}</strong> ${cantidad === 1 ? singular : plural}`;
}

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
  enCola = 0;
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
      (ficha) => `
        <label class="algoritmo" data-optimo="${ficha.optimo}">
          <input type="radio" name="algoritmo-${indice}" value="${ficha.id}" />
          <span class="algoritmo__nombre">${ficha.nombre}</span>
          <span class="algoritmo__nota">${ficha.nota}</span>
        </label>`,
    );
    this.raiz.className = 'panel';
    this.raiz.innerHTML = `
      <fieldset class="algoritmos">
        <legend class="oculto">Algoritmo</legend>
        ${opciones.join('')}
      </fieldset>
      <div class="panel__marco">
        <canvas class="mapa" tabindex="0" role="application"
          aria-label="Mapa. Flechas para mover el cursor, Intro para pintar o borrar, I y M para llevar la salida y la meta al cursor."></canvas>
      </div>
      <div class="lectura">
        <p><i class="muestra muestra--explorada"></i><span data-lectura="exploradas"></span></p>
        <p><i class="muestra muestra--cola"></i><span data-lectura="cola"></span></p>
        <p class="lectura__camino" role="status">
          <svg class="muestra muestra--camino" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 18h8V6h10" /></svg>
          <span data-lectura="camino"></span>
        </p>
      </div>
      <div class="ficha">
        <h2></h2>
        <p class="garantia"></p>
        <p class="explicacion"></p>
      </div>`;
    this.marco = this.raiz.querySelector('.panel__marco')!;
    this.lienzo = this.raiz.querySelector('canvas')!;
    this.raiz.querySelector('.algoritmos')!.addEventListener('change', (evento) => {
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
  }

  limpiar(): void {
    this.busqueda = null;
    this.estado.fill(SIN_VER);
    this.exploradas = 0;
    this.enCola = 0;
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
    if (this.estado[value.explorada] === EN_COLA) this.enCola--;
    this.estado[value.explorada] = EXPLORADA;
    this.orden[value.explorada] = this.exploradas++;
    this.cuando[value.explorada] = instante;
    for (const casilla of value.frontera) {
      if (this.estado[casilla] !== SIN_VER) continue;
      this.estado[casilla] = EN_COLA;
      this.cuando[casilla] = instante;
      this.enCola++;
    }
  }

  /** Hace la búsqueda entera de golpe, sin animación. */
  resolver(mundo: Mundo): void {
    this.empezar(mundo);
    while (!this.terminada) this.paso(mundo, -Infinity);
  }

  mostrarCifras(): void {
    this.leer('exploradas', cuenta(this.exploradas, 'casilla explorada', 'casillas exploradas'));
    this.leer('cola', cuenta(this.enCola, 'casilla en cola', 'casillas en cola'));

    const linea = this.raiz.querySelector<HTMLElement>('.lectura__camino')!;
    if (this.camino === null) {
      linea.dataset.estado = 'espera';
      this.leer('camino', this.busqueda ? 'Buscando la meta…' : 'El camino aparece al llegar a la meta');
    } else if (this.camino.length === 0) {
      linea.dataset.estado = 'ninguno';
      this.leer('camino', '<strong>No hay camino.</strong> La meta ha quedado encerrada: borra algún muro o muévela.');
    } else {
      linea.dataset.estado = 'encontrado';
      const pasos = cuenta(this.camino.length - 1, 'paso', 'pasos');
      this.leer('camino', `${pasos}, coste <strong>${numero.format(this.coste)}</strong>`);
    }
  }

  private leer(nombre: string, html: string): void {
    this.raiz.querySelector(`[data-lectura="${nombre}"]`)!.innerHTML = html;
  }
}
