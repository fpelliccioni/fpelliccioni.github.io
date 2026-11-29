// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename T>
    requires Regular<T>
void set_predecessor(tree_coordinate<T> c, tree_coordinate<T> p) {
    sink(c.ptr).predecessor_link = p.ptr;
}

void run() {}
