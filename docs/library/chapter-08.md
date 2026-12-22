# Chapter 8 · C, indirection and pointers

Use a pointer to change an object in another function and to walk through a C string. The 2024 pointer exercises give you small traces to check each step.

**Before you begin** Build the program in [Chapter 7](chapter-07.md) and review the distinction between a value and an address in [Chapter 3](chapter-03.md#find-the-instructions-operands).

## Read the uppercasing loop

The lecture opens with a program that reads one character, converts lowercase letters to uppercase, and writes each result with `putchar`. It uses the same `getchar` and `EOF` pattern as Chapter 7. The slide about comments asks you to describe the program from the caller's perspective. For this example, the contract is that it reads standard input and writes the converted text to standard output. [Fall 2025 uppercase program and comment exercise, pp. 6–8](../assets/materials/f25-ch08.pdf#page=6)

### Check what the condition evaluates to

In C89, zero counts as false and a nonzero value counts as true. Comparisons and the operators `!`, `&&` and `||` produce integer results of 0 or 1. The slides use two short examples to show how this affects a condition. [Fall 2025 conditions and logic, pp. 9–16](../assets/materials/f25-ch08.pdf#page=9)

| Expression in the slides | How C evaluates it |
| --- | --- |
| `if (i = 5)` | Assigns 5 to `i`, then tests 5. To test equality, use `if (i == 5)`. |
| `-10 < i < -1` | Compares `-10` with `i`, then compares the resulting 0 or 1 with −1. Both give false. To test the range, use `-10 < i && i < -1`. |

`&&` only evaluates its second operand when its first operand is true. Later in the chapter, that lets you check whether a pointer exists before dereferencing it. In C89, declare variables at the start of their block. A nested block can have declarations of its own. [Fall 2025 declaration slides, pp. 17–22](../assets/materials/f25-ch08.pdf#page=17)

## Follow a pointer to its object

A **pointer** value can identify the location of an object. If `value` is an `int`, then `&value` has type `int *` and gives its address. If `p` holds that address, `*p` accesses the original `int`. This access through a pointer is called **indirection**.

In the slide's memory diagram, `a` and `b` both contain 42. `pa` points to `a`, `pb` points to `b`, and `pc` points to `pa`. Think of `*` as following an arrow. `pa == pb` is false because the objects differ. `*pa == *pb` is true because both values are 42. Following `pc` twice with `**pc` reaches the value in `a`. [Fall 2025 pointer diagram, p. 58](../assets/materials/f25-ch08.pdf#page=58)

Read `int *p1, p2` one name at a time. `p1` is a pointer and `p2` is an integer. To declare two pointers, write `int *p1, *p2`. [Fall 2025 pointer declarations, pp. 59–60](../assets/materials/f25-ch08.pdf#page=59)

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

The output is `30` on the first line and `3` on the second. C passes the value of each argument. `set_to_30` receives a copy of the address, and writing through that copy changes the caller's `value`. Assigning a different address to the local parameter `p` would only change that parameter. The 2024 swap diagrams trace the same distinction. [2024 collection, swapping values, pp. 4–7](../assets/materials/f24-pointers-1.pdf#page=4) · [Swapping through addresses, pp. 13–16](../assets/materials/f24-pointers-1.pdf#page=13)

## Walk within an array

The lecture declares `char string[10] = "Hello"` and makes `pc = string + 1`. Both `pc` and `&string[1]` point at the `e`. Starting a `%s` print there reads `ello` and stops at the terminator. The slide puts different text around the suffix to print `Yellow Jello!`. [Fall 2025 string diagram, pp. 44–46](../assets/materials/f25-ch08.pdf#page=44)

`word` is an array with seven elements, including the terminating `'\0'`. In the call `count_a(word)`, the array expression supplies a pointer to its first element. The parameter `const char *text` lets the routine read the characters, while `++text` moves its local pointer to the next element. A pointer to `int` moves by one `int` element when incremented.

| C operation | Counterpart in the LC-3 example |
| --- | --- |
| `*text` reads the current character. | `LDR R0, R3, #0` reads the current word. |
| `*text != '\0'` checks for a terminator. | `BRz DONE` exits when the load sets `Z`. |
| `++text` moves to the next element. | `ADD R3, R3, #1` moves one LC-3 word. |

An array has storage for its elements. A pointer holds an address. Where `word` is declared above, `sizeof word` gives the size of the array in bytes, which is 7 here. Inside `count_a`, `sizeof text` gives the size of the pointer. For an array without a terminator, pass its length along with its address.

`p[i]` means `*(p + i)` within the array. A pointer may advance to one position past the last element for an end comparison. Dereference it only when it points to an actual element. For a string, the terminator itself is an element you can read.

The last slide's array loop takes `{1, 2, 3}` and writes `{3, 6, 9}` into a second array, element by element. If `out` is that array in the current block, `sizeof out / sizeof out[0]` gives its element count. Once you pass an address to a function, pass the count too. [Fall 2025 array examples, pp. 67–69](../assets/materials/f25-ch08.pdf#page=67) · [2024 collection, Pointers II, pp. 4–11](../assets/materials/f24-pointers-2.pdf#page=4)

## Keep the object alive for every access

The 2024 pointer exercise returns an address from a function named `toLowerCase`. The declared `char *` return type can hold an address. The problem is that the addressed array was declared inside the function with automatic storage duration. Its lifetime ends when the function returns, so the caller has no live array to read through that address.

For a conversion function, let the caller provide a destination array and its capacity. Check that there is space for both the converted characters and the final `'\0'`. Another design uses dynamically allocated storage and gives the caller responsibility for releasing it. That design appears in the [C extensions](c-extensions.md#build-and-release-a-list).

When you see a pointer, ask which object it refers to, whether the object is still alive, and which elements you can access. A null pointer represents the absence of an object. If `p` is null or points to a live `int`, `p != NULL && *p == 30` tests the integer only when there is one.

## Check your understanding

1. If `set_to_30` instead receives an `int` parameter and assigns 30 to that parameter, what does the caller's `value` remain?
2. If the array contains `"A\0AA"`, how many matches does `count_a` return? What must you pass to count all four data elements before the implicit final terminator?
3. In the lecture's pointer diagram, suppose you write `**pc = 7`. What are the new values of `a` and `b`?

??? note "Answers"

    1. It remains 10. The assignment changes a local copy of the integer. To change the caller's object, pass its address and write through it.
    2. It returns 1 because the explicit zero ends the string. Pass the array and a length of 4 to process the embedded zero as data.
    3. Following `pc` reaches `pa`, and following `pa` reaches `a`. The assignment changes `a` to 7 and leaves `b` at 42.

## Reading order

- [C programming, indirection and pointers](../assets/materials/f25-ch08.pdf) (69 pages · PDF · 9.5 MiB). [Download PDF](../assets/materials/f25-ch08.pdf){: download="" }. Read pages 2–22 for setup and C89 conventions, then 39–69 for indirection, strings, pointers and arrays. Pages 23–38 are an optional historical incident discussion.
- [Pointers I: addresses and function arguments](../assets/materials/f24-pointers-1.pdf) (16 pages · PDF · 501 KiB). [Download PDF](../assets/materials/f24-pointers-1.pdf){: download="" }. Addresses, values and pointers as function arguments.
- [Pointers II: arrays and lifetime](../assets/materials/f24-pointers-2.pdf) (17 pages · PDF · 512 KiB). [Download PDF](../assets/materials/f24-pointers-2.pdf){: download="" }. Arrays, pointer relationships and lifetime; skip the historical schedule on page 17.
- [Patt and Patel](sources.md#patt-and-patel), Chapter 16, develops arrays and pointers with more diagrams and examples.

## Scope of the C-language statements

C89 has no built-in Boolean type. C99 added `_Bool`. Integer conditions still use zero for false and nonzero for true. The archived code spans several C dialects, so check the language settings when you compile an older example.

??? note "Case study from the slides"

    The November 2025 Cloudflare incident is a reminder to check the data a program receives. A query began returning duplicate rows. The generated configuration exceeded a feature limit, and the software failed when it tried to load it. When a function consumes an array and a length, ask who checks that count and what the function should do when it exceeds the expected size. [Fall 2025 case study, pp. 23–38](../assets/materials/f25-ch08.pdf#page=23) · [Cloudflare's incident report](https://blog.cloudflare.com/18-november-2025-outage/)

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
