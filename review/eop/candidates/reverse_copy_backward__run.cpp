void run() {
    int const s[] = {0, 1, 2, 3, 4, 5, 6, 7, 8, 9};
    int const z[] = {9, 8, 7, 6, 5, 4, 3, 2, 1, 0};
    reverse_copy_backward(successor(begin(s), 5), end(s), end(z));
}
