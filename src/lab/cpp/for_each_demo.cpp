struct Sum {
    int total = 0;

    void operator()(int value) {
        total += value;
    }
};

void run() {
    int const data[] = {2, 4, 6};
    auto const [f, l] = rng(data);
    auto accumulate = for_each(f, l, Sum{});
    int const total = accumulate.total;
    accumulate(8);
    int const after_reuse = accumulate.total;
}
