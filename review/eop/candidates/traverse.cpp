// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename C, typename Proc>
    requires BidirectionalBifurcateCoordinate<C> && Procedure<Proc> && (Arity<Proc> == 2) && SameAs<visit, InputType<Proc, 0>> && SameAs<C, InputType<Proc, 1>>
Proc traverse(C c, Proc proc) {
    // Precondition: $\property{tree}(c)$
    if (empty(c)) return proc;
    C root = c;
    visit v = pre;
    proc(pre, c);
    do {
        traverse_step(v, c);
        proc(v, c);
    } while (c != root || v != post);
    return proc;
}

template<typename T, typename Proc>
    requires Regular<T> && Procedure<Proc> && (Arity<Proc> == 2) && SameAs<visit, InputType<Proc, 0>> && SameAs<CoordinateType(stree<T>), InputType<Proc, 1>>
void traverse(stree<T>& x, Proc proc) {
    traverse_nonempty(begin(x), proc);
}

template<typename T, typename Proc>
    requires Regular<T> && Procedure<Proc> && (Arity<Proc> == 2) && SameAs<visit, InputType<Proc, 0>> && SameAs<CoordinateType(tree<T>), InputType<Proc, 1>>
void traverse(tree<T>& x, Proc proc) {
    traverse(begin(x), proc);
}

void run() {}
