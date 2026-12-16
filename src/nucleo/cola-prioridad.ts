interface Entrada {
  casilla: number;
  prioridad: number;
  turno: number;
}

/**
 * Cola que devuelve siempre la casilla de menor prioridad (montículo binario).
 * Si dos empatan, sale antes la que entró más tarde.
 */
export class ColaPrioridad {
  private entradas: Entrada[] = [];
  private turno = 0;

  get vacia(): boolean {
    return this.entradas.length === 0;
  }

  meter(casilla: number, prioridad: number): void {
    const entradas = this.entradas;
    entradas.push({ casilla, prioridad, turno: this.turno++ });
    let hija = entradas.length - 1;
    while (hija > 0) {
      const madre = (hija - 1) >> 1;
      if (!this.vaAntes(hija, madre)) break;
      [entradas[hija], entradas[madre]] = [entradas[madre], entradas[hija]];
      hija = madre;
    }
  }

  sacar(): number {
    const entradas = this.entradas;
    const primera = entradas[0];
    const ultima = entradas.pop()!;
    if (entradas.length > 0) {
      entradas[0] = ultima;
      let madre = 0;
      for (;;) {
        let menor = madre;
        for (const hija of [2 * madre + 1, 2 * madre + 2]) {
          if (hija < entradas.length && this.vaAntes(hija, menor)) menor = hija;
        }
        if (menor === madre) break;
        [entradas[madre], entradas[menor]] = [entradas[menor], entradas[madre]];
        madre = menor;
      }
    }
    return primera.casilla;
  }

  private vaAntes(i: number, j: number): boolean {
    const a = this.entradas[i];
    const b = this.entradas[j];
    return a.prioridad < b.prioridad || (a.prioridad === b.prioridad && a.turno > b.turno);
  }
}
