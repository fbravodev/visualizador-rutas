const reducir = matchMedia('(prefers-reduced-motion: reduce)');

/** Si la persona ha pedido en su sistema que se reduzca el movimiento. */
export function sinMovimiento(): boolean {
  return reducir.matches;
}

/**
 * Momento con el que se fecha un cambio para animarlo. Con «reducir movimiento»
 * devuelve uno tan antiguo que la animación se da por terminada.
 */
export function ahora(): number {
  return reducir.matches ? -Infinity : performance.now();
}
