// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename T>
    requires Regular<T>
stree_coordinate<T> right_successor(stree_coordinate<T> c) {
    return source(c.ptr).right_successor_link;
}

template<typename T>
    requires Regular<T>
tree_coordinate<T> right_successor(tree_coordinate<T> c) {
    return source(c.ptr).right_successor_link;
}

void run() {}
