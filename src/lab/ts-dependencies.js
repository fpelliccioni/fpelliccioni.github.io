import { packages, transform } from '@babel/standalone';

const { parser, traverse, generator, types } = packages;
const typescript = { sourceType: 'script', presets: [['typescript', { ignoreExtensions: true }]], ast: true, code: false };
const debugPrefix = '__debug_';

let library;
let lastView;
function indexLibrary(prefix, definitions) {
  if (library?.prefix === prefix && library.definitions === definitions) return library.entries;
  const entries = new Map();
  traverse.default(parser.parse(prefix), {
    Program(path) {
      const functions = new Map(path.get('body').filter(node => node.isFunctionDeclaration() && node.node.id)
        .map(node => [node.node.id.name, node]));
      for (const [name, fn] of functions) {
        if (name.startsWith(debugPrefix)) {
          const exported = name.slice(debugPrefix.length);
          if (functions.has(exported)) entries.set(exported, fn);
        } else if (Object.hasOwn(definitions, name) && !functions.has(debugPrefix + name)) {
          entries.set(name, fn);
        }
      }
      path.stop();
    },
  });
  library = { prefix, definitions, entries };
  return entries;
}

function typedRegion(actual, definition, name) {
  if (!definition) return;
  let typed;
  try {
    typed = transform(definition, typescript).ast.program.body
      .find(node => types.isFunctionDeclaration(node) && node.id?.name === name);
  } catch {
    return;
  }
  if (!typed) return;
  const emit = node => generator.default({ ...node, id: types.identifier(name) }, { minified: true, comments: false }).code;
  // The typed source is a display projection of the executable body from tao-js.
  if (emit(typed) !== emit(actual)) return;

  const starts = new Map();
  const ends = new Map();
  function match(from, to) {
    if (!from || !to) return !from && !to;
    if (from.type !== to.type) return false;
    if (!Number.isInteger(to.start) || !Number.isInteger(to.end)) return false;
    starts.set(from.start, to.start - typed.start);
    ends.set(from.end, to.end - typed.start);
    return types.VISITOR_KEYS[from.type].every(key => {
      const left = from[key];
      const right = to[key];
      if (!Array.isArray(left)) return match(left, right);
      return left.length === right?.length && left.every((child, index) => match(child, right[index]));
    });
  }
  if (!match(actual, typed)) return;
  return {
    source: definition.slice(typed.start, typed.end),
    // Loop checkpoints can end at the start of the body rather than at a node's end.
    project: point => ({ start: starts.get(point.start), end: ends.get(point.end) ?? starts.get(point.end) }),
  };
}

export function typescriptDependencyView(prefix, source, definitions) {
  const entries = indexLibrary(prefix, definitions);
  if (lastView?.entries === entries && lastView.source === source) return lastView.view;
  const visited = new Set();
  const regions = [];
  let dependencies = '';
  function visit(name) {
    if (visited.has(name) || !entries.has(name)) return;
    visited.add(name);
    const fn = entries.get(name);
    fn.traverse({
      ReferencedIdentifier(path) {
        const called = path.node.name;
        const binding = path.scope.getBinding(called);
        if (binding?.scope.path.isProgram()) visit(called);
      },
    });
    const actual = fn.node;
    const offset = dependencies.length;
    const typed = typedRegion(actual, definitions[name]?.definition, name);
    const code = typed?.source ?? prefix.slice(actual.start, actual.id.start) + name + prefix.slice(actual.id.end, actual.end);
    const removed = actual.id.name.length - name.length;
    regions.push({
      start: actual.start,
      end: actual.end,
      project(point) {
        const local = typed?.project(point) ?? {
          start: point.start - actual.start - removed,
          end: point.end - actual.start - removed,
        };
        return { start: offset + local.start, end: offset + local.end };
      },
    });
    dependencies += code + '\n\n';
  }

  traverse.default(transform(source, typescript).ast, {
    ReferencedIdentifier(path) {
      if (!path.scope.hasBinding(path.node.name)) visit(path.node.name);
    },
  });
  const view = { source: dependencies + source, regions, editorOffset: dependencies.length };
  lastView = { entries, source, view };
  return view;
}
