import references from './eop-examples.json';
import drafts from './eop-drafts.json';

export const officialPdf = 'https://elementsofprogramming.com/eop.pdf';
export const firstPage = -13;
export const lastPage = 265;
export const firstExamplePage = 21;

export const sections = [
  [-13, "Front matter", "Preliminares"],
  [1, "1 · Foundations", "1 · Fundamentos"],
  [15, "2 · Transformations and Their Orbits", "2 · Transformaciones y sus órbitas"],
  [29, "3 · Associative Operations", "3 · Operaciones asociativas"],
  [47, "4 · Linear Orderings", "4 · Ordenamientos lineales"],
  [63, "5 · Ordered Algebraic Structures", "5 · Estructuras algebraicas ordenadas"],
  [87, "6 · Iterators", "6 · Iteradores"],
  [113, "7 · Coordinate Structures", "7 · Estructuras de coordenadas"],
  [131, "8 · Coordinates with Mutable Successors", "8 · Coordenadas con sucesores mutables"],
  [147, "9 · Copying", "9 · Copia"],
  [167, "10 · Rearrangements", "10 · Reordenamientos"],
  [189, "11 · Partition and Merging", "11 · Partición y fusión"],
  [207, "12 · Composite Objects", "12 · Objetos compuestos"],
  [225, "Afterword", "Epílogo"],
  [229, "A · Mathematical Notation", "A · Notación matemática"],
  [231, "B · Programming Language", "B · Lenguaje de programación"],
  [241, "Bibliography", "Bibliografía"],
  [247, "Index", "Índice"],
] as const;

const frontMatterLabels = ["i", "ii", "iii", "iv", "v", "vi", "vii", "viii", "ix", "x", "xi", "xii", "xiii", "xiv"];

export const pageLabel = (page: number) => page > 0
  ? String(page)
  : frontMatterLabels[page - firstPage];

export function pageFromLabel(value: string): number | undefined {
  const label = value.trim().toLowerCase();
  const romanIndex = frontMatterLabels.indexOf(label);
  if (romanIndex >= 0) return firstPage + romanIndex;
  const number = Number(label);
  if (/^\d+$/.test(label) && number >= 1 && number <= lastPage) return number;
}

export interface BookExample {
  label: string;
  kind?: 'project' | 'exercise';
  itemNumber?: string;
  example?: string;
  es?: string;
  draft?: string;
  match?: 'reference' | 'listing' | 'mention' | 'chapter';
}

export const draftPages = drafts as Record<string, { page: number; match: NonNullable<BookExample['match']> }[]>;

const draftsByPage = new Map<number, BookExample[]>();
for (const [draft, pages] of Object.entries(draftPages)) {
  for (const { page, match } of pages) {
    if (!draftsByPage.has(page)) draftsByPage.set(page, []);
    draftsByPage.get(page)!.push({ label: draft, draft, match });
  }
}

const examples = (...names: string[]): BookExample[] =>
  names.map(name => ({ label: name, example: name }));

const pilotPages: Partial<Record<number, BookExample[]>> = {
  16: [
    { label: 'abs(x)', example: 'abs' },
    { label: 'euclidean_norm(x, y)', example: 'euclidean_norm' },
    { label: 'euclidean_norm(x, y, z)', example: 'euclidean_norm_3' },
  ],
  17: [{ kind: 'exercise', itemNumber: '2.1', label: '32-bit addition', es: 'Suma de 32 bits', example: 'addition_defined_int32' }],
  18: examples('power_unary'),
  21: examples('collision_point'),
  22: examples('collision_point', 'terminating'),
  23: examples('collision_point_nonterminating_orbit'),
  24: examples('circular_nonterminating_orbit', 'circular'),
  25: examples('convergent_point', 'connection_point_nonterminating_orbit'),
  26: [
    ...examples('connection_point'),
    { kind: 'exercise', itemNumber: '2.2', label: 'orbits_intersect', example: 'orbits_intersect' },
    { kind: 'exercise', itemNumber: '2.3', label: 'convergent_point_guarded', example: 'convergent_point_guarded' },
  ],
  27: examples('orbit_structure_nonterminating_orbit', 'orbit_structure'),
  110: examples('find_subsequence_naive', 'find_subsequence_n_naive', 'find_subsequence_n_naive_1')
    .map(entry => ({ ...entry, kind: 'project', itemNumber: '6.2' })),
};

// In the authors' edition, the PDF's page 15 is printed page 1.
export const pdfPage = (page: number) => page + 14;

const pending = (...names: string[]): BookExample[] => names.map(label => ({ label }));

// Book listings, exercises and projects without a matching example in the lab.
const pendingPages: Partial<Record<number, BookExample[]>> = {
  28: [
    { kind: 'exercise', itemNumber: '2.5', label: 'Generator orbit sizes', es: 'Tamaños de órbita de generadores' },
    { kind: 'exercise', itemNumber: '2.6', label: 'Orbit algorithms with actions', es: 'Órbitas con acciones' },
    { kind: 'project', itemNumber: '2.1', label: 'Cycle detection', es: 'Detección de ciclos' },
  ],
  31: pending('power_left_associated', 'power_right_associated'),
  32: pending('power_0'),
  33: pending('power_1', 'power_accumulate_0'),
  34: pending('power_accumulate_1', 'power_accumulate_2'),
  35: pending('power_accumulate_3', 'power_accumulate_4'),
  36: pending('power_accumulate_positive_0', 'power_accumulate_5', 'power_2'),
  37: pending('power_3'),
  38: [{ kind: 'exercise', itemNumber: '3.2', label: 'Integral specializations', es: 'Especializaciones para enteros' }],
  39: pending('power_accumulate', 'power (positive exponent)'),
  40: pending('power (with identity)'),
  43: pending('fibonacci_matrix_multiply'),
  44: [...pending('fibonacci'), { kind: 'exercise', itemNumber: '3.3', label: 'Accumulate-based rewrites', es: 'Variantes con acumulación' }],
  45: [{ kind: 'project', itemNumber: '3.2', label: 'Linear recurrence sequences', es: 'Sucesiones de recurrencia lineal' }],
  58: [{ kind: 'project', itemNumber: '4.2', label: 'Stable sorting and merging', es: 'Ordenamiento y fusión estables' }],
  61: [{ kind: 'exercise', itemNumber: '4.8', label: 'Three-way comparison', es: 'Comparación de tres vías' }],
  110: [{ kind: 'project', itemNumber: '6.2', label: 'Subsequence search family', es: 'Búsqueda de subsecuencias' }],
  115: pending('weight_recursive', 'height_recursive'),
  116: pending('traverse_nonempty'),
  117: pending('is_left_successor'),
  118: pending('is_right_successor', 'traverse_step'),
  119: pending('reachable', 'weight'),
  120: [...pending('height'), { kind: 'exercise', itemNumber: '7.2', label: 'Weight by visit kind', es: 'Peso por tipo de visita' }],
  121: [
    { kind: 'exercise', itemNumber: '7.3', label: 'Acyclic graph check', es: 'Comprobación de grafo acíclico' },
    { kind: 'project', itemNumber: '7.1', label: 'Algorithms for bifurcate coordinates', es: 'Algoritmos para coordenadas bifurcadas' },
    { kind: 'project', itemNumber: '7.2', label: 'Iterator for bifurcate coordinates', es: 'Iterador para coordenadas bifurcadas' },
  ],
  123: pending('bifurcate_isomorphic_nonempty', 'bifurcate_isomorphic'),
  125: pending('bifurcate_equivalent_nonempty'),
  126: pending('bifurcate_equivalent'),
  128: [
    ...pending('bifurcate_compare'),
    { kind: 'exercise', itemNumber: '7.6', label: 'bifurcate_compare_nonempty' },
  ],
  129: [{ kind: 'project', itemNumber: '7.3', label: 'Coordinate structure and comparisons', es: 'Estructura de coordenadas y comparaciones' }],
  133: pending('advance_tail'),
  134: pending('find_last'),
  135: pending('split_linked'),
  136: pending('combine_linked_nonempty'),
  137: [{ kind: 'exercise', itemNumber: '8.2', label: 'combine_linked' }],
  138: pending('reverse_append', 'partition_linked'),
  139: pending('merge_linked_nonempty'),
  140: pending('sort_linked_nonempty_n'),
  141: [{ kind: 'exercise', itemNumber: '8.4', label: 'Linked unique', es: 'unique sobre rangos enlazados' }],
  143: pending('tree_rotate', 'traverse_rotating'),
  144: pending('weight_rotating'),
  145: pending('traverse_phased_rotating'),
  146: [{ kind: 'project', itemNumber: '8.1', label: 'Binary-tree comparisons with rotations', es: 'Comparación de árboles mediante rotaciones' }],
  162: [{ kind: 'project', itemNumber: '9.1', label: 'Abstract optimized copying', es: 'Copia optimizada con algoritmos abstractos' }],
  171: [
    { kind: 'exercise', itemNumber: '10.4', label: 'Rearrangement with marking', es: 'Reordenamiento con marcas' },
    { kind: 'exercise', itemNumber: '10.5', label: 'Rearrangement with constant storage', es: 'Reordenamiento con espacio constante' },
  ],
  186: [
    { kind: 'project', itemNumber: '10.1', label: 'Adaptive rotation selector', es: 'Selección adaptativa de rotación' },
    { kind: 'project', itemNumber: '10.2', label: 'Position-based rearrangement library', es: 'Biblioteca de reordenamientos por posición' },
  ],
  205: [{ kind: 'project', itemNumber: '11.1', label: 'Sorting library from abstract components', es: 'Biblioteca de ordenamiento por componentes' }],
  208: [{ kind: 'exercise', itemNumber: '12.1', label: 'pair ordering', es: 'Orden de pair' }, { kind: 'exercise', itemNumber: '12.2', label: 'triple' }],
  210: [{ kind: 'exercise', itemNumber: '12.3', label: 'Array comparisons', es: 'Comparaciones de arrays' }, { kind: 'exercise', itemNumber: '12.4', label: 'Array ordering', es: 'Orden de arrays' }],
  211: [{ kind: 'exercise', itemNumber: '12.5', label: 'Empty array', es: 'Array vacío' }],
  214: [{ kind: 'exercise', itemNumber: '12.6', label: 'Property projection', es: 'Proyección de una propiedad' }],
  219: [{ kind: 'exercise', itemNumber: '12.8', label: 'Capacity and reserve', es: 'Capacidad y reserva' }],
  220: [
    { kind: 'project', itemNumber: '12.2', label: 'Dynamic sequence interfaces', es: 'Interfaces para secuencias dinámicas' },
    { kind: 'project', itemNumber: '12.3', label: 'Dynamic sequence library', es: 'Biblioteca de secuencias dinámicas' },
  ],
  223: [
    { kind: 'exercise', itemNumber: '12.9', label: 'Iterator adapter', es: 'Adaptador de iteradores' },
    { kind: 'project', itemNumber: '12.5', label: 'Library based on underlying types', es: 'Biblioteca basada en tipos subyacentes' },
  ],
};

const referencedPages: Partial<Record<number, string[]>> = references;

// Several examples can implement variants of the same exercise.
const exerciseNumbers = new Map(Object.entries({
  '2.1': ['addition_defined_int32'],
  '2.2': ['orbits_intersect'],
  '2.3': ['convergent_point_guarded'],
  '4.4': ['select_2_4'],
  '4.5': ['median_5_adaptive'],
  '5.3': ['stein_gcd', 'stein_gcd_nonnegative'],
  '6.1': ['all', 'not_all', 'none', 'some'],
  '6.2': ['count_if_for_each'],
  '6.3': [
    'find_n', 'find_if_n', 'find_not_n', 'find_if_not_n',
    'all_n', 'not_all_n', 'none_n', 'some_n',
    'count_if_n', 'count_if_n_basis', 'count_if_not_n', 'count_if_not_n_basis',
    'reduce_n', 'reduce_n_projected', 'reduce_nonempty_n', 'reduce_nonempty_n_projected',
    'reduce_nonzeroes_n', 'reduce_nonzeroes_n_projected',
  ],
  '6.5': ['find_mismatch', 'find_mismatch_n', 'find_mismatch_bounded_n', 'find_mismatch_n_bounded'],
  '6.6': ['partitioned_n'],
  '6.7': ['equal_range'],
  '6.8': ['find_backward_if'],
  '6.9': ['palindrome_bidirectional'],
  '9.5': ['combine_copy_n', 'combine_copy_backward_n'],
  '10.3': ['cycle_to_2n_1'],
  '11.1': ['partitioned_at_point'],
  '11.2': ['potential_partition_point'],
  '11.3': ['partition_semistable'],
  '11.5': ['partition_semistable_nonempty'],
  '11.6': ['partition_forward'],
  '11.7': ['partition_single_cycle'],
  '11.8': ['partition_sentinel'],
  '11.9': ['partition_single_cycle_sentinel'],
  '11.10': ['partition_stable_n_adaptive'],
  '11.11': ['sort_linked_nonempty_n_iterative'],
  '11.12': ['reverse_n_adaptive_iterative'],
  '11.13': ['partition_stable_n_iterative'],
}).flatMap(([number, names]) => names.map(name => [name, number] as const)));

export function pageExamples(page: number, includeDrafts = false): BookExample[] {
  const curated = pilotPages[page] ?? [];
  const cited = (referencedPages[page] ?? []).filter(
    name => !curated.some(entry => entry.example === name),
  );
  const known = [...curated, ...examples(...cited)];
  const drafts = includeDrafts ? (draftsByPage.get(page) ?? []).filter(
    draft => !known.some(entry => entry.example === draft.draft),
  ) : [];
  const pending = (pendingPages[page] ?? []).filter(
    entry => entry.kind || !drafts.some(draft => draft.draft === entry.label),
  );
  return [...known, ...pending, ...drafts].map(entry => {
    if (entry.kind) return entry;
    const itemNumber = exerciseNumbers.get(entry.example ?? entry.draft ?? '');
    return itemNumber ? { ...entry, kind: 'exercise', itemNumber } : entry;
  });
}
