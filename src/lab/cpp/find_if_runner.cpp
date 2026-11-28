#include "visualizer.hpp"
#include "find_if.generated.hpp"
#include "find_if_demo.generated.hpp"

extern "C" void run() {
    lab::output(first_even_index());
}
