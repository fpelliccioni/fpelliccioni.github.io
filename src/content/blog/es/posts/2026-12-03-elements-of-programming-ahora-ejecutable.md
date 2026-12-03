---
{
  "title": "Elements of Programming, ahora ejecutable",
  "url": "/elements-of-programming-ahora-ejecutable/",
  "lang": "es",
  "date": "2026-12-03T12:00:00+01:00",
  "type": "post",
  "published": true,
  "comments": true,
  "translationKey": "elements-of-programming-now-executable",
  "topic": "Algoritmos / EoP",
  "tags": [
    "algoritmos",
    "elements of programming",
    "stepanov",
    "c++",
    "programación genérica"
  ],
  "description": "EoP interactivo pone Elements of Programming al lado de un laboratorio donde cada algoritmo de la página se ejecuta paso a paso, con sus secuencias, iteradores y contadores de operaciones."
}
---

Me gustan los algoritmos desde siempre, y *Elements of Programming*, de Alexander Stepanov y Paul McJones, me parece un libro espectacular. También es un libro exigente: para entender de verdad cada algoritmo hay que ejecutarlo a mano, con papel y lápiz.

Hoy publico una herramienta para seguirlo con menos esfuerzo: **[EoP interactivo](/eop/es/)**. Es el libro, página por página, con un laboratorio al lado donde cada algoritmo se ejecuta paso a paso.

## Cómo funciona

La pantalla está dividida en dos. A la izquierda está el PDF del libro. A la derecha aparecen los algoritmos de la página que estás leyendo, listos para ejecutar. Pasás de página y el laboratorio te sigue.

Al iniciar un algoritmo, el código avanza una instrucción por vez y en cada paso ves:

- **La secuencia y los iteradores**, dibujados y moviéndose cuando el código los mueve.
- **El registro de operaciones**: cada comparación, cada lectura, cada llamada al predicado.
- **Los contadores**: aplicaciones de predicado, comparaciones, swaps, asignaciones. Son los mismos números que el libro enuncia en sus lemas, así que podés leer el lema y comprobarlo al lado.

## Qué más trae

- **C++ compilado en el navegador.** El código se compila y se ejecuta en tu máquina, sin instalar nada. Es el C++ del libro adaptado al lenguaje de hoy, con concepts y contratos. Cada algoritmo está además en TypeScript.
- **Código editable.** Podés cambiar los datos de entrada, o resolver ahí mismo los ejercicios y proyectos del libro.
- **Catálogo completo.** Las 385 entradas del libro, entre algoritmos, ejercicios y proyectos, con buscador. Elegís una y el libro se abre en su página.
- **En español y en inglés.**

## Probalo

- En español: **[componentsprogramming.com/eop/es](/eop/es/)**
- En inglés: **[componentsprogramming.com/eop](/eop/)**

Un buen punto de partida: abrí la página 191, iniciá `partition_bidirectional` y mirá cómo se cruzan los dos iteradores.

Si te gusta, compartilo: pasáselo a quien esté leyendo el libro, o a quien nunca se animó a empezarlo. Y si tenés comentarios o encontrás algo raro, escribime desde la página de [contacto](/contacto/) del blog.

*Elements of Programming* es de Alexander Stepanov y Paul McJones, que desde 2019 ofrecen el PDF gratis en [elementsofprogramming.com](https://elementsofprogramming.com/).
