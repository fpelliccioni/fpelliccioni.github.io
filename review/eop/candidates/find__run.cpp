void run() {
    int const s[] = {'H', 'e', 'l', 'l', 'o', ',', ' ', 'W', 'o', 'r', 'l', 'd', '!'};
    auto const l = end(s);
    auto const target = 'W';
    auto const result = ::find(begin(s), l, target);
    if (!(result == l)) {
        auto const value = source(result);
    }
}
