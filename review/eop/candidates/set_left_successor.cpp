// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename T>
    requires Regular<T>
void set_left_successor(stree_coordinate<T> c, stree_coordinate<T> l) {
    sink(c.ptr).left_successor_link = l.ptr;
}

template<typename T>
    requires Regular<T>
void set_left_successor(tree_coordinate<T> c, tree_coordinate<T> l) {
    sink(c.ptr).left_successor_link = l.ptr;
    if (!empty(l)) set_predecessor(l, c);
}

void run() {}
