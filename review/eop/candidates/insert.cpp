// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename T, typename U>
    requires Regular<T> && Constructible<T, U>
after< slist<T> > insert(after< slist<T> > p, U const& u) {
    slist_node_count = successor(slist_node_count);
    slist_iterator<T> i((slist_node<T>*)malloc(sizeof(slist_node<T>)));
    construct(sink(i), u);
    if (current(p) == end(p)) {
        set_link_forward(i, begin(p));
        base(p).first = i;
    } else {
        set_link_forward(i, successor(current(p)));
        set_link_forward(current(p), i);
    }
    return after< slist<T> >(base(p), i);
}

template<typename T, typename U>
    requires Regular<T> && Constructible<T, U>
list_iterator<T> insert(list_iterator<T> j, U const& u) {
    list_node_count = successor(list_node_count);
    list_iterator<T> i((list_node<T>*)malloc(sizeof(list_node<T>)));
    construct(sink(i), u);
    set_link_bidirectional(predecessor(j), i);
    set_link_bidirectional(i, j);
    return i;
}

template<typename T, typename U>
    requires Regular<T> && Constructible<T, U>
after< list<T> > insert(after< list<T> > p, U const& u) {
    return after< list<T> >(base(p), insert(successor(current(p)), u));
}

template<typename T, typename U>
    requires Regular<T> && Regular<U> && Constructible<T, U>
back< array<T> > insert(back< array<T> > p, U const& y) {
    typedef DistanceType<IteratorType<array<T>>> N;
    N n = size(base(p));
    if (n == capacity(base(p)))
        reserve(base(p), max(N(1), n + n));
    construct(sink(source(base(p).p).m), y);
    sink(base(p).p).m = successor(sink(base(p).p).m);
    return p;
}

void run() {}
