template <DynamicSequence S>
IteratorType<S> current(before<S>& p) {
    return p.i;
}

template <DynamicSequence S>
IteratorType<S> current(after<S>& p) {
    return p.i;
}

template <DynamicSequence S>
IteratorType<S> current(front<S>& p) {
    return begin(p);
}

template <DynamicSequence S>
IteratorType<S> current(back<S>& p) {
    return end(p);
}

template <DynamicSequence S>
IteratorType<S> current(at<S>& p) {
    return p.i;
}
