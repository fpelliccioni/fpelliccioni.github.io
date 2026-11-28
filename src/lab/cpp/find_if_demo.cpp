void run() {
    int const data[] = {1, 3, 8, 5, 6};
    auto const even = [](int value) {
        return value % 2 == 0;
    };

    auto const f = begin(data);
    auto const l = end(data);
    auto const result = find_if(f, l, even);
}
