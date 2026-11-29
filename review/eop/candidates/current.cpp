// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename S>
    requires DynamicSequence<S>
IteratorType<S> current(before<S>& p) {
    return p.i;
}

template<typename S>
    requires DynamicSequence<S>
IteratorType<S> current(after<S>& p) {
    return p.i;
}

template<typename S>
    requires DynamicSequence<S>
IteratorType<S> current(front<S>& p) {
    return begin(p);
}

template<typename S>
    requires DynamicSequence<S>
IteratorType<S> current(back<S>& p) {
    return end(p);
}

template<typename S>
    requires DynamicSequence<S>
IteratorType<S> current(at<S>& p) {
    return p.i;
}

void run() {}
