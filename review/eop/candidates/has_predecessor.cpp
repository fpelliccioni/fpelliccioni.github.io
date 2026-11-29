// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename T>
    requires Regular<T>
bool has_predecessor(tree_coordinate<T> c) {
    return !empty(predecessor(c));
}

void run() {}
