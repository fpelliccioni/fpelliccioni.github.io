import { plainCppOffset, splitCppSource } from './cpp-includes.js';

const diagnostic = /^editor\.cpp:(\d+):(\d+): (error|note): (.*)$/gm;
const missingName = /^(?:use of undeclared identifier|call to undeclared function) '([A-Za-z_]\w*)'|^no member named '([A-Za-z_]\w*)' in the global namespace/;
const lateName = /^call to function '([A-Za-z_]\w*)' that is neither visible/;
const overloadName = /^no matching function for call to '([A-Za-z_]\w*)'/;
const stdName = /^in instantiation of function template specialization 'std::([A-Za-z_]\w*)<[^']*\blab::(?:Position|LinkedPosition)\b/;
const declaredLater = /^'([A-Za-z_]\w*)' should be declared prior to the call site/;
const encoder = new TextEncoder();
const decoder = new TextDecoder();

export function cppColumnOffset(line, column) {
  return decoder.decode(encoder.encode(line).subarray(0, column - 1)).length;
}

export function cppDependencyResolver(source, read, lookup, hints = []) {
  const root = { ...splitCppSource(source), dependencies: new Set(), qualified: new Set() };
  root.files.push(...hints);
  const files = new Map();

  function build() {
    const ordered = new Set();
    const visiting = new Set();
    function visit(filename) {
      if (visiting.has(filename)) throw new Error('Circular C++ dependency: ' + [...visiting, filename].join(' → '));
      if (ordered.has(filename)) return;
      visiting.add(filename);
      for (const dependency of files.get(filename).dependencies) visit(dependency);
      visiting.delete(filename);
      ordered.add(filename);
    }
    for (const filename of root.dependencies) visit(filename);

    let original = '';
    let expanded = '';
    let line = 1;
    const includes = [];
    const qualifications = [];
    function append(file) {
      for (const offset of file.qualified) qualifications.push(expanded.length + offset);
      expanded += file.source;
    }
    for (const filename of ordered) {
      const directive = '@include ' + filename;
      const file = files.get(filename);
      const endLine = line + file.source.split('\n').length;
      const start = expanded.length;
      append(file);
      // Map this extra newline with the dependency so the compact view keeps its line numbers.
      expanded += '\n';
      includes.push({
        filename, start, end: expanded.length,
        originalStart: original.length, originalEnd: original.length + directive.length,
        line, endLine,
      });
      original += directive + '\n';
      expanded += '\n';
      line = endLine + 1;
    }
    const rootStart = expanded.length;
    append(root);
    let code = '';
    let cursor = 0;
    const insertions = qualifications.sort((left, right) => left - right).map(offset => {
      code += expanded.slice(cursor, offset);
      const position = code.length;
      code += '::';
      cursor = offset;
      return position;
    });
    return { original: original + root.source, expanded, code: code + expanded.slice(cursor), includes, rootStart, insertions };
  }

  async function resolve(error, view) {
    const { code, includes, rootStart } = view;
    const errors = Array.from(error.message.matchAll(diagnostic));
    const later = new Map(errors.flatMap(([, line, , severity, text]) => {
      const name = severity === 'note' && declaredLater.exec(text)?.[1];
      return name ? [[name, Number(line)]] : [];
    }));
    const lines = code.split('\n');
    const userNames = new Set();
    if (error.ast) {
      const bytes = encoder.encode(code);
      for (const node of error.ast.inner ?? []) {
        const location = node.loc;
        if (node.name && location?.offset !== undefined && !location.includedFrom &&
            plainCppOffset(view, decoder.decode(bytes.subarray(0, location.offset)).length) >= rootStart) {
          userNames.add(node.name);
        }
      }
    }
    const owner = line => includes.find(include => include.line <= line && line < include.endLine)?.filename;
    let changed = false;
    for (const [, line, column, severity, text] of errors) {
      const missing = severity === 'error' && missingName.exec(text);
      const late = severity === 'error' && lateName.exec(text)?.[1];
      const overload = severity === 'error' && overloadName.exec(text)?.[1];
      const standard = severity === 'note' && stdName.exec(text)?.[1];
      const name = missing?.[1] || missing?.[2] || late || overload || standard;
      if (!name) continue;
      const declared = late && later.get(name);
      const previousFile = owner(Number(line));
      const declarationFile = declared && owner(declared);
      if (declared && !declarationFile) continue;
      const from = files.get(previousFile) ?? root;
      let qualify;
      if (standard) {
        const textLine = lines[Number(line) - 1];
        if (!textLine) continue;
        const position = cppColumnOffset(textLine, Number(column));
        const token = Array.from(textLine.matchAll(new RegExp('\\b' + name + '\\b', 'g')))
          .find(match => match.index <= position && position < match.index + name.length);
        if (!token) continue;
        const fullOffset = lines.slice(0, Number(line) - 1).join('\n').length + (Number(line) > 1 ? 1 : 0) + token.index;
        const prefix = code.slice(0, fullOffset);
        if (/\w\s*::\s*$/.test(prefix)) continue;
        if (!/::\s*$/.test(prefix)) {
          const fileStart = previousFile ? includes.find(include => include.filename === previousFile).start : rootStart;
          qualify = plainCppOffset(view, fullOffset) - fileStart;
        }
      }
      const hint = from.files.find(filename => filename === name + '.cpp');
      // A standard-library overload can hide a missing book overload.
      if (overload && !hint) continue;
      const filename = declarationFile || (!userNames.has(name) && lookup(name, hint));
      if (!filename || filename === previousFile || from.dependencies.has(filename)) continue;
      if (!files.has(filename)) {
        const file = splitCppSource(await read(filename));
        files.set(filename, { ...file, source: file.source.trimEnd(), dependencies: new Set(), qualified: new Set() });
      }
      from.dependencies.add(filename);
      if (qualify !== undefined) from.qualified.add(qualify);
      changed = true;
    }
    return changed;
  }

  return { build, resolve };
}
