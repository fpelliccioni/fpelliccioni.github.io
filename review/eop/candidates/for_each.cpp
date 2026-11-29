// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename Proc>
    requires Readable<I> && Iterator<I> && Procedure<Proc> && (Arity<Proc> == 1) && SameAs<ValueType<I>, InputType<Proc, 0>>
Proc for_each(I f, I l, Proc proc)
    pre(readable_bounded_range(f, l)) {
    while (f != l) {
        proc(source(f));
        f = successor(f);
    }
    return proc;
}

void run() {}
