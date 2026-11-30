template <Regular T>
bool has_left_successor(stree_coordinate<T> c) {
    return !empty(left_successor(c));
}

template <Regular T>
bool has_left_successor(tree_coordinate<T> c) {
    return !empty(left_successor(c));
}
