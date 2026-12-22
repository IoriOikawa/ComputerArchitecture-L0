# Chapter 8 · C, indirection and pointers

Use a pointer to change an object in another function and to walk through a C string. The 2024 pointer exercises give you small traces to check each step.

**Before you begin** Build the program in [Chapter 7](chapter-07.md) and review the distinction between a value and an address in [Chapter 3](chapter-03.md#find-the-instructions-operands).

## Follow a pointer to its object

A **pointer** value can identify the location of an object. If `value` is an `int`, then `&value` has type `int *` and gives its address. If `p` holds that address, `*p` accesses the original `int`. This access through a pointer is called **indirection**.

Save this program as `pointers.c` and build it with the [C90 command from Chapter 7](chapter-07.md#build-and-run-it-from-a-shell), substituting `pointers.c` and `pointers`.

```c
#include <stdio.h>

static void set_to_30(int *p)
{
    *p = 30;
}

static unsigned long count_a(const char *text)
{
    unsigned long count = 0;

    while (*text != '\0') {
        if (*text == 'A') {
            count += 1;
        }
        ++text;
    }
    return count;
}

int main(void)
{
    int value = 10;
    char word[] = "BANANA";

    set_to_30(&value);
    printf("%d\n", value);
    printf("%lu\n", count_a(word));
    return 0;
}
```

The output is `30` on the first line and `3` on the second. C passes the value of each argument. `set_to_30` receives a copy of the address, and writing through that copy changes the caller's `value`. Assigning a different address to the local parameter `p` would only change that parameter.

## Walk within an array

`word` is an array with seven elements, including the terminating `'\0'`. In the call `count_a(word)`, the array expression supplies a pointer to its first element. The parameter `const char *text` lets the routine read the characters, while `++text` moves its local pointer to the next element. A pointer to `int` moves by one `int` element when incremented.

| C operation | Counterpart in the LC-3 example |
| --- | --- |
| `*text` reads the current character. | `LDR R0, R3, #0` reads the current word. |
| `*text != '\0'` checks for a terminator. | `BRz DONE` exits when the load sets `Z`. |
| `++text` moves to the next element. | `ADD R3, R3, #1` moves one LC-3 word. |

An array has storage for its elements. A pointer holds an address. Where `word` is declared above, `sizeof word` gives the size of the array in bytes, which is 7 here. Inside `count_a`, `sizeof text` gives the size of the pointer. For an array without a terminator, pass its length along with its address.

`p[i]` means `*(p + i)` within the array. A pointer may advance to one position past the last element for an end comparison. Dereference it only when it points to an actual element. For a string, the terminator itself is an element you can read.

## Keep the object alive for every access

The 2024 pointer exercise returns an address from a function named `toLowerCase`. The declared `char *` return type can hold an address. The problem is that the addressed array was declared inside the function with automatic storage duration. Its lifetime ends when the function returns, so the caller has no live array to read through that address.

For a conversion function, let the caller provide a destination array and its capacity. Check that there is space for both the converted characters and the final `'\0'`. Another design uses dynamically allocated storage and gives the caller responsibility for releasing it. That design appears in the [C extensions](c-extensions.md#build-and-release-a-list).

When you see a pointer, ask which object it refers to, whether the object is still alive, and which elements you can access. A null pointer represents the absence of an object and must be checked before dereferencing.

## Check your understanding

1. If `set_to_30` instead receives an `int` parameter and assigns 30 to that parameter, what does the caller's `value` remain?
2. If the array contains `"A\0AA"`, how many matches does `count_a` return? What must you pass to count all four data elements before the implicit final terminator?

??? note "Answers"

    1. It remains 10. The assignment changes a local copy of the integer. To change the caller's object, pass its address and write through it.
    2. It returns 1 because the explicit zero ends the string. Pass the array and a length of 4 to process the embedded zero as data.

## Reading order

- [C programming, indirection and pointers](../assets/materials/f25-ch08.pdf) (69 pages · PDF · 9.5 MiB). [Download PDF](../assets/materials/f25-ch08.pdf){: download="" }. Read pages 2–22 for setup and C89 conventions, then 39–69 for indirection, strings, pointers and arrays. Pages 23–38 are an optional historical incident discussion.
- [Pointers I: addresses and function arguments](../assets/materials/f24-pointers-1.pdf) (16 pages · PDF · 501 KiB). [Download PDF](../assets/materials/f24-pointers-1.pdf){: download="" }. Addresses, values and pointers as function arguments.
- [Pointers II: arrays and lifetime](../assets/materials/f24-pointers-2.pdf) (17 pages · PDF · 512 KiB). [Download PDF](../assets/materials/f24-pointers-2.pdf){: download="" }. Arrays, pointer relationships and lifetime; skip the historical schedule on page 17.
- [Patt and Patel](sources.md#patt-and-patel), Chapter 16, develops arrays and pointers with more diagrams and examples.

## Scope of the C-language statements

The C89 slides use integers as conditions. Zero counts as false and a nonzero value counts as true. `==` tests equality, while `=` stores a value. For example, `if (value = 0)` sets `value` to zero and then tests zero, which is false. The archived examples span several C dialects.

## A useful connection back to foundations

Use the two’s-complement conversion assignment to revisit representation through a C program. Then use pointer tracing to connect C expressions to the memory reasoning used in LC-3.

!!! note "Pointer exercise clarification"
    In the old pointer exercise, question 4 returns a pointer to a local array. Its lifetime is the key issue; the original explanation that the return type is not `char*` is misleading. See [known corrections](errata.md#returning-a-local-array).

## Practice and projects

- [HW6: C: decimal to two’s complement](../assets/materials/f24-hw6.pdf) (1 page · PDF · 83 KiB). [Download PDF](../assets/materials/f24-hw6.pdf){: download="" }. For a first version, handle the signed eight-bit range and reserve nine characters for eight digits and the terminator. Test −128, −1, 0 and 127 before trying variable widths.
- [C pointers classroom exercises](../assets/materials/f24-practice5.pdf) (2 pages · PDF · 80 KiB). [Download PDF](../assets/materials/f24-practice5.pdf){: download="" }. Start with questions 1–3 to trace changes to a shared object. Use question 4 to explain a lifetime error and sketch a caller-owned output buffer.

??? note "Original solutions and examples"

    Try the exercises first. These are archived teaching files; their code and answers have not all been revalidated.

    - [Two’s-complement converter original solution](../assets/materials/f24-twos-complement.c) (C · 2 KiB).
    - [C pointers original solutions](../assets/materials/f24-practice5-solution.pdf) (2 pages · PDF · 82 KiB). [Download PDF](../assets/materials/f24-practice5-solution.pdf){: download="" }.


Original files retain historical dates and course instructions. Use them as archived learning materials; see [source notes](sources.md) and [known corrections](errata.md).

**Continue:** [C extensions: files, structures, linked lists and recursion](c-extensions.md)
