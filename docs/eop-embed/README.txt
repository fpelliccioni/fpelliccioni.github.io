Interactive EoP
===============

1. Upload index.html to a folder on your static site, for example
   eop/index.html.
2. Open that page over HTTPS and add a link to it from the book's homepage.
3. The reader and lab load from https://componentsprogramming.com/eop/. Each page visit
   uses the release currently published there. The same index.html can
   stay in place as the reader evolves.

On elementsofprogramming.com, the reader's logo returns to the book's homepage.

If your site sends a Content Security Policy, allow frames from
https://componentsprogramming.com in its frame-src directive.

For the proposed direct-PDF setup, the browser loads eop.pdf from
elementsofprogramming.com. Add this response header to the PDF on that host:

    Access-Control-Allow-Origin: https://componentsprogramming.com

The PDF request comes from Components Programming in both installations,
since the interactive reader runs in the Components Programming iframe.
