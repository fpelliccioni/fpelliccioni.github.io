import { firstPage, lastPage } from './eop-book';

const pageCount = lastPage - firstPage + 1;
const indexUrl = '/assets/books/eop-text-index.bin';
let indexRequest: Promise<Uint32Array> | undefined;

function loadIndex() {
  indexRequest ??= fetch(indexUrl).then(async response => {
    if (!response.ok) throw new Error('Book index unavailable');
    const buffer = await response.arrayBuffer();
    const view = new DataView(buffer);
    const index = Uint32Array.from({ length: buffer.byteLength / 4 },
      (_, i) => view.getUint32(i * 4, true));
    if (index.length < pageCount + 1 || index[pageCount] !== index.length - pageCount - 1) {
      throw new Error('Invalid book index');
    }
    return index;
  }).catch(error => {
    indexRequest = undefined;
    throw error;
  });
  return indexRequest;
}

function wordHash(word: string) {
  let value = 0x811c9dc5;
  for (const char of word) value = Math.imul(value ^ char.charCodeAt(0), 0x01000193);
  return value >>> 0;
}

export async function searchBookText(query: string) {
  const words = query.normalize('NFKD').toLowerCase().replace(/\p{M}/gu, '').match(/[a-z0-9]+/g);
  if (!words?.length) return [];
  const wanted = words.map(wordHash);
  const index = await loadIndex();
  const tokens = index.subarray(pageCount + 1);
  const matches = [];
  for (let i = 0; i < pageCount; ++i) {
    let count = 0;
    for (let token = index[i]; token <= index[i + 1] - wanted.length; ++token) {
      if (tokens[token] === wanted[0] && wanted.every((hash, offset) => tokens[token + offset] === hash)) {
        ++count;
      }
    }
    if (count) matches.push({ page: i + firstPage, count });
  }
  return matches;
}
