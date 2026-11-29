// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename T>
    requires Regular<T>
slist_iterator<T> erase_first(slist_iterator<T> i) {
    slist_iterator<T> j = successor(i);
    destroy(sink(i));
    free(i.p);
    slist_node_count = predecessor(slist_node_count);
    return j;
}

template<typename T, typename U>
    requires Regular<T> && Destroyable<T, U>
slist_iterator<T> erase_first(slist_iterator<T> i, U& u) {
    slist_iterator<T> j = successor(i);
    destroy(sink(i), u);
    free(i.p);
    slist_node_count = predecessor(slist_node_count);
    return j;
}

void run() {}
