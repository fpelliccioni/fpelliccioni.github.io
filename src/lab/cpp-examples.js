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
  count_if: { predicate: true, result: 'integer', returnType: 'DistanceType<I>' },
  count_if_not: { predicate: true, result: 'integer', returnType: 'DistanceType<I>' },
  count_if_for_each: { predicate: true, result: 'integer', returnType: 'DistanceType<I>', dependencies: ['for_each'] },
  count_if_n: { predicate: true, result: 'integer', returnType: 'DistanceType<I>' },
  count_if_not_n: { predicate: true, result: 'integer', returnType: 'DistanceType<I>' },
  find_if_n: { predicate: true, result: 'countedSearch', returnType: 'CountedSearchResult<I>' },
  find_if_not_n: { predicate: true, result: 'countedSearch', returnType: 'CountedSearchResult<I>', dependencies: ['find_if_n'] },
  find_n: { result: 'countedSearch', returnType: 'CountedSearchResult<I>' },
  find_not_n: { result: 'countedSearch', returnType: 'CountedSearchResult<I>', dependencies: ['find_if_n'] },
  all_n: { predicate: true, result: 'boolean', returnType: 'bool', dependencies: ['find_if_n', 'find_if_not_n'] },
  none_n: { predicate: true, result: 'boolean', returnType: 'bool', dependencies: ['find_if_n'] },
  some_n: { predicate: true, result: 'boolean', returnType: 'bool', dependencies: ['find_if_n', 'none_n'] },
  not_all_n: { predicate: true, result: 'boolean', returnType: 'bool', dependencies: ['find_if_n', 'find_if_not_n', 'all_n'] },
};

export function algorithmsFor(name) {
  return [...(cppExamples[name].dependencies ?? []), name];
}

export function returnTypeFor(name) {
  return cppExamples[name].returnType ?? 'I';
}
