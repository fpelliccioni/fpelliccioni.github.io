void run() {
    // TODO: adapt from TypeScript.
    // function successorMod10(i) {
    // const f = begin(s);
    // let index = distance(begin(s), i);
    // ++index;
    // index = index % 10;
    // const ret = successor(f, index);
    // return ret;
    // }
    int const s[] = {91, 61, 50, 78, 18, 22, 26, 52, 92, 8};
    cycle_from(begin(s), successorMod10);
    static_assert(false, "This generated example still needs adaptation");
}
