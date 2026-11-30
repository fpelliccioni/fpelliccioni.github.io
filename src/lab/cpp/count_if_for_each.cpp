template <Iterator I, typename P>
    requires Readable<I> && UnaryPredicate<P const, ValueType<I>>
DistanceType<I> count_if_for_each(I const f, I const l, P const p)
    pre(readable_bounded_range(f, l))
    post(r: 0 <= r && r <= distance(f, l))
{
    struct Count {
        P predicate;
        DistanceType<I> count = 0;

        void operator()(ValueType<I> const& value) {
            if (predicate(value)) ++count;
        }
    };

    return for_each(f, l, Count{p}).count;
}
