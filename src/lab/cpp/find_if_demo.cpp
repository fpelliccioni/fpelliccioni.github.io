int first_even_index()
{
    const int data[] = {1, 3, 8, 5, 6};
    const auto even = [](int value) {
        return value % 2 == 0;
    };

    const auto f = begin(data);
    const auto l = end(data);
    const auto result = find_if(f, l, even);
    return distance(f, result);
}
