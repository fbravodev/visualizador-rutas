/** Colores con los que se pinta el mapa. Salen de las variables CSS del tema activo. */
export interface Colores {
  tinta: string;
  fondo: string;
  linea: string;
  muro: string;
  barro: string;
  barroExplorado: string;
  barroTrazo: string;
  agua: string;
  aguaExplorada: string;
  aguaTrazo: string;
  /** Degradado de las casillas exploradas, de la primera a la última. */
  exploradas: string[];
  cola: string;
  ruta: string;
}

const TONOS = 24;

export function leerColores(): Colores {
  const estilo = getComputedStyle(document.documentElement);
  const leer = (nombre: string) => estilo.getPropertyValue(`--${nombre}`).trim();
  const [primera, ultima] = [leer('mapa-explorada-a'), leer('mapa-explorada-b')];
  return {
    tinta: leer('tinta'),
    fondo: leer('mapa-fondo'),
    linea: leer('mapa-linea'),
    muro: leer('mapa-muro'),
    barro: leer('mapa-barro'),
    barroExplorado: leer('mapa-barro-explorado'),
    barroTrazo: leer('mapa-barro-trazo'),
    agua: leer('mapa-agua'),
    aguaExplorada: leer('mapa-agua-explorada'),
    aguaTrazo: leer('mapa-agua-trazo'),
    exploradas: Array.from({ length: TONOS }, (_, i) => mezclar(primera, ultima, i / (TONOS - 1))),
    cola: leer('mapa-cola'),
    ruta: leer('ruta'),
  };
}

/** Color intermedio entre dos colores `#rrggbb`: `parte` 0 da el primero y 1 el segundo. */
function mezclar(a: string, b: string, parte: number): string {
  const canal = (inicio: number) => {
    const [desde, hasta] = [a, b].map((color) => parseInt(color.slice(inicio, inicio + 2), 16));
    return Math.round(desde + (hasta - desde) * parte);
  };
  return `rgb(${canal(1)} ${canal(3)} ${canal(5)})`;
}
