---
{
  "title": "Pánico en cripto, tranquilidad en Bitcoin Cash",
  "url": "/bitcoin-cash-firmas-poscuanticas/",
  "lang": "es",
  "date": "2026-12-05T19:00:00+01:00",
  "type": "post",
  "published": true,
  "comments": true,
  "tags": ["bitcoin cash", "script", "criptografía poscuántica", "knuth"],
  "translationKey": "bitcoin-cash-post-quantum-signatures",
  "description": "En el bloque 980.254, los nodos de Bitcoin Cash verificaron una firma poscuántica sin cambiar una sola regla. Qué hace el contrato de pat, por qué solo depende de SHA-256 y qué estamos haciendo en Knuth.",
  "cover": {
    "src": "/images/bitcoin-cash-post-quantum.webp",
    "alt": "Un árbol de fibras ópticas verdes converge en una raíz luminosa frente a un gráfico de mercado desenfocado."
  }
}
---

El 4 de diciembre, en el [bloque 980.254](https://explorer.pat.mn/block/0000000000000000014c0be370f2c0421cca10d7b35c382d5be126700746fb57), los nodos de Bitcoin Cash aceptaron [un gasto](https://explorer.pat.mn/tx/a6991db9220eeb1c5aabd037c607d2e7973efe67a995298bd1d0b3783f023ce5) autorizado por una firma poscuántica. No hubo que cambiar ninguna regla: el gasto se validó con las que ya estaban activas. La firma la verificó un contrato escrito en Bitcoin Script.

Esa misma semana, Bitcoin-BTC pasó de unos USD 59.500 a tocar los USD 40.700. Quiero contar las dos cosas juntas, porque la primera explica por qué la segunda no me quita el sueño.

<figure>
<img src="/images/bitcoin-cash-post-quantum.webp" alt="Un árbol de fibras ópticas verdes converge en una raíz luminosa frente a un gráfico de mercado desenfocado." width="1672" height="941">
</figure>

## La semana del susto

El 30 de noviembre, [Anthropic publicó](https://github.com/anthropics/formal-math/tree/main/lattices) resultados teóricos sobre problemas de retículos, la matemática en la que se apoyan varios esquemas poscuánticos. Dos días después, [la NSA pidió](https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662430/nsa-advises-immediate-transition-to-post-quantum-cryptography-to-protect-nation/) acelerar la migración de los sistemas de seguridad nacional de Estados Unidos, y [ocho empresas tecnológicas](https://openai.com/index/joint-statement-post-quantum-cryptography/) respaldaron el pedido. La [evaluación conjunta](https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662453/joint-statement-from-oncd-nsa-and-cisa-on-recent-advances-in-cryptographic-and/) de las agencias decía que el riesgo no era inmediato ni generalizado. El 5 de diciembre, [Anthropic y OpenAI aclararon](https://www.anthropic.com/news/joint-statement-cryptography) que el aviso respondía a otros hallazgos, comunicados en privado, que no afectan a los estándares poscuánticos de NIST.

Nadie dijo que las firmas de Bitcoin estuvieran rotas. Pero "criptografía" y "urgente" aparecieron en la misma frase, y en esos mismos días el precio se cayó.

## La pregunta que queda

Detrás del ruido hay una pregunta legítima. Los fondos en Bitcoin se protegen con firmas de curva elíptica. ¿Qué pasa con ellos el día que alguien pueda falsificarlas, sea con una computadora cuántica o con un avance matemático?

La respuesta razonable es poder moverlos, antes de que haga falta, a una protección de otra naturaleza. En Bitcoin Cash eso ya se puede hacer.

## Lo que hizo pat

[pat (`@mainnet_pat`)](https://x.com/mainnet_pat/status/2128846152325832964), un desarrollador de Bitcoin Cash, escribió un verificador de firmas [**SPHINCS+**](https://sphincs.org/) en Bitcoin Script, mandó 20.000 satoshis a [una salida protegida por él](https://explorer.pat.mn/tx/f91e6259ef1855ec6e66a9a17edae9931a759b4fe4d9e0db9095459a44603064#output-0) y después los gastó. El contrato es complejo, como cabe esperar de un verificador de firmas escrito entero en Script, pero hace lo que importa: protege los fondos aunque algún día se puedan falsificar las firmas de curva elíptica.

La salida guarda solo el hash del contrato, [un P2SH32](https://gitlab.com/0353F40E/p2sh32/-/blob/f58ecf835f58555c9087c53af25da92a0e74534c/CHIP-2022-05_Pay-to-Script-Hash-32_%28P2SH32%29_for_Bitcoin_Cash.md). Para gastarla hay que presentar el contrato y una firma que ese contrato acepte. Ese mismo día pat publicó [un segundo gasto](https://explorer.pat.mn/tx/6302dd40acf9af4ead81d75f8042e878c9670d0bc65c6b5930f5e78e3321cf86) que aplica la técnica a CashTokens.

Esto fue posible por tres capacidades que la VM de Bitcoin Cash fue sumando: [la introspección](https://github.com/bitjson/bch-2022/blob/master/CHIP-2021-02-Add-Native-Introspection-Opcodes.md), que deja a un contrato leer la transacción que lo gasta, y [las funciones y los bucles](https://docs.bitcoincashnode.org/doc/release-notes/release-notes-29.0.0/), que le permiten repetir miles de pasos sin escribirlos uno por uno.

## Por qué SPHINCS+

Hay varias familias de firmas poscuánticas. Los resultados del 30 de noviembre son sobre una de ellas, la que se apoya en problemas de retículos.

SPHINCS+ es de otra: su seguridad depende solo de una función de hash. En este contrato, esa función es SHA-256, la misma que Bitcoin Cash usa desde el primer bloque [para minar e identificar transacciones](https://documentation.cash/protocol/blockchain/hash.html#sha-256). Si SHA-256 cayera, el problema de Bitcoin Cash sería mucho más grande que las firmas. O sea que esta protección no nos pide confiar en nada en lo que no confiemos ya.

Es además la base de [uno de los estándares poscuánticos de NIST](https://csrc.nist.gov/pubs/fips/205/final), los mismos que según Anthropic y OpenAI no están afectados.

## Cómo verifica el contrato

El contrato hace dos trabajos.

**Reconstruye el mensaje firmado.** Lee la transacción que lo está gastando, con sus entradas, sus salidas y sus importes, y arma con eso el mismo resumen que firmaría una billetera. Si alguien cambia a quién se paga o cuánto, el mensaje cambia y la firma deja de servir.

**Verifica la firma.** Pensalo como un árbol de huellas digitales. La clave pública contiene la huella de la raíz. La firma trae las piezas que hacen falta para llegar desde el mensaje hasta esa raíz: 14 árboles chicos que firman el mensaje y, encima, 7 capas de árboles donde cada una firma a la de abajo. El contrato va encadenando SHA-256, capa por capa, hasta que le queda una raíz. Si es la de la clave pública, el gasto vale.

No hace falta creerme. [El Script IDE de Knuth](https://kth.cash/ide/?example=slh-dsa-vault) trae este gasto como ejemplo, comentado sección por sección. Corre la VM de BCH en el navegador y se puede avanzar instrucción por instrucción mirando la pila. El intérprete de [Knuth](https://kth.cash/) valida el gasto, y nuestro nodo en mainnet aceptó el bloque que lo incluye.

## Lo que falta

Hoy esta protección es de quien sepa armar la transacción a mano. Para que llegue a cualquiera, [las billeteras](https://gitlab.com/mainnet-pat/chip-2026-06-generic-sigs/-/blob/f60c23f64a9b7ba1d0c822966e78a4336c44143f/README.md#security-considerations) tienen que crear las claves, mover los fondos y ofrecer una forma de respaldarlas y recuperarlas.

## El siguiente paso: firmas híbridas

El [**CHIP-2026-06**](https://gitlab.com/mainnet-pat/chip-2026-06-generic-sigs/-/blob/f60c23f64a9b7ba1d0c822966e78a4336c44143f/README.md), de `mainnet_pat` y `bitcoincashautist`, propone llevar esto al protocolo. Un [CHIP](https://bitcoincashresearch.org/t/chip-2021-02-cash-improvement-process/1992) es una propuesta pública de mejora para Bitcoin Cash, que la comunidad revisa y prueba antes de adoptarla.

La idea es una clave compuesta: una clave secp256k1 y una SPHINCS+, juntas. Para gastar habría que presentar las dos firmas y **las dos** tendrían que validar. Quien rompa una todavía tendría que romper la otra. La verificación la haría el nodo en código nativo, y la clave compuesta funcionaría con el formato de salida más común, el que guarda el hash de una clave pública. La propuesta [ya se puede probar en PQ-Tempnet](https://pq-explorer.pat.mn/tx/baac3bbbcdb4cb07e1a96cbb8f090927aca9ba5ec94fb03e38f3fe4550894c04), una red temporal.

Estamos trabajando en una **versión experimental de [Knuth](https://kth.cash/)**, nuestro nodo completo y conjunto de librerías de Bitcoin Cash, que implementa esta propuesta. Las firmas híbridas son una mejora: hacen que esta protección sea más simple de usar y más barata de validar. Pero la protección no depende de ellas. Hoy, con las reglas vigentes, ya la tenemos.

## Por qué estoy tranquilo

El pánico de esta semana vino de no saber: qué se había descubierto, a quién afectaba, cuánto tiempo quedaba. En Bitcoin Cash esa incertidumbre pesa menos, porque no hay que esperar a nadie para proteger los fondos: quien quiera puede moverlos hoy.

Mientras se discutía si había que migrar y cuándo, una persona publicó un contrato y la red lo ejecutó. No pidió permiso ni esperó un cambio de reglas. Eso es lo que da una VM capaz: esa misma semana ya hubo un gasto real, con dinero real, que cualquiera puede verificar.

Las firmas híbridas van a hacer esta protección más cómoda. Pero lo importante ya pasó. Si algún día hay que cambiar la forma en que protegemos los fondos, en Bitcoin Cash no vamos a empezar de cero.
