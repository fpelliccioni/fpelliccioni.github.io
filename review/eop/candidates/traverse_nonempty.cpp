// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename C, typename Proc>
    requires BifurcateCoordinate<C> && Procedure<Proc> && (Arity<Proc> == 2) && SameAs<visit, InputType<Proc, 0>> && SameAs<C, InputType<Proc, 1>>
Proc traverse_nonempty(C c, Proc proc) {
    // Precondition: $\property{tree}(c) \wedge \neg \func{empty}(c)$
    proc(pre, c);
    if (has_left_successor(c))
        proc = traverse_nonempty(left_successor(c), proc);
    proc(in, c);
    if (has_right_successor(c))
        proc = traverse_nonempty(right_successor(c), proc);
    proc(post, c);
    return proc;
}

void run() {}
