// Match comments and literals first so only standalone directives are expanded.
const includeTokens =
  /\/\*[\s\S]*?\*\/|\/\/[^\r\n]*|R"([^\s()\\]{0,16})\([\s\S]*?\)\1"|"(?:(?:\\.)|[^"\\])*"|'(?:(?:\\.)|[^'\\])*'|^[ \t]*@include\b[^\r\n]*/gm;

function directives(source) {
  return Array.from(source.matchAll(includeTokens)).filter((token) =>
    /^[ \t]*@include\b/.test(token[0]),
  );
}

export function hasCppIncludes(source) {
  return directives(source).length !== 0;
}

function includeFilename(text) {
  const filename = /^[ \t]*@include[ \t]+([A-Za-z_]\w*\.cpp)[ \t]*$/.exec(text)?.[1];
  if (!filename || filename.endsWith('__run.cpp')) {
    throw new Error('Invalid directive: ' + text.trim() + '. Use @include name.cpp.');
  }
  return filename;
}

export function splitCppSource(original) {
  const includes = directives(original).map(token => ({
    originalStart: token.index,
    originalEnd: token.index + token[0].length,
    filename: includeFilename(token[0]),
  }));
  return { source: cppDebuggerSource({ original, includes }).source, files: includes.map(entry => entry.filename) };
}

export function cppDraftSource(algorithm, example) {
  return splitCppSource(algorithm.trimEnd() + '\n\n' + example.trimEnd() + '\n');
}

export async function expandCppIncludes(original, read, entry) {
  const emitted = new Set();
  const includes = [];

  async function expand(source, chain, topLevel = false) {
    let result = '';
    let cursor = 0;
    for (const token of directives(source)) {
      const filename = includeFilename(token[0]);
      if (chain.includes(filename)) {
        throw new Error('Circular @include: ' + [...chain, filename].join(' → '));
      }
      result += source.slice(cursor, token.index);
      const start = result.length;
      if (!emitted.has(filename)) {
        emitted.add(filename);
        const dependency = await read(filename);
        result += (await expand(dependency, [...chain, filename])).trimEnd();
      }
      cursor = token.index + token[0].length;
      if (topLevel) {
        includes.push({
          start,
          end: result.length,
          originalStart: token.index,
          originalEnd: cursor,
          filename,
        });
      }
    }
    return result + source.slice(cursor);
  }

  const expanded = await expand(original, entry ? [entry] : [], true);
  return { expanded, original, includes };
}

export function cppDebuggerSource({ original, includes }) {
  let source = '';
  let cursor = 0;
  const removed = includes.map(({ originalStart, originalEnd, filename }) => {
    source += original.slice(cursor, originalStart);
    const lineEnd = /^\r?\n(?:[ \t]*\r?\n)*/.exec(original.slice(originalEnd));
    cursor = originalEnd + (lineEnd?.[0].length ?? 0);
    return { start: originalStart, end: cursor, offset: cursor - source.length, filename };
  });
  source += original.slice(cursor);

  return {
    source,
    project(point) {
      let offset = 0;
      for (const directive of removed) {
        if (point.start < directive.start) break;
        if (point.start < directive.end) return { filename: directive.filename };
        offset = directive.offset;
      }
      return { start: point.start - offset, end: point.end - offset };
    },
  };
}

export function projectCppRange(view, start, end) {
  start = plainCppOffset(view, start);
  end = plainCppOffset(view, end);
  let difference = 0;
  for (const include of view?.includes ?? []) {
    if (start < include.start) break;
    if (start < include.end) {
      return {
        start: include.originalStart,
        end: include.originalEnd,
        hidden: true,
        filename: include.filename,
      };
    }
    difference = include.end - include.originalEnd;
  }
  return { start: start - difference, end: end - difference, hidden: false };
}

export function plainCppOffset(view, offset) {
  let added = 0;
  for (const insertion of view?.insertions ?? []) {
    if (offset < insertion) break;
    added += Math.min(2, offset - insertion);
  }
  return offset - added;
}
