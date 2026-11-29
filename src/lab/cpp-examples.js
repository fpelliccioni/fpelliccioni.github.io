export const cppExamples = {
  find: {},
  find_not: {},
  find_if: { predicate: true },
  find_if_not: { predicate: true },
  all: { predicate: true, result: 'boolean', returnType: 'bool', dependencies: ['find_if_not'] },
  none: { predicate: true, result: 'boolean', returnType: 'bool', dependencies: ['find_if'] },
  not_all: { predicate: true, result: 'boolean', returnType: 'bool', dependencies: ['find_if_not', 'all'] },
  some: { predicate: true, result: 'boolean', returnType: 'bool', dependencies: ['find_if', 'none'] },
  for_each: { result: 'variables', returnType: 'Proc' },
};

export function algorithmsFor(name) {
  return [...(cppExamples[name].dependencies ?? []), name];
}

export function returnTypeFor(name) {
  return cppExamples[name].returnType ?? 'I';
}
