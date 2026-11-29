template<EqualityComparable T, Transformation<T> F, UnaryPredicate<T const&> P>
T collision_point(T const& x, F f, P p) {
    // Precondition: f is pure, the orbit has finitely many distinct states, and p marks where f is defined.
    // Postcondition: the result is the terminal state or the collision of the two traversals.
    if (!p(x)) return x;
    T slow = x;
    T fast = f(x);
    // At the start of iteration n, slow is f^n(x) and fast is f^(2n + 1)(x).
    while (fast != slow) {
        slow = f(slow);
        if (!p(fast)) return fast;
        fast = f(fast);
        if (!p(fast)) return fast;
        fast = f(fast);
    }
    return fast;
}
