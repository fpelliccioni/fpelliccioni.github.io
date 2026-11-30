template <Regular T, Transformation<T> F>
T collision_point_nonterminating_orbit(T const& x, F f) {
    // Precondition: the orbit from x eventually cycles.
    T slow = x;
    T fast = f(x);
    // At the start of iteration n, slow is f^n(x) and fast is f^(2n + 1)(x).
    while (fast != slow) {
        slow = f(slow);
        fast = f(fast);
        fast = f(fast);
    }
    return fast;
    // Postcondition: return value is collision point
}
