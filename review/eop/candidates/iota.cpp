// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename O>
    requires Writable<O> && Iterator<O> && Integer<ValueType<O>>
O iota(ValueType<O> n, O o) // like APL $\iota$
{
    // Precondition: $\property{writable\_counted\_range}(o, n) \wedge n \geq 0$
    return copy(ValueType<O>(0), n, o);
}

void run() {}
