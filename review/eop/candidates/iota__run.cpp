void run() {
    int const d1[] = {1, 1, 1, 1, 1, 1, 1, 1};
    int const d2[] = {1, 1, 1, 1, 1};
    auto f = successor(begin(d1));
    auto l = predecessor(end(d1));
    auto r = iota(f, l);
    f = begin(d2);
    l = end(d2);
    r = iota(f, l, r);
}
