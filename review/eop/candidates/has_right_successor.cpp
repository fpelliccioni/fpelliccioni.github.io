// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename T>
    requires Regular<T>
bool has_right_successor(stree_coordinate<T> c) {
    return !empty(right_successor(c));
}

template<typename T>
    requires Regular<T>
bool has_right_successor(tree_coordinate<T> c) {
    return !empty(right_successor(c));
}

void run() {}
