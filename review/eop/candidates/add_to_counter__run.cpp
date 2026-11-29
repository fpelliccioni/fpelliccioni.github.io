void run() {
    int const slots[] = {1, 5, 0};
    add_to_counter(begin(slots), end(slots), [](auto l, auto r) { return l + r; }, 4, 0);
}
