// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename S>
    requires DynamicSequence<S>
S& base(before<S>& p) {
    return deref(p.s);
}

template<typename S>
    requires DynamicSequence<S>
S& base(after<S>& p) {
    return deref(p.s);
}

template<typename S>
    requires DynamicSequence<S>
S& base(front<S>& p) {
    return deref(p.s);
}

template<typename S>
    requires DynamicSequence<S>
S& base(back<S>& p) {
    return deref(p.s);
}

template<typename S>
    requires DynamicSequence<S>
S& base(at<S>& p) {
    return deref(p.s);
}

void run() {}
