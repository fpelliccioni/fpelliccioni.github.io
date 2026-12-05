---
{
  "title": "Panic in Crypto, Calm in Bitcoin Cash",
  "url": "/bitcoin-cash-post-quantum-signatures/",
  "lang": "en",
  "date": "2026-12-05T19:00:00+01:00",
  "type": "post",
  "published": true,
  "comments": true,
  "tags": ["bitcoin cash", "script", "post-quantum cryptography", "knuth"],
  "translationKey": "bitcoin-cash-post-quantum-signatures",
  "description": "In block 980,254, Bitcoin Cash nodes verified a post-quantum signature without changing a single rule. What pat’s contract does, why it depends on SHA-256 alone, and what we’re doing in Knuth.",
  "cover": {
    "src": "/images/bitcoin-cash-post-quantum-breakwater.webp",
    "alt": "Aerial view of a breakwater with rough seas on one side and calm green water on the other."
  }
}
---

On December 4, in [block 980,254](https://explorer.pat.mn/block/0000000000000000014c0be370f2c0421cca10d7b35c382d5be126700746fb57), Bitcoin Cash nodes accepted [a spend](https://explorer.pat.mn/tx/a6991db9220eeb1c5aabd037c607d2e7973efe67a995298bd1d0b3783f023ce5) authorized by a post-quantum signature. No rule had to change: the spend was validated under the ones already in effect. The signature was verified by a contract written in Bitcoin Script.

That same week, Bitcoin-BTC went from about USD 59,500 to as low as USD 40,700. I want to tell both stories together, because the first one explains why the second doesn’t keep me up at night.

<figure>
<img src="/images/bitcoin-cash-post-quantum-breakwater.webp" alt="Aerial view of a breakwater with rough seas on one side and calm green water on the other." width="1672" height="941">
</figure>

## The week of the scare

On November 30, [Anthropic published](https://github.com/anthropics/formal-math/tree/main/lattices) theoretical results on lattice problems, the mathematics behind several post-quantum schemes. Two days later, [the NSA urged](https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662430/nsa-advises-immediate-transition-to-post-quantum-cryptography-to-protect-nation/) U.S. national security systems to accelerate their migration, and [eight technology companies](https://openai.com/index/joint-statement-post-quantum-cryptography/) backed the call. The agencies’ [joint assessment](https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662453/joint-statement-from-oncd-nsa-and-cisa-on-recent-advances-in-cryptographic-and/) said the threat was neither immediate nor widespread. On December 5, [Anthropic and OpenAI clarified](https://www.anthropic.com/news/joint-statement-cryptography) that the advisory was a response to other findings, shared privately, that do not affect NIST’s post-quantum standards.

Nobody said Bitcoin’s signatures were broken. But “cryptography” and “urgent” showed up in the same sentence, and over those same days the price fell.

## The question that remains

Behind the noise there is a fair question. Funds on Bitcoin are protected by elliptic-curve signatures. What happens to them the day someone can forge those, whether with a quantum computer or with a mathematical advance?

The reasonable answer is to be able to move them, before it is needed, to a protection of a different kind. On Bitcoin Cash that can already be done.

## What pat did

[pat (`@mainnet_pat`)](https://x.com/mainnet_pat/status/2128846152325832964), a Bitcoin Cash developer, wrote a [**SPHINCS+**](https://sphincs.org/) signature verifier in Bitcoin Script, sent 20,000 satoshis to [an output protected by it](https://explorer.pat.mn/tx/f91e6259ef1855ec6e66a9a17edae9931a759b4fe4d9e0db9095459a44603064#output-0), and then spent them. The contract is complex, as you would expect from a signature verifier written entirely in Script, but it does what matters: it protects the funds even if elliptic-curve signatures can one day be forged.

The output stores only the hash of the contract, [a P2SH32](https://gitlab.com/0353F40E/p2sh32/-/blob/f58ecf835f58555c9087c53af25da92a0e74534c/CHIP-2022-05_Pay-to-Script-Hash-32_%28P2SH32%29_for_Bitcoin_Cash.md). Spending it takes the contract and a signature that the contract accepts. That same day pat shared [a second spend](https://explorer.pat.mn/tx/6302dd40acf9af4ead81d75f8042e878c9670d0bc65c6b5930f5e78e3321cf86) that applies the technique to CashTokens.

Three capabilities the Bitcoin Cash VM gained over the years made this possible: [introspection](https://github.com/bitjson/bch-2022/blob/master/CHIP-2021-02-Add-Native-Introspection-Opcodes.md), which lets a contract read the transaction that spends it, and [functions and loops](https://docs.bitcoincashnode.org/doc/release-notes/release-notes-29.0.0/), which let it repeat thousands of steps without writing each one out.

## Why SPHINCS+

There are several families of post-quantum signatures. The November 30 results are about one of them, the one that rests on lattice problems.

SPHINCS+ belongs to another: its security depends on a hash function and nothing else. In this contract that function is SHA-256, the one Bitcoin Cash has used since the first block [to mine and to identify transactions](https://documentation.cash/protocol/blockchain/hash.html#sha-256). If SHA-256 fell, Bitcoin Cash would have a much bigger problem than signatures. So this protection asks us to trust nothing we don’t trust already.

It is also the basis of [one of NIST’s post-quantum standards](https://csrc.nist.gov/pubs/fips/205/final), the same standards that, according to Anthropic and OpenAI, are unaffected.

## How the contract verifies

The contract does two jobs.

**It rebuilds the signed message.** It reads the transaction that is spending it, with its inputs, its outputs and its amounts, and builds from them the same digest a wallet would sign. Change who gets paid or how much, and the message changes and the signature is useless.

**It verifies the signature.** Picture a tree of fingerprints. The public key contains the fingerprint of the root. The signature carries the pieces needed to get from the message to that root: 14 small trees that sign the message and, above them, 7 layers of trees, each one signing the one below. The contract chains SHA-256, layer by layer, until it is left with a root. If it is the one in the public key, the spend is valid.

You don’t have to take my word for it. [The Knuth Script IDE](https://kth.cash/ide/?example=slh-dsa-vault) ships this spend as an example, commented section by section. It runs the BCH VM in the browser, and you can step through it one instruction at a time while watching the stack. The [Knuth](https://kth.cash/) interpreter validates the spend, and our mainnet node accepted the block that includes it.

## What is missing

Today this protection belongs to whoever can build the transaction by hand. For it to reach everyone, [wallets](https://gitlab.com/mainnet-pat/chip-2026-06-generic-sigs/-/blob/f60c23f64a9b7ba1d0c822966e78a4336c44143f/README.md#security-considerations) need to create the keys, move the funds, and offer a way to back them up and recover them.

## The next step: hybrid signatures

[**CHIP-2026-06**](https://gitlab.com/mainnet-pat/chip-2026-06-generic-sigs/-/blob/f60c23f64a9b7ba1d0c822966e78a4336c44143f/README.md), by `mainnet_pat` and `bitcoincashautist`, proposes bringing this into the protocol. A [CHIP](https://bitcoincashresearch.org/t/chip-2021-02-cash-improvement-process/1992) is a public proposal to improve Bitcoin Cash, which the community reviews and tests before adopting it.

The idea is a compound key: a secp256k1 key and a SPHINCS+ key, together. Spending would take both signatures, and **both** would have to verify. Whoever breaks one would still have to break the other. The node would do the verification in native code, and the compound key would work with the most common output format, the one that stores the hash of a public key. The proposal [can already be tested on PQ-Tempnet](https://pq-explorer.pat.mn/tx/baac3bbbcdb4cb07e1a96cbb8f090927aca9ba5ec94fb03e38f3fe4550894c04), a temporary network.

We’re working on an **experimental release of [Knuth](https://kth.cash/)**, our Bitcoin Cash full node and set of libraries, that implements this proposal. Hybrid signatures are an improvement: they make this protection simpler to use and cheaper to validate. But the protection does not depend on them. Today, under the current rules, we already have it.

## Why I’m calm

This week’s panic came from not knowing: what had been found, who was affected, how much time was left. On Bitcoin Cash that uncertainty weighs less, because there is no one to wait for to protect funds: whoever wants to can move them today.

While people argued about whether to migrate and when, one person published a contract and the network ran it. It took no one’s permission and no change of rules. That is what a capable VM gives you: that same week there was already a real spend, with real money, that anyone can verify.

Hybrid signatures will make this protection more convenient. But the important part has already happened. If we ever have to change how we protect funds, on Bitcoin Cash we won’t be starting from scratch.
