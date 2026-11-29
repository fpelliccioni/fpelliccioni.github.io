template<EqualityComparable T, Transformation<T> F, UnaryPredicate<T const&> P>
T collision_point(T const& x, F f, P p) {
    // Precondition: p(x) ⇔ f(x) is defined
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
    // Postcondition: return value is terminal point or collision point
}
