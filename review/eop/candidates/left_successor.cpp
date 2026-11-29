// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename T>
    requires Regular<T>
stree_coordinate<T> left_successor(stree_coordinate<T> c) {
    return source(c.ptr).left_successor_link;
}

template<typename T>
    requires Regular<T>
tree_coordinate<T> left_successor(tree_coordinate<T> c) {
    return source(c.ptr).left_successor_link;
}

void run() {}
