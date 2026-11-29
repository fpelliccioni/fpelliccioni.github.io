// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename T>
    requires Regular<T>
void set_right_successor(stree_coordinate<T> c, stree_coordinate<T> r) {
    sink(c.ptr).right_successor_link = r.ptr;
}

template<typename T>
    requires Regular<T>
void set_right_successor(tree_coordinate<T> c, tree_coordinate<T> r) {
    sink(c.ptr).right_successor_link = r.ptr;
    if (!empty(r)) set_predecessor(r, c);
}

void run() {}
