#include "visualizer.hpp"
#include "find_if.generated.hpp"

extern "C" void run() {
    const int data[] = {1, 3, 8, 5, 6};
    constexpr int size = sizeof(data) / sizeof(data[0]);
    lab::sequence(data, size);

    auto even = [](int value) { return value % 2 == 0; };
    auto observed = [even](int value) {
        const bool result = even(value);
        lab::predicate(value, result);
        return result;
    };

    const auto result = find_if(lab::Position{data}, lab::Position{data + size}, observed);
    lab::output(static_cast<int>(result.position - data));
}
