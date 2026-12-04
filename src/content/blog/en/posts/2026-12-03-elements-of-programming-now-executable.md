---
{
  "title": "Elements of Programming, now executable",
  "url": "/elements-of-programming-now-executable/",
  "lang": "en",
  "date": "2026-12-03T12:00:00+01:00",
  "type": "post",
  "published": true,
  "comments": true,
  "translationKey": "elements-of-programming-now-executable",
  "topic": "Algorithms / EoP",
  "tags": [
    "algorithms",
    "elements of programming",
    "stepanov",
    "c++",
    "generic programming"
  ],
  "description": "Interactive EoP puts the Elements of Programming PDF next to a lab where you can step through algorithms and watch their sequences, iterators, and operation counts.",
  "cover": {
    "src": "/images/interactive-eop.webp",
    "alt": "A sequence and two iterators drawn in pencil reappear as green cells on a dark screen."
  }
}
---

I’ve always loved algorithms, and *Elements of Programming*, by Alexander Stepanov and Paul McJones, is one of my favorite books. When I read it on the train or bus, I used to draw the sequences on paper, updating the values and moving the iterators as I worked through the code. That helped me see what happened between one line and the next, especially with the more complex algorithms.

**Interactive EoP** brings that way of reading to the browser. You can follow the book page by page and run the available examples in a lab alongside it.

<figure>
<img src="/images/interactive-eop.webp" alt="A sequence and two iterators drawn in pencil reappear as green cells on a dark screen." width="1672" height="941">
</figure>

## How it works

On a large screen, the book’s PDF is on the left and the algorithms from the current page appear on the right. Turn the page and the lab follows you. On a phone, you can switch between the book and the code.

When you step through an algorithm, you can see how the sequence changes and where each iterator points. The log shows operations such as reads, comparisons, and predicate calls. The counters let you compare runs with different inputs and explore the properties described in the book.

## What else is in it

- **C++ compiled in the browser.** The C++ examples are compiled and run on your machine, with nothing to install. The adaptations use concepts and contracts where appropriate. There are also TypeScript examples.
- **Editable code.** Change the input or use the lab to try your own solutions to the book’s exercises and projects.
- **A searchable catalog.** It contains 385 entries across algorithms, exercises, and projects. Pick one to open the book at its page. The catalog also marks pending entries.
- **An interface in English and Spanish.**

## Try it

**[Site](/eop/)**

A good place to start is `partition_bidirectional` on page 191. Choose TypeScript and step through the example to see the two iterators move toward each other as the algorithm separates odd and even numbers. Then try grouping the odd numbers at the start of the input and compare how many swaps it makes.

If you like it, share it with someone who’s reading the book. If you have comments or run into something odd, get in touch through the blog’s [contact page](/contact/).

*Elements of Programming* is by Alexander Stepanov and Paul McJones, who have offered the PDF for free at [elementsofprogramming.com](https://elementsofprogramming.com/) since 2019.
