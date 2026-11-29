import imported from './cpp/imported.json' with { type: 'json' };

export const cppExamples = {
  find: {},
  find_not: {},
  find_if: { predicate: true },
  find_if_not: { predicate: true },
  all: { predicate: true, returnType: 'bool', dependencies: ['find_if_not'] },
  none: { predicate: true, returnType: 'bool', dependencies: ['find_if'] },
  not_all: { predicate: true, returnType: 'bool', dependencies: ['find_if_not', 'all'] },
  some: { predicate: true, returnType: 'bool', dependencies: ['find_if', 'none'] },
  for_each: { returnType: 'Proc' },
  count_if: { predicate: true, returnTypes: ['J', 'DistanceType<I>'] },
  count_if_not: { predicate: true, returnType: 'DistanceType<I>' },
  count_if_for_each: { predicate: true, returnType: 'DistanceType<I>', dependencies: ['for_each'] },
  count_if_n: { predicate: true, returnType: 'DistanceType<I>' },
  count_if_not_n: { predicate: true, returnType: 'DistanceType<I>' },
  find_if_n: { predicate: true, returnType: 'CountedSearchResult<I>' },
  find_if_not_n: { predicate: true, returnType: 'CountedSearchResult<I>', dependencies: ['find_if_n'] },
  find_n: { returnType: 'CountedSearchResult<I>' },
  find_not_n: { returnType: 'CountedSearchResult<I>', dependencies: ['find_if_n'] },
  all_n: { predicate: true, returnType: 'bool', dependencies: ['find_if_n', 'find_if_not_n'] },
  none_n: { predicate: true, returnType: 'bool', dependencies: ['find_if_n'] },
  some_n: { predicate: true, returnType: 'bool', dependencies: ['find_if_n', 'none_n'] },
  not_all_n: { predicate: true, returnType: 'bool', dependencies: ['find_if_n', 'find_if_not_n', 'all_n'] },
  ...imported,
};

export function algorithmsFor(name) {
  return [...(cppExamples[name].dependencies ?? []), name];
}

export function returnTypesFor(name) {
  const example = cppExamples[name];
  return example.overloads?.map(overload => overload.returnType) ??
    example.returnTypes ?? [example.returnType ?? 'I'];
}

export function declarationsFor(name) {
  return algorithmsFor(name).flatMap(algorithm =>
    (cppExamples[algorithm].overloads ?? returnTypesFor(algorithm).map(returnType => ({ returnType })))
      .map(signature => ({ algorithm: cppExamples[algorithm].algorithmName ?? algorithm, ...signature })),
  );
}
