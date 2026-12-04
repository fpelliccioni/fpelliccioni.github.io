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
  "description": "EoP interactivo muestra el PDF de Elements of Programming junto a un laboratorio para seguir algoritmos paso a paso, con sus secuencias, iteradores y contadores de operaciones.",
  "cover": {
    "src": "/images/interactive-eop.webp",
    "alt": "Una secuencia y dos iteradores dibujados a lápiz aparecen también como celdas verdes en una pantalla oscura."
  }
}
---

Me gustan los algoritmos desde siempre, y *Elements of Programming*, de Alexander Stepanov y Paul McJones, me parece un libro espectacular. Cuando lo leía en el tren o en el colectivo, dibujaba las secuencias en papel e iba cambiando los valores y moviendo los iteradores a medida que avanzaba por el código. Me ayudaba a entender qué ocurría entre una línea y la siguiente, sobre todo con los algoritmos más complejos.

**EoP interactivo** lleva esa forma de leer al navegador. Podés seguir el libro página por página y ejecutar los ejemplos disponibles en un laboratorio al lado.

<figure>
<img src="/images/interactive-eop.webp" alt="Una secuencia y dos iteradores dibujados a lápiz aparecen también como celdas verdes en una pantalla oscura." width="1672" height="941">
</figure>

## Cómo funciona

En una pantalla grande, a la izquierda está el PDF del libro y a la derecha aparecen los algoritmos de la página que estás leyendo. Pasás de página y el laboratorio te sigue. En el celular podés alternar entre el libro y el código.

Al iniciar un algoritmo y avanzar paso a paso, ves cómo se modifica la secuencia y a qué posición apunta cada iterador. El registro muestra operaciones como las lecturas, las comparaciones y las llamadas a un predicado. Los contadores te dejan comparar dos ejecuciones con distintas entradas y explorar las propiedades que describe el libro.

## Qué más trae

- **C++ compilado en el navegador.** Los ejemplos en C++ se compilan y ejecutan en tu máquina, sin instalar nada. Las adaptaciones incorporan concepts y contratos donde corresponde. También hay ejemplos en TypeScript.
- **Código editable.** Podés cambiar los datos de entrada o usar el lab para probar tus soluciones a ejercicios y proyectos.
- **Un catálogo con buscador.** Reúne 385 entradas entre algoritmos, ejercicios y proyectos. Elegís una y el libro se abre en su página. El catálogo también señala las entradas pendientes.
- **Interfaz en español e inglés.**

## Probalo

**[Sitio](/eop/)**

Un buen punto de partida es `partition_bidirectional` en la página 191. Elegí TypeScript y avanzá hasta ver cómo los dos iteradores se acercan mientras el algoritmo separa impares y pares. Después probá con los impares ya agrupados al principio y compará cuántos intercambios hace.

Si te gusta, compartilo con alguien que esté leyendo el libro. Y si tenés comentarios o encontrás algo raro, escribime desde la página de [contacto](/contacto/) del blog.

*Elements of Programming* es de Alexander Stepanov y Paul McJones, que desde 2019 ofrecen el PDF gratis en [elementsofprogramming.com](https://elementsofprogramming.com/).
