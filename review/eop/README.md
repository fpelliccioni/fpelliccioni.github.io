# Elements of Programming · borradores C++

Este índice reúne 282 archivos con 391 definiciones extraídas del [encabezado oficial eop.h](https://elementsofprogramming.com/code/eop.h). Los archivos conservan juntas las sobrecargas del mismo nombre.

Son los borradores que generó `npm run import:eop` para revisión. La compilación y la integración con el lab se validan al incorporar cada ejemplo.

Para el ejercicio 6.3 de la página 99, el lab usa [all_n](candidates/all_n.cpp), [find_if_n](candidates/find_if_n.cpp) y [find_if_not_n](candidates/find_if_not_n.cpp), adaptados del piloto C++.

Cada algoritmo tiene su `__run.cpp` aparte. El índice incluye los intentos generados desde TypeScript y el resultado de la última revisión. Los candidatos aparecen por defecto en el [EoP interactivo](https://componentsprogramming.com/eop-interactivo/).

Las versiones manuales anteriores están en [src/lab/cpp](../../src/lab/cpp). Podés abrirlas con el parámetro `cpp=manual`, por ejemplo en el [laboratorio de `find_if`](https://componentsprogramming.com/algoritmos/?snippet=find_if&impl=cpp&cpp=manual).

[Ejemplo de norma euclidiana en 3D](candidates/euclidean_norm_3__run.cpp) · [Inventario con las líneas del original](inventory.json) · [Aviso de copyright y licencia](candidates/NOTICE.md)

## Capítulos

- [Capítulo 1](#capítulo-1) · 4 archivos
- [Capítulo 2](#capítulo-2) · 14 archivos
- [Capítulo 3](#capítulo-3) · 18 archivos
- [Capítulo 4](#capítulo-4) · 15 archivos
- [Capítulo 5](#capítulo-5) · 18 archivos
- [Capítulo 6](#capítulo-6) · 36 archivos
- [Capítulo 7](#capítulo-7) · 24 archivos
- [Capítulo 8](#capítulo-8) · 12 archivos
- [Capítulo 9](#capítulo-9) · 40 archivos
- [Capítulo 10](#capítulo-10) · 26 archivos
- [Capítulo 11](#capítulo-11) · 26 archivos
- [Capítulo 12](#capítulo-12) · 49 archivos

## Capítulo 1

| Archivo | Ejemplo C++ | Definiciones | Páginas verificadas |
| --- | --- | ---: | --- |
| [plus_0.cpp](candidates/plus_0.cpp) | [run()](candidates/plus_0__run.cpp) · Vacío | 1 |  |
| [plus_1.cpp](candidates/plus_1.cpp) | [run()](candidates/plus_1__run.cpp) · Vacío | 1 |  |
| [plus_2.cpp](candidates/plus_2.cpp) | [run()](candidates/plus_2__run.cpp) · Vacío | 1 |  |
| [square.cpp](candidates/square.cpp) | [run()](candidates/square__run.cpp) · Vacío | 2 |  |

## Capítulo 2

| Archivo | Ejemplo C++ | Definiciones | Páginas verificadas |
| --- | --- | ---: | --- |
| [circular.cpp](candidates/circular.cpp) | [run()](candidates/circular__run.cpp) · Compilación pendiente | 1 | 25 |
| [circular_nonterminating_orbit.cpp](candidates/circular_nonterminating_orbit.cpp) | [run()](candidates/circular_nonterminating_orbit__run.cpp) · Compilación pendiente | 1 | 24 |
| [collision_point.cpp](candidates/collision_point.cpp) | [run()](candidates/collision_point__run.cpp) · Compilación pendiente | 1 | 21 |
| [collision_point_nonterminating_orbit.cpp](candidates/collision_point_nonterminating_orbit.cpp) | [run()](candidates/collision_point_nonterminating_orbit__run.cpp) · Compilación pendiente | 1 | 23 |
| [connection_point.cpp](candidates/connection_point.cpp) | [run()](candidates/connection_point__run.cpp) · Compilación pendiente | 1 | 26 |
| [connection_point_nonterminating_orbit.cpp](candidates/connection_point_nonterminating_orbit.cpp) | [run()](candidates/connection_point_nonterminating_orbit__run.cpp) · Compilación pendiente | 1 | 25, 26 |
| [convergent_point.cpp](candidates/convergent_point.cpp) | [run()](candidates/convergent_point__run.cpp) · Compilación pendiente | 1 | 25 |
| [convergent_point_guarded.cpp](candidates/convergent_point_guarded.cpp) | [run()](candidates/convergent_point_guarded__run.cpp) · Compilación pendiente | 1 | 26 |
| [distance.cpp](candidates/distance.cpp) | [run()](candidates/distance__run.cpp) · Vacío | 1 |  |
| [euclidean_norm.cpp](candidates/euclidean_norm.cpp) | [run()](candidates/euclidean_norm__run.cpp) · Validado | 2 | 16 |
| [orbit_structure.cpp](candidates/orbit_structure.cpp) | [run()](candidates/orbit_structure__run.cpp) · Compilación pendiente | 1 | 27 |
| [orbit_structure_nonterminating_orbit.cpp](candidates/orbit_structure_nonterminating_orbit.cpp) | [run()](candidates/orbit_structure_nonterminating_orbit__run.cpp) · Compilación pendiente | 1 | 27 |
| [power_unary.cpp](candidates/power_unary.cpp) | [run()](candidates/power_unary__run.cpp) · Compilación pendiente | 1 | 18 |
| [terminating.cpp](candidates/terminating.cpp) | [run()](candidates/terminating__run.cpp) · Compilación pendiente | 1 | 23 |

## Capítulo 3

| Archivo | Ejemplo C++ | Definiciones | Páginas verificadas |
| --- | --- | ---: | --- |
| [fibonacci.cpp](candidates/fibonacci.cpp) | [run()](candidates/fibonacci__run.cpp) · Vacío | 1 |  |
| [fibonacci_matrix_multiply.cpp](candidates/fibonacci_matrix_multiply.cpp) | [run()](candidates/fibonacci_matrix_multiply__run.cpp) · Vacío | 1 |  |
| [power.cpp](candidates/power.cpp) | [run()](candidates/power__run.cpp) · Traducción parcial | 2 |  |
| [power_0.cpp](candidates/power_0.cpp) | [run()](candidates/power_0__run.cpp) · Vacío | 1 |  |
| [power_1.cpp](candidates/power_1.cpp) | [run()](candidates/power_1__run.cpp) · Vacío | 1 |  |
| [power_2.cpp](candidates/power_2.cpp) | [run()](candidates/power_2__run.cpp) · Vacío | 1 |  |
| [power_3.cpp](candidates/power_3.cpp) | [run()](candidates/power_3__run.cpp) · Vacío | 1 |  |
| [power_accumulate.cpp](candidates/power_accumulate.cpp) | [run()](candidates/power_accumulate__run.cpp) · Vacío | 1 |  |
| [power_accumulate_0.cpp](candidates/power_accumulate_0.cpp) | [run()](candidates/power_accumulate_0__run.cpp) · Vacío | 1 |  |
| [power_accumulate_1.cpp](candidates/power_accumulate_1.cpp) | [run()](candidates/power_accumulate_1__run.cpp) · Vacío | 1 |  |
| [power_accumulate_2.cpp](candidates/power_accumulate_2.cpp) | [run()](candidates/power_accumulate_2__run.cpp) · Vacío | 1 |  |
| [power_accumulate_3.cpp](candidates/power_accumulate_3.cpp) | [run()](candidates/power_accumulate_3__run.cpp) · Vacío | 1 |  |
| [power_accumulate_4.cpp](candidates/power_accumulate_4.cpp) | [run()](candidates/power_accumulate_4__run.cpp) · Vacío | 1 |  |
| [power_accumulate_5.cpp](candidates/power_accumulate_5.cpp) | [run()](candidates/power_accumulate_5__run.cpp) · Vacío | 1 |  |
| [power_accumulate_positive.cpp](candidates/power_accumulate_positive.cpp) | [run()](candidates/power_accumulate_positive__run.cpp) · Vacío | 1 |  |
| [power_accumulate_positive_0.cpp](candidates/power_accumulate_positive_0.cpp) | [run()](candidates/power_accumulate_positive_0__run.cpp) · Vacío | 1 |  |
| [power_left_associated.cpp](candidates/power_left_associated.cpp) | [run()](candidates/power_left_associated__run.cpp) · Vacío | 1 |  |
| [power_right_associated.cpp](candidates/power_right_associated.cpp) | [run()](candidates/power_right_associated__run.cpp) · Vacío | 1 |  |

## Capítulo 4

| Archivo | Ejemplo C++ | Definiciones | Páginas verificadas |
| --- | --- | ---: | --- |
| [max.cpp](candidates/max.cpp) | [run()](candidates/max__run.cpp) · Vacío | 1 |  |
| [median_5.cpp](candidates/median_5.cpp) | [run()](candidates/median_5__run.cpp) · Traducción parcial | 1 | 58 |
| [min.cpp](candidates/min.cpp) | [run()](candidates/min__run.cpp) · Vacío | 1 |  |
| [select_0_2.cpp](candidates/select_0_2.cpp) | [run()](candidates/select_0_2__run.cpp) · Traducción parcial | 2 | 51 |
| [select_0_3.cpp](candidates/select_0_3.cpp) | [run()](candidates/select_0_3__run.cpp) · Traducción parcial | 1 | 52 |
| [select_1_2.cpp](candidates/select_1_2.cpp) | [run()](candidates/select_1_2__run.cpp) · Traducción parcial | 2 | 51 |
| [select_1_3.cpp](candidates/select_1_3.cpp) | [run()](candidates/select_1_3__run.cpp) · Traducción parcial | 1 | 52, 53 |
| [select_1_3_ab.cpp](candidates/select_1_3_ab.cpp) | [run()](candidates/select_1_3_ab__run.cpp) · Compilación pendiente | 1 | 52, 53 |
| [select_1_4.cpp](candidates/select_1_4.cpp) | [run()](candidates/select_1_4__run.cpp) · Traducción parcial | 2 | 54, 57 |
| [select_1_4_ab.cpp](candidates/select_1_4_ab.cpp) | [run()](candidates/select_1_4_ab__run.cpp) · Traducción parcial | 2 | 57 |
| [select_1_4_ab_cd.cpp](candidates/select_1_4_ab_cd.cpp) | [run()](candidates/select_1_4_ab_cd__run.cpp) · Traducción parcial | 2 | 56, 57 |
| [select_2_3.cpp](candidates/select_2_3.cpp) | [run()](candidates/select_2_3__run.cpp) · Traducción parcial | 1 | 52 |
| [select_2_5.cpp](candidates/select_2_5.cpp) | [run()](candidates/select_2_5__run.cpp) · Traducción parcial | 1 | 58 |
| [select_2_5_ab.cpp](candidates/select_2_5_ab.cpp) | [run()](candidates/select_2_5_ab__run.cpp) · Traducción parcial | 1 | 58 |
| [select_2_5_ab_cd.cpp](candidates/select_2_5_ab_cd.cpp) | [run()](candidates/select_2_5_ab_cd__run.cpp) · Traducción parcial | 1 | 57, 58 |

## Capítulo 5

| Archivo | Ejemplo C++ | Definiciones | Páginas verificadas |
| --- | --- | ---: | --- |
| [abs.cpp](candidates/abs.cpp) | [run()](candidates/abs__run.cpp) · Validado | 1 | 16 |
| [fast_subtractive_gcd.cpp](candidates/fast_subtractive_gcd.cpp) | [run()](candidates/fast_subtractive_gcd__run.cpp) · Validado | 1 | 76 |
| [gcd.cpp](candidates/gcd.cpp) | [run()](candidates/gcd__run.cpp) · Compilación pendiente | 2 |  |
| [largest_doubling.cpp](candidates/largest_doubling.cpp) | [run()](candidates/largest_doubling__run.cpp) · Validado | 1 | 73 |
| [quotient_remainder.cpp](candidates/quotient_remainder.cpp) | [run()](candidates/quotient_remainder__run.cpp) · Traducción parcial | 1 |  |
| [quotient_remainder_nonnegative.cpp](candidates/quotient_remainder_nonnegative.cpp) | [run()](candidates/quotient_remainder_nonnegative__run.cpp) · Validado | 1 | 79, 80 |
| [quotient_remainder_nonnegative_iterative.cpp](candidates/quotient_remainder_nonnegative_iterative.cpp) | [run()](candidates/quotient_remainder_nonnegative_iterative__run.cpp) · Validado | 1 | 80 |
| [remainder.cpp](candidates/remainder.cpp) | [run()](candidates/remainder__run.cpp) · Traducción parcial | 1 |  |
| [remainder_nonnegative.cpp](candidates/remainder_nonnegative.cpp) | [run()](candidates/remainder_nonnegative__run.cpp) · Validado | 1 | 72 |
| [remainder_nonnegative_fibonacci.cpp](candidates/remainder_nonnegative_fibonacci.cpp) | [run()](candidates/remainder_nonnegative_fibonacci__run.cpp) · Vacío | 1 |  |
| [remainder_nonnegative_iterative.cpp](candidates/remainder_nonnegative_iterative.cpp) | [run()](candidates/remainder_nonnegative_iterative__run.cpp) · Validado | 1 | 72 |
| [remainder_nonnegative_with_largest_doubling.cpp](candidates/remainder_nonnegative_with_largest_doubling.cpp) | [run()](candidates/remainder_nonnegative_with_largest_doubling__run.cpp) · Vacío | 1 |  |
| [remainder_recursive.cpp](candidates/remainder_recursive.cpp) | [run()](candidates/remainder_recursive__run.cpp) · Vacío | 1 |  |
| [slow_quotient.cpp](candidates/slow_quotient.cpp) | [run()](candidates/slow_quotient__run.cpp) · Validado | 1 | 71 |
| [slow_remainder.cpp](candidates/slow_remainder.cpp) | [run()](candidates/slow_remainder__run.cpp) · Validado | 1 | 70 |
| [stein_gcd_nonnegative.cpp](candidates/stein_gcd_nonnegative.cpp) | [run()](candidates/stein_gcd_nonnegative__run.cpp) · Compilación pendiente | 1 | 79 |
| [subtractive_gcd.cpp](candidates/subtractive_gcd.cpp) | [run()](candidates/subtractive_gcd__run.cpp) · Validado | 1 | 75, 76 |
| [subtractive_gcd_nonzero.cpp](candidates/subtractive_gcd_nonzero.cpp) | [run()](candidates/subtractive_gcd_nonzero__run.cpp) · Vacío | 1 |  |

## Capítulo 6

| Archivo | Ejemplo C++ | Definiciones | Páginas verificadas |
| --- | --- | ---: | --- |
| [all.cpp](candidates/all.cpp) | [run()](candidates/all__run.cpp) · Validado | 1 | 95 |
| [count.cpp](candidates/count.cpp) | [run()](candidates/count__run.cpp) · Vacío | 2 |  |
| [count_if.cpp](candidates/count_if.cpp) | [run()](candidates/count_if__run.cpp) · Validado | 2 | 95 |
| [count_if_not.cpp](candidates/count_if_not.cpp) | [run()](candidates/count_if_not__run.cpp) · Validado | 2 | 95 |
| [count_not.cpp](candidates/count_not.cpp) | [run()](candidates/count_not__run.cpp) · Vacío | 2 |  |
| [find.cpp](candidates/find.cpp) | [run()](candidates/find__run.cpp) · Validado | 1 | 94 |
| [find_adjacent_mismatch.cpp](candidates/find_adjacent_mismatch.cpp) | [run()](candidates/find_adjacent_mismatch__run.cpp) · Traducción parcial | 1 | 100 |
| [find_adjacent_mismatch_forward.cpp](candidates/find_adjacent_mismatch_forward.cpp) | [run()](candidates/find_adjacent_mismatch_forward__run.cpp) · Traducción parcial | 1 | 103 |
| [find_backward_if.cpp](candidates/find_backward_if.cpp) | [run()](candidates/find_backward_if__run.cpp) · Validado | 1 | 108, 109 |
| [find_backward_if_not.cpp](candidates/find_backward_if_not.cpp) | [run()](candidates/find_backward_if_not__run.cpp) · Vacío | 1 |  |
| [find_backward_if_not_unguarded.cpp](candidates/find_backward_if_not_unguarded.cpp) | [run()](candidates/find_backward_if_not_unguarded__run.cpp) · Validado | 1 | 192 |
| [find_backward_if_unguarded.cpp](candidates/find_backward_if_unguarded.cpp) | [run()](candidates/find_backward_if_unguarded__run.cpp) · Vacío | 1 |  |
| [find_if.cpp](candidates/find_if.cpp) | [run()](candidates/find_if__run.cpp) · Validado | 1 | 94, 95 |
| [find_if_not.cpp](candidates/find_if_not.cpp) | [run()](candidates/find_if_not__run.cpp) · Validado | 1 | 95 |
| [find_if_not_unguarded.cpp](candidates/find_if_not_unguarded.cpp) | [run()](candidates/find_if_not_unguarded__run.cpp) · Validado | 1 | 99 |
| [find_if_unguarded.cpp](candidates/find_if_unguarded.cpp) | [run()](candidates/find_if_unguarded__run.cpp) · Validado | 1 | 99 |
| [find_mismatch.cpp](candidates/find_mismatch.cpp) | [run()](candidates/find_mismatch__run.cpp) · Validado | 1 | 99, 100 |
| [find_n.cpp](candidates/find_n.cpp) | [run()](candidates/find_n__run.cpp) · Validado | 1 | 98, 99 |
| [find_not.cpp](candidates/find_not.cpp) | [run()](candidates/find_not__run.cpp) · Validado | 1 | 94 |
| [for_each.cpp](candidates/for_each.cpp) | [run()](candidates/for_each__run.cpp) · Validado | 1 | 94 |
| [for_each_n.cpp](candidates/for_each_n.cpp) | [run()](candidates/for_each_n__run.cpp) · Traducción parcial | 1 | 98 |
| [increasing_range.cpp](candidates/increasing_range.cpp) | [run()](candidates/increasing_range__run.cpp) · Vacío | 1 |  |
| [increment.cpp](candidates/increment.cpp) | [run()](candidates/increment__run.cpp) · Vacío | 1 |  |
| [lower_bound_n.cpp](candidates/lower_bound_n.cpp) | [run()](candidates/lower_bound_n__run.cpp) · Compilación pendiente | 1 | 105, 106 |
| [none.cpp](candidates/none.cpp) | [run()](candidates/none__run.cpp) · Validado | 1 | 95 |
| [not_all.cpp](candidates/not_all.cpp) | [run()](candidates/not_all__run.cpp) · Validado | 1 | 95 |
| [partition_point.cpp](candidates/partition_point.cpp) | [run()](candidates/partition_point__run.cpp) · Compilación pendiente | 1 |  |
| [partition_point_n.cpp](candidates/partition_point_n.cpp) | [run()](candidates/partition_point_n__run.cpp) · Compilación pendiente | 1 | 104 |
| [partitioned.cpp](candidates/partitioned.cpp) | [run()](candidates/partitioned__run.cpp) · Traducción parcial | 1 | 102 |
| [reduce.cpp](candidates/reduce.cpp) | [run()](candidates/reduce__run.cpp) · Compilación pendiente | 3 | 97 |
| [reduce_nonempty.cpp](candidates/reduce_nonempty.cpp) | [run()](candidates/reduce_nonempty__run.cpp) · Traducción parcial | 2 | 96, 97 |
| [reduce_nonzeroes.cpp](candidates/reduce_nonzeroes.cpp) | [run()](candidates/reduce_nonzeroes__run.cpp) · Compilación pendiente | 2 | 97, 98 |
| [relation_preserving.cpp](candidates/relation_preserving.cpp) | [run()](candidates/relation_preserving__run.cpp) · Vacío | 1 |  |
| [some.cpp](candidates/some.cpp) | [run()](candidates/some__run.cpp) · Validado | 1 | 95 |
| [strictly_increasing_range.cpp](candidates/strictly_increasing_range.cpp) | [run()](candidates/strictly_increasing_range__run.cpp) · Vacío | 1 |  |
| [upper_bound_n.cpp](candidates/upper_bound_n.cpp) | [run()](candidates/upper_bound_n__run.cpp) · Compilación pendiente | 1 | 106 |

## Capítulo 7

| Archivo | Ejemplo C++ | Definiciones | Páginas verificadas |
| --- | --- | ---: | --- |
| [bifurcate_compare.cpp](candidates/bifurcate_compare.cpp) | [run()](candidates/bifurcate_compare__run.cpp) · Vacío | 1 |  |
| [bifurcate_compare_nonempty.cpp](candidates/bifurcate_compare_nonempty.cpp) | [run()](candidates/bifurcate_compare_nonempty__run.cpp) · Vacío | 1 |  |
| [bifurcate_equal.cpp](candidates/bifurcate_equal.cpp) | [run()](candidates/bifurcate_equal__run.cpp) · Vacío | 1 |  |
| [bifurcate_equivalent.cpp](candidates/bifurcate_equivalent.cpp) | [run()](candidates/bifurcate_equivalent__run.cpp) · Vacío | 1 |  |
| [bifurcate_equivalent_nonempty.cpp](candidates/bifurcate_equivalent_nonempty.cpp) | [run()](candidates/bifurcate_equivalent_nonempty__run.cpp) · Vacío | 1 |  |
| [bifurcate_isomorphic.cpp](candidates/bifurcate_isomorphic.cpp) | [run()](candidates/bifurcate_isomorphic__run.cpp) · Vacío | 1 |  |
| [bifurcate_isomorphic_nonempty.cpp](candidates/bifurcate_isomorphic_nonempty.cpp) | [run()](candidates/bifurcate_isomorphic_nonempty__run.cpp) · Vacío | 1 |  |
| [bifurcate_less.cpp](candidates/bifurcate_less.cpp) | [run()](candidates/bifurcate_less__run.cpp) · Vacío | 1 |  |
| [bifurcate_shape_compare.cpp](candidates/bifurcate_shape_compare.cpp) | [run()](candidates/bifurcate_shape_compare__run.cpp) · Vacío | 1 |  |
| [height.cpp](candidates/height.cpp) | [run()](candidates/height__run.cpp) · Vacío | 1 |  |
| [height_recursive.cpp](candidates/height_recursive.cpp) | [run()](candidates/height_recursive__run.cpp) · Vacío | 1 |  |
| [is_left_successor.cpp](candidates/is_left_successor.cpp) | [run()](candidates/is_left_successor__run.cpp) · Vacío | 1 |  |
| [is_right_successor.cpp](candidates/is_right_successor.cpp) | [run()](candidates/is_right_successor__run.cpp) · Vacío | 1 |  |
| [lexicographical_compare.cpp](candidates/lexicographical_compare.cpp) | [run()](candidates/lexicographical_compare__run.cpp) · Validado | 1 | 127 |
| [lexicographical_compare_3way.cpp](candidates/lexicographical_compare_3way.cpp) | [run()](candidates/lexicographical_compare_3way__run.cpp) · Vacío | 1 |  |
| [lexicographical_equal.cpp](candidates/lexicographical_equal.cpp) | [run()](candidates/lexicographical_equal__run.cpp) · Traducción parcial | 1 | 125 |
| [lexicographical_equivalent.cpp](candidates/lexicographical_equivalent.cpp) | [run()](candidates/lexicographical_equivalent__run.cpp) · Traducción parcial | 1 | 124 |
| [lexicographical_less.cpp](candidates/lexicographical_less.cpp) | [run()](candidates/lexicographical_less__run.cpp) · Traducción parcial | 1 | 128 |
| [reachable.cpp](candidates/reachable.cpp) | [run()](candidates/reachable__run.cpp) · Vacío | 1 |  |
| [traverse.cpp](candidates/traverse.cpp) | [run()](candidates/traverse__run.cpp) · Vacío | 3 |  |
| [traverse_nonempty.cpp](candidates/traverse_nonempty.cpp) | [run()](candidates/traverse_nonempty__run.cpp) · Vacío | 1 |  |
| [traverse_step.cpp](candidates/traverse_step.cpp) | [run()](candidates/traverse_step__run.cpp) · Vacío | 1 |  |
| [weight.cpp](candidates/weight.cpp) | [run()](candidates/weight__run.cpp) · Vacío | 1 |  |
| [weight_recursive.cpp](candidates/weight_recursive.cpp) | [run()](candidates/weight_recursive__run.cpp) · Vacío | 1 |  |

## Capítulo 8

| Archivo | Ejemplo C++ | Definiciones | Páginas verificadas |
| --- | --- | ---: | --- |
| [advance_tail.cpp](candidates/advance_tail.cpp) | [run()](candidates/advance_tail__run.cpp) · Vacío | 1 |  |
| [combine_linked_nonempty.cpp](candidates/combine_linked_nonempty.cpp) | [run()](candidates/combine_linked_nonempty__run.cpp) · Vacío | 1 |  |
| [find_last.cpp](candidates/find_last.cpp) | [run()](candidates/find_last__run.cpp) · Vacío | 1 |  |
| [merge_linked_nonempty.cpp](candidates/merge_linked_nonempty.cpp) | [run()](candidates/merge_linked_nonempty__run.cpp) · Vacío | 1 |  |
| [partition_linked.cpp](candidates/partition_linked.cpp) | [run()](candidates/partition_linked__run.cpp) · Vacío | 1 |  |
| [reverse_append.cpp](candidates/reverse_append.cpp) | [run()](candidates/reverse_append__run.cpp) · Vacío | 1 |  |
| [sort_linked_nonempty_n.cpp](candidates/sort_linked_nonempty_n.cpp) | [run()](candidates/sort_linked_nonempty_n__run.cpp) · Vacío | 1 |  |
| [split_linked.cpp](candidates/split_linked.cpp) | [run()](candidates/split_linked__run.cpp) · Vacío | 1 |  |
| [traverse_phased_rotating.cpp](candidates/traverse_phased_rotating.cpp) | [run()](candidates/traverse_phased_rotating__run.cpp) · Vacío | 1 |  |
| [traverse_rotating.cpp](candidates/traverse_rotating.cpp) | [run()](candidates/traverse_rotating__run.cpp) · Vacío | 1 |  |
| [tree_rotate.cpp](candidates/tree_rotate.cpp) | [run()](candidates/tree_rotate__run.cpp) · Vacío | 1 |  |
| [weight_rotating.cpp](candidates/weight_rotating.cpp) | [run()](candidates/weight_rotating__run.cpp) · Vacío | 1 |  |

## Capítulo 9

| Archivo | Ejemplo C++ | Definiciones | Páginas verificadas |
| --- | --- | ---: | --- |
| [combine_copy.cpp](candidates/combine_copy.cpp) | [run()](candidates/combine_copy__run.cpp) · Traducción parcial | 1 | 158, 159 |
| [combine_copy_backward.cpp](candidates/combine_copy_backward.cpp) | [run()](candidates/combine_copy_backward__run.cpp) · Traducción parcial | 1 | 160 |
| [combine_copy_backward_n.cpp](candidates/combine_copy_backward_n.cpp) | [run()](candidates/combine_copy_backward_n__run.cpp) · Traducción parcial | 1 | 161 |
| [combine_copy_n.cpp](candidates/combine_copy_n.cpp) | [run()](candidates/combine_copy_n__run.cpp) · Traducción parcial | 1 | 161 |
| [copy.cpp](candidates/copy.cpp) | [run()](candidates/copy__run.cpp) · Compilación pendiente | 1 | 150 |
| [copy_backward.cpp](candidates/copy_backward.cpp) | [run()](candidates/copy_backward__run.cpp) · Compilación pendiente | 1 | 153 |
| [copy_backward_n.cpp](candidates/copy_backward_n.cpp) | [run()](candidates/copy_backward_n__run.cpp) · Compilación pendiente | 1 | 153 |
| [copy_backward_step.cpp](candidates/copy_backward_step.cpp) | [run()](candidates/copy_backward_step__run.cpp) · Vacío | 1 |  |
| [copy_bounded.cpp](candidates/copy_bounded.cpp) | [run()](candidates/copy_bounded__run.cpp) · Traducción parcial | 1 | 151 |
| [copy_if.cpp](candidates/copy_if.cpp) | [run()](candidates/copy_if__run.cpp) · Traducción parcial | 1 | 156 |
| [copy_n.cpp](candidates/copy_n.cpp) | [run()](candidates/copy_n__run.cpp) · Compilación pendiente | 1 | 152 |
| [copy_select.cpp](candidates/copy_select.cpp) | [run()](candidates/copy_select__run.cpp) · Traducción parcial | 1 | 155, 156 |
| [copy_step.cpp](candidates/copy_step.cpp) | [run()](candidates/copy_step__run.cpp) · Vacío | 1 |  |
| [count_down.cpp](candidates/count_down.cpp) | [run()](candidates/count_down__run.cpp) · Vacío | 1 |  |
| [equal_iota.cpp](candidates/equal_iota.cpp) | [run()](candidates/equal_iota__run.cpp) · Vacío | 1 |  |
| [exchange_values.cpp](candidates/exchange_values.cpp) | [run()](candidates/exchange_values__run.cpp) · Vacío | 1 |  |
| [fill.cpp](candidates/fill.cpp) | [run()](candidates/fill__run.cpp) · Traducción parcial | 1 | 150, 151, 152, 153, 154, 155 |
| [fill_n.cpp](candidates/fill_n.cpp) | [run()](candidates/fill_n__run.cpp) · Traducción parcial | 1 | 150, 151, 152, 153, 154, 155 |
| [fill_step.cpp](candidates/fill_step.cpp) | [run()](candidates/fill_step__run.cpp) · Vacío | 1 |  |
| [iota.cpp](candidates/iota.cpp) | [run()](candidates/iota__run.cpp) · Compilación pendiente | 1 | 150, 151, 152, 153, 154, 155 |
| [merge_copy.cpp](candidates/merge_copy.cpp) | [run()](candidates/merge_copy__run.cpp) · Traducción parcial | 1 | 161 |
| [merge_copy_backward.cpp](candidates/merge_copy_backward.cpp) | [run()](candidates/merge_copy_backward__run.cpp) · Traducción parcial | 1 | 161 |
| [merge_copy_backward_n.cpp](candidates/merge_copy_backward_n.cpp) | [run()](candidates/merge_copy_backward_n__run.cpp) · Vacío | 1 |  |
| [merge_copy_n.cpp](candidates/merge_copy_n.cpp) | [run()](candidates/merge_copy_n__run.cpp) · Vacío | 1 |  |
| [partition_copy.cpp](candidates/partition_copy.cpp) | [run()](candidates/partition_copy__run.cpp) · Traducción parcial | 1 | 158 |
| [partition_copy_n.cpp](candidates/partition_copy_n.cpp) | [run()](candidates/partition_copy_n__run.cpp) · Traducción parcial | 1 | 158 |
| [reverse_copy.cpp](candidates/reverse_copy.cpp) | [run()](candidates/reverse_copy__run.cpp) · Compilación pendiente | 1 | 154 |
| [reverse_copy_backward.cpp](candidates/reverse_copy_backward.cpp) | [run()](candidates/reverse_copy_backward__run.cpp) · Compilación pendiente | 1 | 154 |
| [reverse_copy_backward_step.cpp](candidates/reverse_copy_backward_step.cpp) | [run()](candidates/reverse_copy_backward_step__run.cpp) · Vacío | 1 |  |
| [reverse_copy_step.cpp](candidates/reverse_copy_step.cpp) | [run()](candidates/reverse_copy_step__run.cpp) · Vacío | 1 |  |
| [reverse_swap_ranges.cpp](candidates/reverse_swap_ranges.cpp) | [run()](candidates/reverse_swap_ranges__run.cpp) · Compilación pendiente | 1 | 165 |
| [reverse_swap_ranges_bounded.cpp](candidates/reverse_swap_ranges_bounded.cpp) | [run()](candidates/reverse_swap_ranges_bounded__run.cpp) · Compilación pendiente | 1 | 165 |
| [reverse_swap_ranges_n.cpp](candidates/reverse_swap_ranges_n.cpp) | [run()](candidates/reverse_swap_ranges_n__run.cpp) · Compilación pendiente | 1 | 165 |
| [reverse_swap_step.cpp](candidates/reverse_swap_step.cpp) | [run()](candidates/reverse_swap_step__run.cpp) · Vacío | 1 |  |
| [split_copy.cpp](candidates/split_copy.cpp) | [run()](candidates/split_copy__run.cpp) · Traducción parcial | 1 | 156, 157 |
| [split_copy_n.cpp](candidates/split_copy_n.cpp) | [run()](candidates/split_copy_n__run.cpp) · Traducción parcial | 1 | 156, 157 |
| [swap_ranges.cpp](candidates/swap_ranges.cpp) | [run()](candidates/swap_ranges__run.cpp) · Traducción parcial | 1 | 163 |
| [swap_ranges_bounded.cpp](candidates/swap_ranges_bounded.cpp) | [run()](candidates/swap_ranges_bounded__run.cpp) · Traducción parcial | 1 | 163 |
| [swap_ranges_n.cpp](candidates/swap_ranges_n.cpp) | [run()](candidates/swap_ranges_n__run.cpp) · Traducción parcial | 1 | 164 |
| [swap_step.cpp](candidates/swap_step.cpp) | [run()](candidates/swap_step__run.cpp) · Vacío | 1 |  |

## Capítulo 10

| Archivo | Ejemplo C++ | Definiciones | Páginas verificadas |
| --- | --- | ---: | --- |
| [begin.cpp](candidates/begin.cpp) | [run()](candidates/begin__run.cpp) · Vacío | 15 |  |
| [construct_all.cpp](candidates/construct_all.cpp) | [run()](candidates/construct_all__run.cpp) · Vacío | 3 |  |
| [cycle_from.cpp](candidates/cycle_from.cpp) | [run()](candidates/cycle_from__run.cpp) · Traducción parcial | 1 | 171 |
| [cycle_to.cpp](candidates/cycle_to.cpp) | [run()](candidates/cycle_to__run.cpp) · Traducción parcial | 1 | 170 |
| [destroy_all.cpp](candidates/destroy_all.cpp) | [run()](candidates/destroy_all__run.cpp) · Vacío | 3 |  |
| [reverse_bidirectional.cpp](candidates/reverse_bidirectional.cpp) | [run()](candidates/reverse_bidirectional__run.cpp) · Compilación pendiente | 1 | 173 |
| [reverse_indexed.cpp](candidates/reverse_indexed.cpp) | [run()](candidates/reverse_indexed__run.cpp) · Compilación pendiente | 1 | 183 |
| [reverse_n_adaptive.cpp](candidates/reverse_n_adaptive.cpp) | [run()](candidates/reverse_n_adaptive__run.cpp) · Traducción parcial | 1 | 175 |
| [reverse_n_bidirectional.cpp](candidates/reverse_n_bidirectional.cpp) | [run()](candidates/reverse_n_bidirectional__run.cpp) · Compilación pendiente | 1 | 173 |
| [reverse_n_forward.cpp](candidates/reverse_n_forward.cpp) | [run()](candidates/reverse_n_forward__run.cpp) · Compilación pendiente | 1 | 174 |
| [reverse_n_indexed.cpp](candidates/reverse_n_indexed.cpp) | [run()](candidates/reverse_n_indexed__run.cpp) · Compilación pendiente | 1 | 172 |
| [reverse_n_with_buffer.cpp](candidates/reverse_n_with_buffer.cpp) | [run()](candidates/reverse_n_with_buffer__run.cpp) · Traducción parcial | 1 | 174 |
| [reverse_n_with_temporary_buffer.cpp](candidates/reverse_n_with_temporary_buffer.cpp) | [run()](candidates/reverse_n_with_temporary_buffer__run.cpp) · Vacío | 1 |  |
| [rotate.cpp](candidates/rotate.cpp) | [run()](candidates/rotate__run.cpp) · Traducción parcial | 1 | 184, 185 |
| [rotate_bidirectional_nontrivial.cpp](candidates/rotate_bidirectional_nontrivial.cpp) | [run()](candidates/rotate_bidirectional_nontrivial__run.cpp) · Vacío | 1 |  |
| [rotate_cycles.cpp](candidates/rotate_cycles.cpp) | [run()](candidates/rotate_cycles__run.cpp) · Compilación pendiente | 1 | 178, 179 |
| [rotate_forward_annotated.cpp](candidates/rotate_forward_annotated.cpp) | [run()](candidates/rotate_forward_annotated__run.cpp) · Traducción parcial | 1 | 180 |
| [rotate_forward_nontrivial.cpp](candidates/rotate_forward_nontrivial.cpp) | [run()](candidates/rotate_forward_nontrivial__run.cpp) · Vacío | 1 |  |
| [rotate_forward_step.cpp](candidates/rotate_forward_step.cpp) | [run()](candidates/rotate_forward_step__run.cpp) · Traducción parcial | 1 | 181 |
| [rotate_indexed_nontrivial.cpp](candidates/rotate_indexed_nontrivial.cpp) | [run()](candidates/rotate_indexed_nontrivial__run.cpp) · Compilación pendiente | 1 | 178 |
| [rotate_nontrivial.cpp](candidates/rotate_nontrivial.cpp) | [run()](candidates/rotate_nontrivial__run.cpp) · Vacío | 4 |  |
| [rotate_partial_nontrivial.cpp](candidates/rotate_partial_nontrivial.cpp) | [run()](candidates/rotate_partial_nontrivial__run.cpp) · Traducción parcial | 1 | 182 |
| [rotate_random_access_nontrivial.cpp](candidates/rotate_random_access_nontrivial.cpp) | [run()](candidates/rotate_random_access_nontrivial__run.cpp) · Compilación pendiente | 1 | 179 |
| [rotate_with_buffer_backward_nontrivial.cpp](candidates/rotate_with_buffer_backward_nontrivial.cpp) | [run()](candidates/rotate_with_buffer_backward_nontrivial__run.cpp) · Compilación pendiente | 1 | 183 |
| [rotate_with_buffer_nontrivial.cpp](candidates/rotate_with_buffer_nontrivial.cpp) | [run()](candidates/rotate_with_buffer_nontrivial__run.cpp) · Traducción parcial | 1 | 182 |
| [size.cpp](candidates/size.cpp) | [run()](candidates/size__run.cpp) · Vacío | 4 |  |

## Capítulo 11

| Archivo | Ejemplo C++ | Definiciones | Páginas verificadas |
| --- | --- | ---: | --- |
| [add_to_counter.cpp](candidates/add_to_counter.cpp) | [run()](candidates/add_to_counter__run.cpp) · Compilación pendiente | 1 | 196 |
| [combine_ranges.cpp](candidates/combine_ranges.cpp) | [run()](candidates/combine_ranges__run.cpp) · Vacío | 1 |  |
| [merge_n_adaptive.cpp](candidates/merge_n_adaptive.cpp) | [run()](candidates/merge_n_adaptive__run.cpp) · Compilación pendiente | 1 | 201, 202, 203, 204 |
| [merge_n_step_0.cpp](candidates/merge_n_step_0.cpp) | [run()](candidates/merge_n_step_0__run.cpp) · Vacío | 1 |  |
| [merge_n_step_1.cpp](candidates/merge_n_step_1.cpp) | [run()](candidates/merge_n_step_1__run.cpp) · Vacío | 1 |  |
| [merge_n_with_buffer.cpp](candidates/merge_n_with_buffer.cpp) | [run()](candidates/merge_n_with_buffer__run.cpp) · Compilación pendiente | 1 | 200 |
| [partition_bidirectional.cpp](candidates/partition_bidirectional.cpp) | [run()](candidates/partition_bidirectional__run.cpp) · Compilación pendiente | 1 | 191, 192 |
| [partition_bidirectional_unguarded.cpp](candidates/partition_bidirectional_unguarded.cpp) | [run()](candidates/partition_bidirectional_unguarded__run.cpp) · Vacío | 1 |  |
| [partition_forward.cpp](candidates/partition_forward.cpp) | [run()](candidates/partition_forward__run.cpp) · Traducción parcial | 1 | 192 |
| [partition_indexed.cpp](candidates/partition_indexed.cpp) | [run()](candidates/partition_indexed__run.cpp) · Vacío | 1 |  |
| [partition_semistable.cpp](candidates/partition_semistable.cpp) | [run()](candidates/partition_semistable__run.cpp) · Compilación pendiente | 1 | 191 |
| [partition_sentinel.cpp](candidates/partition_sentinel.cpp) | [run()](candidates/partition_sentinel__run.cpp) · Compilación pendiente | 1 | 192 |
| [partition_single_cycle.cpp](candidates/partition_single_cycle.cpp) | [run()](candidates/partition_single_cycle__run.cpp) · Compilación pendiente | 1 | 192 |
| [partition_stable.cpp](candidates/partition_stable.cpp) | [run()](candidates/partition_stable__run.cpp) · Vacío | 1 |  |
| [partition_stable_iterative.cpp](candidates/partition_stable_iterative.cpp) | [run()](candidates/partition_stable_iterative__run.cpp) · Vacío | 1 |  |
| [partition_stable_n.cpp](candidates/partition_stable_n.cpp) | [run()](candidates/partition_stable_n__run.cpp) · Vacío | 1 |  |
| [partition_stable_n_nonempty.cpp](candidates/partition_stable_n_nonempty.cpp) | [run()](candidates/partition_stable_n_nonempty__run.cpp) · Vacío | 1 |  |
| [partition_stable_singleton.cpp](candidates/partition_stable_singleton.cpp) | [run()](candidates/partition_stable_singleton__run.cpp) · Vacío | 1 |  |
| [partition_stable_with_buffer.cpp](candidates/partition_stable_with_buffer.cpp) | [run()](candidates/partition_stable_with_buffer__run.cpp) · Vacío | 1 |  |
| [partitioned_at_point.cpp](candidates/partitioned_at_point.cpp) | [run()](candidates/partitioned_at_point__run.cpp) · Traducción parcial | 1 | 189 |
| [potential_partition_point.cpp](candidates/potential_partition_point.cpp) | [run()](candidates/potential_partition_point__run.cpp) · Compilación pendiente | 1 | 189 |
| [reduce_balanced.cpp](candidates/reduce_balanced.cpp) | [run()](candidates/reduce_balanced__run.cpp) · Traducción parcial | 2 | 198 |
| [remove_if.cpp](candidates/remove_if.cpp) | [run()](candidates/remove_if__run.cpp) · Vacío | 1 |  |
| [sort_n.cpp](candidates/sort_n.cpp) | [run()](candidates/sort_n__run.cpp) · Vacío | 1 |  |
| [sort_n_adaptive.cpp](candidates/sort_n_adaptive.cpp) | [run()](candidates/sort_n_adaptive__run.cpp) · Traducción parcial | 1 | 204 |
| [sort_n_with_buffer.cpp](candidates/sort_n_with_buffer.cpp) | [run()](candidates/sort_n_with_buffer__run.cpp) · Traducción parcial | 1 | 201 |

## Capítulo 12

| Archivo | Ejemplo C++ | Definiciones | Páginas verificadas |
| --- | --- | ---: | --- |
| [advanced_partition_stable_n.cpp](candidates/advanced_partition_stable_n.cpp) | [run()](candidates/advanced_partition_stable_n__run.cpp) · Vacío | 1 |  |
| [advanced_sort_n.cpp](candidates/advanced_sort_n.cpp) | [run()](candidates/advanced_sort_n__run.cpp) · Vacío | 1 |  |
| [allocate_array.cpp](candidates/allocate_array.cpp) | [run()](candidates/allocate_array__run.cpp) · Vacío | 1 |  |
| [base.cpp](candidates/base.cpp) | [run()](candidates/base__run.cpp) · Vacío | 5 |  |
| [bifurcate_copy.cpp](candidates/bifurcate_copy.cpp) | [run()](candidates/bifurcate_copy__run.cpp) · Vacío | 1 |  |
| [bifurcate_erase.cpp](candidates/bifurcate_erase.cpp) | [run()](candidates/bifurcate_erase__run.cpp) · Vacío | 1 |  |
| [capacity.cpp](candidates/capacity.cpp) | [run()](candidates/capacity__run.cpp) · Vacío | 1 |  |
| [current.cpp](candidates/current.cpp) | [run()](candidates/current__run.cpp) · Vacío | 5 |  |
| [deallocate_array.cpp](candidates/deallocate_array.cpp) | [run()](candidates/deallocate_array__run.cpp) · Vacío | 1 |  |
| [deref.cpp](candidates/deref.cpp) | [run()](candidates/deref__run.cpp) · Vacío | 3 |  |
| [dynamic_sequence_construction.cpp](candidates/dynamic_sequence_construction.cpp) | [run()](candidates/dynamic_sequence_construction__run.cpp) · Vacío | 1 |  |
| [empty.cpp](candidates/empty.cpp) | [run()](candidates/empty__run.cpp) · Vacío | 7 |  |
| [end.cpp](candidates/end.cpp) | [run()](candidates/end__run.cpp) · Vacío | 12 |  |
| [end_of_storage.cpp](candidates/end_of_storage.cpp) | [run()](candidates/end_of_storage__run.cpp) · Vacío | 1 |  |
| [erase.cpp](candidates/erase.cpp) | [run()](candidates/erase__run.cpp) · Vacío | 3 |  |
| [erase_after.cpp](candidates/erase_after.cpp) | [run()](candidates/erase_after__run.cpp) · Vacío | 2 |  |
| [erase_all.cpp](candidates/erase_all.cpp) | [run()](candidates/erase_all__run.cpp) · Vacío | 3 |  |
| [erase_first.cpp](candidates/erase_first.cpp) | [run()](candidates/erase_first__run.cpp) · Vacío | 2 |  |
| [full.cpp](candidates/full.cpp) | [run()](candidates/full__run.cpp) · Vacío | 1 |  |
| [has_left_successor.cpp](candidates/has_left_successor.cpp) | [run()](candidates/has_left_successor__run.cpp) · Vacío | 2 |  |
| [has_predecessor.cpp](candidates/has_predecessor.cpp) | [run()](candidates/has_predecessor__run.cpp) · Vacío | 1 |  |
| [has_right_successor.cpp](candidates/has_right_successor.cpp) | [run()](candidates/has_right_successor__run.cpp) · Vacío | 2 |  |
| [insert.cpp](candidates/insert.cpp) | [run()](candidates/insert__run.cpp) · Compilación pendiente | 4 |  |
| [insert_range.cpp](candidates/insert_range.cpp) | [run()](candidates/insert_range__run.cpp) · Vacío | 3 |  |
| [left_successor.cpp](candidates/left_successor.cpp) | [run()](candidates/left_successor__run.cpp) · Vacío | 2 |  |
| [linearizable_equal.cpp](candidates/linearizable_equal.cpp) | [run()](candidates/linearizable_equal__run.cpp) · Vacío | 1 |  |
| [linearizable_ordering.cpp](candidates/linearizable_ordering.cpp) | [run()](candidates/linearizable_ordering__run.cpp) · Vacío | 1 |  |
| [merge.cpp](candidates/merge.cpp) | [run()](candidates/merge__run.cpp) · Vacío | 2 |  |
| [original.cpp](candidates/original.cpp) | [run()](candidates/original__run.cpp) · Vacío | 1 |  |
| [original_ref.cpp](candidates/original_ref.cpp) | [run()](candidates/original_ref__run.cpp) · Vacío | 2 |  |
| [partition.cpp](candidates/partition.cpp) | [run()](candidates/partition__run.cpp) · Vacío | 2 |  |
| [predecessor.cpp](candidates/predecessor.cpp) | [run()](candidates/predecessor__run.cpp) · Vacío | 3 |  |
| [reserve.cpp](candidates/reserve.cpp) | [run()](candidates/reserve__run.cpp) · Vacío | 1 |  |
| [reserve_basic.cpp](candidates/reserve_basic.cpp) | [run()](candidates/reserve_basic__run.cpp) · Vacío | 1 |  |
| [reverse.cpp](candidates/reverse.cpp) | [run()](candidates/reverse__run.cpp) · Compilación pendiente | 2 | 173 |
| [right_successor.cpp](candidates/right_successor.cpp) | [run()](candidates/right_successor__run.cpp) · Vacío | 2 |  |
| [set_left_successor.cpp](candidates/set_left_successor.cpp) | [run()](candidates/set_left_successor__run.cpp) · Vacío | 2 |  |
| [set_link_backward.cpp](candidates/set_link_backward.cpp) | [run()](candidates/set_link_backward__run.cpp) · Vacío | 1 |  |
| [set_link_bidirectional.cpp](candidates/set_link_bidirectional.cpp) | [run()](candidates/set_link_bidirectional__run.cpp) · Vacío | 1 |  |
| [set_link_forward.cpp](candidates/set_link_forward.cpp) | [run()](candidates/set_link_forward__run.cpp) · Vacío | 1 |  |
| [set_predecessor.cpp](candidates/set_predecessor.cpp) | [run()](candidates/set_predecessor__run.cpp) · Vacío | 1 |  |
| [set_right_successor.cpp](candidates/set_right_successor.cpp) | [run()](candidates/set_right_successor__run.cpp) · Vacío | 2 |  |
| [sink.cpp](candidates/sink.cpp) | [run()](candidates/sink__run.cpp) · Vacío | 6 |  |
| [sort.cpp](candidates/sort.cpp) | [run()](candidates/sort__run.cpp) · Vacío | 3 |  |
| [source.cpp](candidates/source.cpp) | [run()](candidates/source__run.cpp) · Vacío | 5 |  |
| [successor.cpp](candidates/successor.cpp) | [run()](candidates/successor__run.cpp) · Vacío | 4 |  |
| [swap.cpp](candidates/swap.cpp) | [run()](candidates/swap__run.cpp) · Vacío | 1 |  |
| [swap_basic.cpp](candidates/swap_basic.cpp) | [run()](candidates/swap_basic__run.cpp) · Vacío | 1 |  |
| [underlying_ref.cpp](candidates/underlying_ref.cpp) | [run()](candidates/underlying_ref__run.cpp) · Vacío | 2 |  |
