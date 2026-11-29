// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename C, typename Proc>
    requires EmptyLinkedBifurcateCoordinate<C> && Procedure<Proc> && (Arity<Proc> == 1) && SameAs<C, InputType<Proc, 0>>
Proc traverse_rotating(C c, Proc proc) {
    // Precondition: $\property{tree}(c)$
    if (empty(c)) return proc;
    C curr = c;
    C prev;
    do {
        proc(curr);
        tree_rotate(curr, prev);
    } while (curr != c);
    do {
        proc(curr);
        tree_rotate(curr, prev);
    } while (curr != c);
    proc(curr);
    tree_rotate(curr, prev);
    return proc;
}

void run() {}
