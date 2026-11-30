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
  17: [{ kind: 'exercise', label: '2.1 · 32-bit addition', es: '2.1 · Suma de 32 bits', example: 'addition_defined_int32' }],
  18: examples('power_unary'),
  21: examples('collision_point'),
  22: examples('collision_point', 'terminating'),
  23: examples('collision_point_nonterminating_orbit'),
  24: examples('circular_nonterminating_orbit', 'circular'),
  25: examples('convergent_point', 'connection_point_nonterminating_orbit'),
  26: [
    ...examples('connection_point'),
    { kind: 'exercise', label: '2.2 · orbits_intersect', example: 'orbits_intersect' },
    { kind: 'exercise', label: '2.3 · convergent_point_guarded', example: 'convergent_point_guarded' },
  ],
  27: examples('orbit_structure_nonterminating_orbit', 'orbit_structure'),
  110: examples('find_subsequence_naive', 'find_subsequence_n_naive', 'find_subsequence_n_naive_1')
    .map(entry => ({ ...entry, kind: 'project' })),
};

// In the authors' edition, the PDF's page 15 is printed page 1.
export const pdfPage = (page: number) => page + 14;

const pending = (...names: string[]): BookExample[] => names.map(label => ({ label }));

// Book listings, exercises and projects without a matching example in the lab.
const pendingPages: Partial<Record<number, BookExample[]>> = {
  28: [
    { kind: 'exercise', label: '2.5 · Generator orbit sizes', es: '2.5 · Tamaños de órbita de generadores' },
    { kind: 'exercise', label: '2.6 · Orbit algorithms with actions', es: '2.6 · Órbitas con acciones' },
    { kind: 'project', label: 'Project 2.1 · Cycle detection', es: 'Proyecto 2.1 · Detección de ciclos' },
  ],
  31: pending('power_left_associated', 'power_right_associated'),
  32: pending('power_0'),
  33: pending('power_1', 'power_accumulate_0'),
  34: pending('power_accumulate_1', 'power_accumulate_2'),
  35: pending('power_accumulate_3', 'power_accumulate_4'),
  36: pending('power_accumulate_positive_0', 'power_accumulate_5', 'power_2'),
  37: pending('power_3'),
  38: [{ kind: 'exercise', label: '3.2 · Integral specializations', es: '3.2 · Especializaciones para enteros' }],
  39: pending('power_accumulate', 'power (positive exponent)'),
  40: pending('power (with identity)'),
  43: pending('fibonacci_matrix_multiply'),
  44: [...pending('fibonacci'), { kind: 'exercise', label: '3.3 · Accumulate-based rewrites', es: '3.3 · Variantes con acumulación' }],
  45: [{ kind: 'project', label: 'Project 3.2 · Linear recurrence sequences', es: 'Proyecto 3.2 · Sucesiones de recurrencia lineal' }],
  58: [{ kind: 'project', label: 'Project 4.2 · Stable sorting and merging', es: 'Proyecto 4.2 · Ordenamiento y fusión estables' }],
  61: [{ kind: 'exercise', label: '4.8 · Three-way comparison', es: '4.8 · Comparación de tres vías' }],
  110: [{ kind: 'project', label: 'Project 6.2 · Subsequence search family', es: 'Proyecto 6.2 · Búsqueda de subsecuencias' }],
  115: pending('weight_recursive', 'height_recursive'),
  116: pending('traverse_nonempty'),
  117: pending('is_left_successor'),
  118: pending('is_right_successor', 'traverse_step'),
  119: pending('reachable', 'weight'),
  120: [...pending('height'), { kind: 'exercise', label: '7.2 · Weight by visit kind', es: '7.2 · Peso por tipo de visita' }],
  121: [
    { kind: 'exercise', label: '7.3 · Acyclic graph check', es: '7.3 · Comprobación de grafo acíclico' },
    { kind: 'project', label: 'Project 7.1 · Algorithms for bifurcate coordinates', es: 'Proyecto 7.1 · Algoritmos para coordenadas bifurcadas' },
    { kind: 'project', label: 'Project 7.2 · Iterator for bifurcate coordinates', es: 'Proyecto 7.2 · Iterador para coordenadas bifurcadas' },
  ],
  123: pending('bifurcate_isomorphic_nonempty', 'bifurcate_isomorphic'),
  125: pending('bifurcate_equivalent_nonempty'),
  126: pending('bifurcate_equivalent'),
  128: [
    ...pending('bifurcate_compare'),
    { kind: 'exercise', label: '7.6 · bifurcate_compare_nonempty' },
  ],
  129: [{ kind: 'project', label: 'Project 7.3 · Coordinate structure and comparisons', es: 'Proyecto 7.3 · Estructura de coordenadas y comparaciones' }],
  133: pending('advance_tail'),
  134: pending('find_last'),
  135: pending('split_linked'),
  136: pending('combine_linked_nonempty'),
  137: [{ kind: 'exercise', label: '8.2 · combine_linked' }],
  138: pending('reverse_append', 'partition_linked'),
  139: pending('merge_linked_nonempty'),
  140: pending('sort_linked_nonempty_n'),
  141: [{ kind: 'exercise', label: '8.4 · Linked unique', es: '8.4 · unique sobre rangos enlazados' }],
  143: pending('tree_rotate', 'traverse_rotating'),
  144: pending('weight_rotating'),
  145: pending('traverse_phased_rotating'),
  146: [{ kind: 'project', label: 'Project 8.1 · Binary-tree comparisons with rotations', es: 'Proyecto 8.1 · Comparación de árboles mediante rotaciones' }],
  162: [{ kind: 'project', label: 'Project 9.1 · Abstract optimized copying', es: 'Proyecto 9.1 · Copia optimizada con algoritmos abstractos' }],
  171: [
    { kind: 'exercise', label: '10.4 · Rearrangement with marking', es: '10.4 · Reordenamiento con marcas' },
    { kind: 'exercise', label: '10.5 · Rearrangement with constant storage', es: '10.5 · Reordenamiento con espacio constante' },
  ],
  186: [
    { kind: 'project', label: 'Project 10.1 · Adaptive rotation selector', es: 'Proyecto 10.1 · Selección adaptativa de rotación' },
    { kind: 'project', label: 'Project 10.2 · Position-based rearrangement library', es: 'Proyecto 10.2 · Biblioteca de reordenamientos por posición' },
  ],
  205: [{ kind: 'project', label: 'Project 11.1 · Sorting library from abstract components', es: 'Proyecto 11.1 · Biblioteca de ordenamiento por componentes' }],
  208: [{ kind: 'exercise', label: '12.1 · pair ordering', es: '12.1 · Orden de pair' }, { kind: 'exercise', label: '12.2 · triple' }],
  210: [{ kind: 'exercise', label: '12.3 · Array comparisons', es: '12.3 · Comparaciones de arrays' }, { kind: 'exercise', label: '12.4 · Array ordering', es: '12.4 · Orden de arrays' }],
  211: [{ kind: 'exercise', label: '12.5 · Empty array', es: '12.5 · Array vacío' }],
  214: [{ kind: 'exercise', label: '12.6 · Property projection', es: '12.6 · Proyección de una propiedad' }],
  219: [{ kind: 'exercise', label: '12.8 · Capacity and reserve', es: '12.8 · Capacidad y reserva' }],
  220: [
    { kind: 'project', label: 'Project 12.2 · Dynamic sequence interfaces', es: 'Proyecto 12.2 · Interfaces para secuencias dinámicas' },
    { kind: 'project', label: 'Project 12.3 · Dynamic sequence library', es: 'Proyecto 12.3 · Biblioteca de secuencias dinámicas' },
  ],
  223: [
    { kind: 'exercise', label: '12.9 · Iterator adapter', es: '12.9 · Adaptador de iteradores' },
    { kind: 'project', label: 'Project 12.5 · Library based on underlying types', es: 'Proyecto 12.5 · Biblioteca basada en tipos subyacentes' },
  ],
};

const referencedPages: Partial<Record<number, string[]>> = references;

// Executable exercise examples shared between the reader and the standalone lab.
const exerciseExamples = new Set([
  'addition_defined_int32', 'orbits_intersect', 'convergent_point_guarded',
  // Chapters 4 and 5.
  'select_2_4', 'median_5_adaptive', 'stein_gcd', 'stein_gcd_nonnegative',
  // Chapter 6.
  'all', 'not_all', 'none', 'some', 'count_if_for_each',
  'find_n', 'find_if_n', 'find_not_n', 'find_if_not_n',
  'all_n', 'not_all_n', 'none_n', 'some_n',
  'count_if_n', 'count_if_n_basis', 'count_if_not_n', 'count_if_not_n_basis',
  'reduce_n', 'reduce_n_projected', 'reduce_nonempty_n', 'reduce_nonempty_n_projected',
  'reduce_nonzeroes_n', 'reduce_nonzeroes_n_projected',
  'find_mismatch', 'find_mismatch_n', 'find_mismatch_bounded_n', 'find_mismatch_n_bounded',
  'partitioned_n', 'equal_range', 'find_backward_if', 'palindrome_bidirectional',
  // Chapters 9 through 11.
  'combine_copy_n', 'combine_copy_backward_n', 'cycle_to_2n_1',
  'partitioned_at_point', 'potential_partition_point', 'partition_semistable',
  'partition_semistable_nonempty', 'partition_forward', 'partition_single_cycle',
  'partition_sentinel', 'partition_single_cycle_sentinel', 'partition_stable_n_adaptive',
  'sort_linked_nonempty_n_iterative', 'reverse_n_adaptive_iterative', 'partition_stable_n_iterative',
]);

export function pageExamples(page: number, includeDrafts = false): BookExample[] {
  const curated = pilotPages[page] ?? [];
  const cited = (referencedPages[page] ?? []).filter(
    name => !curated.some(entry => entry.example === name),
  );
  const known = [...curated, ...examples(...cited)];
  const drafts = includeDrafts ? (draftsByPage.get(page) ?? []).filter(
    draft => !known.some(entry => entry.example === draft.draft),
  ) : [];
  const pending = (pendingPages[page] ?? []).filter(entry => !drafts.some(draft => draft.draft === entry.label));
  return [...known, ...pending, ...drafts].map(entry =>
    !entry.kind && exerciseExamples.has(entry.example ?? entry.draft ?? '')
      ? { ...entry, kind: 'exercise' }
      : entry,
  );
}
