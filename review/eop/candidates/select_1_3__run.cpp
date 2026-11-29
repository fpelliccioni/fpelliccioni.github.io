void run() {
    auto const tmp = array_random(3);
    // TODO: adapt from TypeScript.
    // const a = tmp[0];
    // TODO: adapt from TypeScript.
    // const b = tmp[1];
    // TODO: adapt from TypeScript.
    // const c = tmp[2];
    auto const m = select_1_3(a, b, c, [](auto l, auto r) { return l < r; });
    static_assert(false, "This generated example still needs adaptation");
}
