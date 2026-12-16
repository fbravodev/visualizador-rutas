import '@fontsource/overpass/latin-400.css';
import '@fontsource/overpass/latin-600.css';
import '@fontsource/overpass/latin-800.css';
import './estilos.css';
import { ponerIconos } from './iconos';

import { leerColores } from './colores';
import { dibujar } from './dibujo';
import { conectarEdicion } from './edicion';
import { ahora, sinMovimiento } from './movimiento';
import { crearMundo, mapaInicial, vaciar } from './mundo';
import { ALGORITMOS } from './nucleo/algoritmos';
import type { Terreno } from './nucleo/cuadricula';
import { charcas, type Construccion, type Constructor, laberintoPerfecto, murosAleatorios } from './nucleo/laberintos';
import { Panel } from './panel';

/** Pasos por segundo de cada posición del control de velocidad. */
const VELOCIDADES = [4, 15, 50, 160, 500];
/** Pasos por segundo a los que se construyen los mapas generados. */
const VELOCIDAD_CONSTRUCCION = 250;
/** Tiempo que se sigue pintando tras el último cambio, para que acaben las animaciones. */
const COLETILLA = 1200;

const CONSTRUCTORES: Record<string, Constructor> = {
  laberinto: laberintoPerfecto,
  muros: murosAleatorios,
  charcas,
};

const TEXTO_INICIAR = { reposo: 'Iniciar', buscando: 'Pausar', pausa: 'Continuar', terminada: 'Repetir' };

const porId = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const botonIniciar = porId<HTMLButtonElement>('iniciar');
const botonPaso = porId<HTMLButtonElement>('paso');
const botonLimpiar = porId<HTMLButtonElement>('limpiar-camino');
const botonTema = porId<HTMLButtonElement>('tema');
const velocidad = porId<HTMLInputElement>('velocidad');
const comparar = porId<HTMLInputElement>('comparar');
const zonaPaneles = porId('paneles');
const veredicto = porId('veredicto');

const mundo = crearMundo();
const paneles = [0, 1].map((indice) => new Panel(indice, mundo.c.terreno.length, alCambiar));
let colores = leerColores();
let fase: keyof typeof TEXTO_INICIAR = 'reposo';
let construccion: Construccion | null = null;

/** Los paneles que se ven: uno, o los dos al comparar. */
function activos(): Panel[] {
  return comparar.checked ? paneles : [paneles[0]];
}

// ── Búsqueda ───────────────────────────────────────────────────────────────

function iniciarOPausar(): void {
  if (fase === 'buscando') {
    fase = 'pausa';
  } else {
    if (fase !== 'pausa') empezar();
    fase = 'buscando';
  }
  refrescar();
}

function unPaso(): void {
  if (fase === 'terminada') return;
  if (fase === 'reposo') empezar();
  fase = 'pausa';
  avanzar();
  refrescar();
}

function empezar(): void {
  terminarConstruccion();
  for (const panel of activos()) panel.empezar(mundo);
}

/** Da un paso en cada panel que no haya terminado. */
function avanzar(): void {
  for (const panel of activos()) {
    if (!panel.terminada) panel.paso(mundo, ahora());
  }
  if (activos().every((panel) => panel.terminada)) fase = 'terminada';
}

function limpiarCamino(): void {
  fase = 'reposo';
  for (const panel of paneles) panel.limpiar();
  refrescar();
}

/**
 * Ha cambiado el mapa, un algoritmo o el modo comparar. Si había un resultado en pantalla
 * se recalcula al instante; si la búsqueda estaba a medias, se descarta.
 */
function alCambiar(): void {
  terminarConstruccion();
  if (fase === 'terminada') {
    for (const panel of activos()) panel.resolver(mundo);
  } else if (fase !== 'reposo') {
    limpiarCamino();
  }
  refrescar();
}

// ── Mapas generados ────────────────────────────────────────────────────────

function generar(constructor: Constructor): void {
  terminarConstruccion();
  limpiarCamino();
  if (constructor === laberintoPerfecto) {
    // El laberinto necesita el inicio y la meta en columna y fila impares: van a las esquinas.
    mundo.inicio = mundo.c.columnas + 1;
    mundo.meta = mundo.c.terreno.length - mundo.c.columnas - 2;
  }
  construccion = constructor(mundo.c, mundo.inicio, mundo.meta, Math.random);
  if (sinMovimiento()) terminarConstruccion();
  pedirDibujo();
}

function pasoDeConstruccion(): void {
  const { done, value } = construccion!.next();
  if (done) {
    construccion = null;
    return;
  }
  // El primer paso cambia el mapa entero: eso no se anima.
  const instante = value.length === mundo.c.terreno.length ? -Infinity : ahora();
  for (const casilla of value) mundo.cuandoTerreno[casilla] = instante;
}

function terminarConstruccion(): void {
  while (construccion) pasoDeConstruccion();
}

// ── Pantalla ───────────────────────────────────────────────────────────────

function refrescar(): void {
  botonIniciar.dataset.fase = fase;
  porId('iniciar-texto').textContent = TEXTO_INICIAR[fase];
  botonPaso.disabled = fase === 'terminada';
  botonLimpiar.disabled = fase === 'reposo';
  paneles[1].raiz.hidden = !comparar.checked;
  zonaPaneles.classList.toggle('paneles--dos', comparar.checked);
  for (const panel of activos()) panel.mostrarCifras();
  veredicto.textContent = comparar.checked && fase === 'terminada' ? compararResultados(paneles[0], paneles[1]) : '';
  pedirDibujo();
}

/** Una o dos frases que resumen quién gana al comparar. */
function compararResultados(a: Panel, b: Panel): string {
  if (a.camino!.length === 0) return '';
  const [barato, caro] = a.coste <= b.coste ? [a, b] : [b, a];
  const [rapido, lento] = a.exploradas <= b.exploradas ? [a, b] : [b, a];
  const sobreElCoste =
    barato.coste === caro.coste
      ? `Los dos caminos cuestan lo mismo (${barato.coste}).`
      : `${barato.ficha.nombre} encuentra un camino más barato: cuesta ${barato.coste} y el de ${caro.ficha.nombre}, ${caro.coste}.`;
  const sobreLoExplorado =
    rapido.exploradas === lento.exploradas
      ? `Los dos exploran ${rapido.exploradas} casillas.`
      : `${rapido.ficha.nombre} explora ${rapido.exploradas} casillas y ${lento.ficha.nombre}, ${lento.exploradas}.`;
  return `${sobreElCoste} ${sobreLoExplorado}`;
}

let pintando = false;
let pintarHasta = 0;
let cuadroAnterior = 0;
let pasosPendientes = 0;
let construccionPendiente = 0;

/** Pone en marcha el bucle de pintado si estaba parado. Se para solo cuando no queda nada que animar. */
function pedirDibujo(): void {
  pintarHasta = performance.now() + COLETILLA;
  if (pintando) return;
  pintando = true;
  cuadroAnterior = performance.now();
  requestAnimationFrame(cuadro);
}

function cuadro(instante: number): void {
  const segundos = Math.max(0, Math.min(instante - cuadroAnterior, 100)) / 1000;
  cuadroAnterior = instante;

  if (construccion) {
    construccionPendiente += segundos * VELOCIDAD_CONSTRUCCION;
    for (; construccion && construccionPendiente >= 1; construccionPendiente--) pasoDeConstruccion();
  }
  if (fase === 'buscando') {
    pasosPendientes += segundos * VELOCIDADES[velocidad.valueAsNumber - 1];
    for (; fase === 'buscando' && pasosPendientes >= 1; pasosPendientes--) avanzar();
    refrescar();
  }
  for (const panel of activos()) dibujar(panel, mundo, colores, instante);

  if (construccion || fase === 'buscando' || instante < pintarHasta) requestAnimationFrame(cuadro);
  else pintando = false;
}

function ponerTema(tema: string): void {
  document.documentElement.dataset.tema = tema;
  botonTema.title = tema === 'oscuro' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro';
  botonTema.setAttribute('aria-label', botonTema.title);
  colores = leerColores();
  pedirDibujo();
}

// ── Conexiones ─────────────────────────────────────────────────────────────

for (const panel of paneles) {
  zonaPaneles.append(panel.raiz);
  conectarEdicion(panel.lienzo, mundo, {
    pincel: () => document.querySelector<HTMLInputElement>('input[name="pincel"]:checked')!.value as Terreno,
    alEditar: alCambiar,
    alMoverCursor: pedirDibujo,
  });
  panel.lienzo.addEventListener('focus', pedirDibujo);
  panel.lienzo.addEventListener('blur', pedirDibujo);
  new ResizeObserver(() => {
    panel.ajustar(mundo);
    pedirDibujo();
  }).observe(panel.marco);
}

botonIniciar.addEventListener('click', iniciarOPausar);
botonPaso.addEventListener('click', unPaso);
botonLimpiar.addEventListener('click', limpiarCamino);
comparar.addEventListener('change', alCambiar);
porId('limpiar-todo').addEventListener('click', () => {
  terminarConstruccion();
  vaciar(mundo);
  limpiarCamino();
});
for (const boton of document.querySelectorAll<HTMLElement>('[data-mapa]')) {
  boton.addEventListener('click', () => generar(CONSTRUCTORES[boton.dataset.mapa!]));
}
botonTema.addEventListener('click', () => {
  const tema = document.documentElement.dataset.tema === 'oscuro' ? 'claro' : 'oscuro';
  localStorage.setItem('tema', tema);
  ponerTema(tema);
});

document.addEventListener('keydown', (evento) => {
  if (evento.ctrlKey || evento.metaKey || evento.altKey) return;
  const tecla = evento.key.toLowerCase();
  const enUnControl = (evento.target as Element).closest('button, input, summary, a') !== null;

  if (tecla === ' ' && !enUnControl) {
    evento.preventDefault();
    iniciarOPausar();
  } else if (tecla === 's') {
    unPaso();
  } else if (tecla === 'c') {
    limpiarCamino();
  } else if (ALGORITMOS[Number(tecla) - 1]) {
    paneles[0].elegir(ALGORITMOS[Number(tecla) - 1].id);
    alCambiar();
  }
});

// ── Arranque ───────────────────────────────────────────────────────────────

mapaInicial(mundo);
paneles[0].elegir('a-estrella');
paneles[1].elegir('bfs');
ponerIconos();
ponerTema(document.documentElement.dataset.tema!);
refrescar();
// La primera búsqueda arranca sola, para que se vea de qué va esto nada más abrir la página.
if (!sinMovimiento()) iniciarOPausar();
