template <Regular T>
bool has_right_successor(stree_coordinate<T> c) {
    return !empty(right_successor(c));
}

template <Regular T>
bool has_right_successor(tree_coordinate<T> c) {
    return !empty(right_successor(c));
}
