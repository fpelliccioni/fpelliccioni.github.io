import Prism from 'prismjs/components/prism-core.js';
import 'prismjs/components/prism-clike.js';
import 'prismjs/components/prism-javascript.js';
import 'prismjs/components/prism-typescript.js';
import 'prismjs/components/prism-c.js';
import 'prismjs/components/prism-cpp.js';

Prism.manual = true;

const contract = /\b(?:pre|post|contract_assert)(?=\s*[([])/;
const genericType = /\b[A-Z][A-Za-z_\d]*(?=\s*<)/;
const iteratorConcept = /\b(?:Iterator|BidirectionalIterator|ReadableIterator|ReadableBidirectionalIterator)\b/;
Prism.languages.insertBefore('cpp', 'class-name', {
  'template-parameter': {
    pattern: new RegExp(`((?:\\b(?:class|typename)|${iteratorConcept.source}|\\b(?:UnaryPredicate|UnaryProcedure|Relation)<ValueType<\\w+>>)\\s+)[A-Z]\\w*(?=\\s*[,=>])`),
    lookbehind: true,
  },
});
Prism.languages.insertBefore('cpp', 'keyword', {
  contract,
  'type-name': [
    /\b(?:auto|bool|char(?:8_t|16_t|32_t)?|double|float|int|long|short|signed|unsigned|void|wchar_t|size_t|ptrdiff_t|u?int(?:8|16|32|64)_t)\b/,
    /\b(?:array|vector|pair|tuple|optional|span|variant)(?=\s*<)/,
    iteratorConcept,
    genericType,
  ],
});
Prism.languages.insertBefore('typescript', 'generic-function', { contract, 'type-name': genericType });
Prism.languages.insertBefore('javascript', 'function', { contract });

function segments(source, language) {
  const grammar = Prism.languages[language] ?? Prism.languages.javascript;
  const tokens = Prism.tokenize(source, grammar);
  const templateParameters = new Set(
    tokens.filter(token => token.type === 'template-parameter').map(token => token.content),
  );
  const result = [];
  let offset = 0;

  function append(length, classes) {
    if (!length) return;
    result.push({ start: offset, end: offset + length, classes });
    offset += length;
  }

  function visit(part, classes = '') {
    if (typeof part === 'string') {
      if (!classes && templateParameters.size) {
        let from = 0;
        for (const word of part.matchAll(/\b[A-Za-z_]\w*\b/g)) {
          if (!templateParameters.has(word[0])) continue;
          append(word.index - from, '');
          append(word[0].length, 'token template-parameter');
          from = word.index + word[0].length;
        }
        append(part.length - from, '');
      } else append(part.length, classes);
    } else if (Array.isArray(part)) {
      for (const child of part) visit(child, classes);
    } else {
      const alias = part.alias ? [part.alias].flat().join(' ') : '';
      visit(part.content, ['token', part.type, alias].filter(Boolean).join(' '));
    }
  }
  visit(tokens);
  return result;
}

const escapeText = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
let cache;

export function highlight(source, language, point) {
  if (!cache || cache.source !== source || cache.language !== language) {
    cache = { source, language, segments: segments(source, language) };
  }

  function render(from, to) {
    let html = '';
    for (const { start, end, classes } of cache.segments) {
      if (end <= from) continue;
      if (start >= to) break;
      const text = escapeText(source.slice(Math.max(start, from), Math.min(end, to)));
      html += classes ? '<span class="' + classes + '">' + text + '</span>' : text;
    }
    return html;
  }

  const start = Math.max(0, point?.start ?? 0);
  const end = Math.min(source.length, point?.end ?? 0);
  if (start < end) {
    return render(0, start) + '<mark>' + render(start, end) + '</mark>' + render(end, source.length);
  }
  return cache.html ??= render(0, source.length);
}
