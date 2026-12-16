# Rumbo

Visualizador web de algoritmos de búsqueda de rutas. Dibujas un mapa con muros, barro y agua, eliges un algoritmo y ves paso a paso por dónde busca y qué camino acaba encontrando.

**Pruébalo:** [fbravodev.github.io/visualizador-rutas](https://fbravodev.github.io/visualizador-rutas/)

![A* y BFS buscando el mismo camino, lado a lado](docs/demo.gif)

## Qué se puede hacer

- **Dibujar el mapa** arrastrando: muros, barro (entrar cuesta 3) y agua (cuesta 6). Una casilla normal cuesta 1.
- **Mover el inicio y la meta** arrastrándolos. Si ya había un resultado en pantalla, se recalcula al instante mientras los mueves.
- **Ver la búsqueda** a la velocidad que quieras, pausarla o avanzarla de paso en paso.
- **Comparar dos algoritmos** sobre el mismo mapa, lado a lado y con sus cifras: casillas exploradas, pasos y coste del camino.
- **Generar mapas**: un laberinto perfecto, muros al azar o charcas de agua y barro.
- Funciona con ratón, con el dedo y con teclado; tiene tema claro y oscuro y respeta la opción del sistema de reducir el movimiento.

| Tema claro                                                  | Tema oscuro                                            | Móvil                                        |
| ----------------------------------------------------------- | ------------------------------------------------------ | -------------------------------------------- |
| ![Laberinto resuelto en tema claro](docs/captura-clara.png) | ![Comparación en tema oscuro](docs/captura-oscura.png) | ![Vista en un móvil](docs/captura-movil.png) |

## Los algoritmos

| Algoritmo             | Cómo busca                                                    | ¿Encuentra el mejor camino?                          |
| --------------------- | ------------------------------------------------------------- | ---------------------------------------------------- |
| **BFS** (anchura)     | En ondas: primero lo que está a un paso, luego a dos…         | El de menos pasos, pero no mira el coste del terreno |
| **DFS** (profundidad) | Sigue un camino hasta el final y solo entonces vuelve atrás   | No                                                   |
| **Dijkstra**          | Siempre por la casilla más barata de alcanzar desde el inicio | Sí, el de menor coste                                |
| **A\***               | Como Dijkstra, sumando lo que falta como mínimo hasta la meta | Sí, y explorando mucho menos                         |
| **Voraz**             | Siempre hacia la casilla que parece más cerca de la meta      | No                                                   |

Cosas que se ven enseguida al probarlo:

- Con una charca en medio, **BFS la cruza** y **Dijkstra la rodea**: BFS da menos pasos, pero su camino cuesta más.
- **A\*** y **Dijkstra** llegan al mismo coste, pero A\* explora una fracción de las casillas.
- La búsqueda **voraz** va directa a la meta y se mete en el primer callejón que encuentra.
- En un laberinto, **DFS** da con una salida larguísima cuando había otra mucho más corta.

## Probarlo en local

Hace falta [Node](https://nodejs.org) 22 o superior y [pnpm](https://pnpm.io).

```bash
pnpm install
pnpm dev
```

Otros comandos:

```bash
pnpm test    # pruebas de los algoritmos
pnpm build   # comprueba los tipos y genera el sitio en dist/
```

El sitio generado es estático y usa rutas relativas, así que se puede servir desde cualquier carpeta (por ejemplo, GitHub Pages).

## Cómo está hecho

TypeScript, [Vite](https://vite.dev) y un `<canvas>`, sin framework de interfaz.

```
src/
  nucleo/        Algoritmos y generadores de mapas. No tocan el DOM y tienen pruebas.
    bfs.ts, dfs.ts, dijkstra.ts, a-estrella.ts, voraz.ts
    laberintos.ts
  panel.ts       Un mapa con su algoritmo: lleva la búsqueda paso a paso y muestra sus cifras.
  dibujo.ts      Pinta un panel en su lienzo.
  edicion.ts     Edita el mapa con ratón, dedo y teclado.
  main.ts        Une todo: mandos, bucle de animación y arranque.
```

Todos los algoritmos tienen la misma forma: una función generadora que en cada paso entrega la casilla que explora y las que deja en cola, y que al terminar devuelve el camino. La interfaz solo va pidiendo pasos y pintándolos, así que añadir un algoritmo es escribir una función más y apuntarla en `nucleo/algoritmos.ts`.

Las pruebas comparan Dijkstra y A\* con una búsqueda por fuerza bruta en cientos de mapas al azar, comprueban que BFS da el mínimo de pasos, que todos avisan cuando no hay camino y que los mapas generados siempre tienen solución.

## Licencia

[MIT](LICENSE). La tipografía es [Overpass](https://github.com/RedHatOfficial/Overpass), con licencia SIL Open Font License, y los iconos son de [Phosphor](https://phosphoricons.com), con licencia MIT.
