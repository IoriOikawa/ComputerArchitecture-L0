# Chapter 8 · C, indirection and pointers

In Chapter 7, `text[i]` picked a character by its position in `BANANA`. This time you'll keep the address of the current character and move it one place at a time. Trace where it points on paper, then run the C program and check your trace. Next, use the same idea to swap two values in the caller. [Chapter 7 character counter](chapter-07.md#write-the-loop-in-c)

## Follow a pointer to its object

Start with the 2024 lecture's example of an integer that holds 4. A **pointer** can hold the address of a variable. The expression `&value` gives the address of `value`. In the declaration `int *p`, the star says `p` holds the address of an `int`. In an expression, `*p` means to follow the address in `p` and access the integer there. This is called **dereferencing**. [Fall 2024 Pointers I, pp. 6–12](../assets/materials/f24-pointers-1.pdf#page=6) · [Fall 2025 address and dereference operators, p. 57](../assets/materials/f25-ch08.pdf#page=57)

```c
int value = 4;
int *p = &value;
int before = *p;

*p = before + 1;
```

Here `int before = *p` reads 4 and saves a copy in `before`. The assignment `*p = before + 1` writes 5 into `value`. Afterward, `p` still holds `&value` and `before` still holds 4. Reading and writing through `p` both reach the same variable.

## Trace the pointer on paper { #walk-within-an-array }

The declaration `char word[] = "BANANA";` gives you six letters and one terminating zero character, written `'\0'`. Start `p` at `&word[0]`. Write down addresses as `&word[0]`, `&word[1]` and so on. That way you can follow the trace without knowing which addresses your machine will use. [Fall 2025 string layout, pp. 44–46](../assets/materials/f25-ch08.pdf#page=44)

The old array lecture shows that `text[i]` reads the same element as `*(text + i)`. Here `text` points to the first character. At step `i`, let `p` hold the address `text + i`. Then `*p` gives the character you used to read with `text[i]`. [Fall 2024 Pointers II, pp. 10–11](../assets/materials/f24-pointers-2.pdf#page=10)

1. **Look at `*p`.** If it is `'\0'`, stop and keep the current count.
2. **Check for a match.** If `*p` is `'A'`, add one to the count.
3. **Move to the next element.** Use `++p` after each letter, even when it did not match.

Fill in the remaining rows starting with a count of zero. On the last row, does `p` move again?

| `p` before the test | `*p` | Count afterward | Where `p` goes next |
| --- | --- | --- | --- |
| `&word[0]` | `'B'` | 0 | `&word[1]` |
| `&word[1]` | `'A'` | 1 | `&word[2]` |
| `&word[2]` | `'N'` | ? | ? |
| `&word[3]` | `'A'` | ? | ? |
| `&word[4]` | `'N'` | ? | ? |
| `&word[5]` | `'A'` | ? | ? |
| `&word[6]` | `'\0'` | ? | ? |

??? note "Check your paper trace"

    | `p` before the test | `*p` | Count afterward | Where `p` goes next |
    | --- | --- | --- | --- |
    | `&word[2]` | `'N'` | 1 | `&word[3]` |
    | `&word[3]` | `'A'` | 2 | `&word[4]` |
    | `&word[4]` | `'N'` | 2 | `&word[5]` |
    | `&word[5]` | `'A'` | 3 | `&word[6]` |
    | `&word[6]` | `'\0'` | 3 | Stays at `&word[6]` |

    The end test reads the zero character at position 6. The loop exits before it checks for a match or advances the pointer. The LC-3 loop did the same thing with `R3` and the zero word. [Chapter 5 paper trace](chapter-05.md#trace-a-character-count)

### Step through the string in your browser

Watch the pointer move by one character at each step. Compare an empty string with `BANANA`. When the count stops, check which element is still under the pointer.

<div data-course-lab="count">
  <p>Paper check: BANANA stops at &amp;word[6] with a count of 3. The empty string stops at &amp;word[0] with a count of 0.</p>
</div>

## Run the pointer version in C

Save this as `pointers.c`. In the call `count_char(word, 'A')`, `word` gives the address of the first element. Inside the function, `p` starts with a copy of that address. The parameter and the local pointer use `const char *` because the function only reads the characters. [Fall 2024 Pointers II, pp. 4–6](../assets/materials/f24-pointers-2.pdf#page=4)

```c
#include <stdio.h>

static unsigned long count_char(const char *text, char target)
{
    const char *p = text;
    unsigned long count = 0;

    while (*p != '\0') {
        if (*p == target) {
            count += 1;
        }
        ++p;
    }
    return count;
}

int main(void)
{
    char word[] = "BANANA";

    printf("%lu\n", count_char(word, 'A'));
    return 0;
}
```

Open a terminal in the folder with `pointers.c`. Build it with the same command pattern as Chapter 7, then run it. It should print `3`. [Chapter 7 C90 build](chapter-07.md#build-and-run-it-from-a-shell)

```sh
cc -std=c90 -pedantic-errors -Wall -Wextra pointers.c -o pointers
./pointers
```

??? note "Print the positions to check every row"

    Add this line just before `++p`, after the match check.

    ```c
    printf("word[%ld] %c: count = %lu\n", (long)(p - text), *p, count);
    ```

    Add this line after the loop, before `return count`.

    ```c
    printf("word[%ld] stop: count = %lu\n", (long)(p - text), count);
    ```

    While both pointers are in this array, `p - text` gives the current position in elements from its start. Build again and compare the positions and counts with your paper trace. The first line should be `word[0] B: count = 0`. The stop line should be `word[6] stop: count = 3`, followed by the returned count.

Try changing the string to `""`. Predict which position the loop will stop at and what it will return. Then try `"A\0AA"`. The array still holds all three `A`s. How many does the string loop reach?

??? note "Check both inputs"

    The empty string starts with a zero at position 0 and returns 0. In `"A\0AA"`, position 0 matches and the explicit zero at position 1 ends the scan. The function returns 1.

    To count all three `A`s, pass 4 as the number of elements to examine. Those elements include the explicit zero. The automatically added terminator is at position 4. A loop over positions 0 through 3 treats the explicit zero as data.

## Swap two values through their addresses

The 2024 lecture starts with 3 and 10. Follow both calls below. For each assignment, ask which variable gets written. Start with the two parameters inside `swap_values`. Then use `&a` and `&b` to work out where `*first` and `*second` lead inside `swap_at`. [Fall 2024 swap with integers, pp. 4–5](../assets/materials/f24-pointers-1.pdf#page=4) · [Swap with addresses, pp. 13–16](../assets/materials/f24-pointers-1.pdf#page=13)

Save this as `swap.c`. Before running it, predict the pair of numbers each `printf` will display.

```c
#include <stdio.h>

static void swap_values(int first, int second)
{
    int saved = first;

    first = second;
    second = saved;
}

static void swap_at(int *first, int *second)
{
    int saved = *first;

    *first = *second;
    *second = saved;
}

int main(void)
{
    int a = 3;
    int b = 10;

    swap_values(a, b);
    printf("After swap_values: %d %d\n", a, b);

    swap_at(&a, &b);
    printf("After swap_at: %d %d\n", a, b);
    return 0;
}
```

```sh
cc -std=c90 -pedantic-errors -Wall -Wextra swap.c -o swap
./swap
```

??? note "Check what the caller sees"

    ```text
    After swap_values: 3 10
    After swap_at: 10 3
    ```

    `swap_values` receives copies of the two integers. Assigning to its parameters exchanges those copies inside the function.

    `swap_at` also receives copies. This time they are copies of addresses. On entry, `first` holds `&a` and `second` holds `&b`. The stars in the assignments follow those addresses.

    | Line just executed | `saved` | Caller's `a` | Caller's `b` |
    | --- | --- | --- | --- |
    | `int saved = *first;` | 3 | 3 | 10 |
    | `*first = *second;` | 3 | 10 | 10 |
    | `*second = saved;` | 3 | 10 | 3 |

Both calls use C's rule that a parameter receives a copy of the argument's value. If you assign `first = second` in `swap_at`, you only change where the local pointer `first` points. If you assign `*first = *second`, you write to the caller's variable that `first` points to. [Fall 2024 call trace, pp. 14–16](../assets/materials/f24-pointers-1.pdf#page=14) · [C language reference for function arguments](https://www.open-std.org/jtc1/sc22/wg14/www/docs/n1570.pdf#page=99)

### Try the 2024 pointer exercises { #check-your-understanding }

- **Set a value through its address.** In question 2, the caller starts with `val = 10`. It calls `func(&val)`, and `func` executes `*ptr = 30`. Which variable holds 30 after the call? [Fall 2024 pointer exercises, question 2](../assets/materials/f24-practice5.pdf#page=1)
- **Follow three writes.** In question 3, `ptr` holds `&x` throughout. Trace `*ptr = 5`, then `*ptr += 3`, then `(*ptr)++`. What does `x` hold after each line? [Fall 2024 pointer exercises, question 3](../assets/materials/f24-practice5.pdf#page=1)

??? note "Check what each write changes"

    - **Set the caller's variable.** The function receives `&val`, so writing to `*ptr` sets the caller's `val` to 30.
    - **Increment the integer.** `x` becomes 5, 8 and 9. In `(*ptr)++`, the parentheses select the integer to increment. In the string loop, `++p` advances the pointer itself.

### Swap two string pointers

Question 5 applies the same rule when the variables you want to swap are themselves pointers. Suppose `left` and `right` are `const char *` variables pointing to `"Hello"` and `"World"`. A function that receives `left` and `right` can swap its local pointers. What arguments should you pass to swap the caller's two pointer variables? [Fall 2024 pointer exercises, question 5](../assets/materials/f24-practice5.pdf#page=2)

??? note "Check the addresses of the pointers"

    Pass `&left` and `&right`. Each argument is the address of a `const char *` variable, so each parameter has type `const char **`. Following one star reaches the caller's pointer variable. You can swap where those variables point with the same three assignments as the integer example.

    ```c
    static void swap_strings(const char **first, const char **second)
    {
        const char *saved = *first;

        *first = *second;
        *second = saved;
    }
    ```

    After `swap_strings(&left, &right)`, printing `left` and then `right` with `%s` gives `World Hello`.

## Know which elements the pointer can reach

Where `word` is declared in `main`, `sizeof word` is 7 bytes because it measures the whole array. Inside `count_char`, `sizeof p` measures the pointer. The function uses the zero character to find the end. For data without an end marker, pass an element count along with the address. [Fall 2024 Pointers II, pp. 4–6](../assets/materials/f24-pointers-2.pdf#page=4)

Moving a pointer by one advances it by one element of its type. An `int *` moves to the next `int`, just as a `char *` moves to the next character. A pointer can reach one position past the end of the array for comparison. Read or write only while it points to an element in the array.

In the lecture's last array loop, the input holds `{1, 2, 3}` and the output holds `{3, 6, 9}`. If `out` is the output array in your current block, `sizeof out / sizeof out[0]` gives its number of elements. A function that receives a pointer to `out[0]` can use that number as its loop bound. [Fall 2025 array example, pp. 67–69](../assets/materials/f25-ch08.pdf#page=67)

??? note "Read the lecture's pointer diagram"

    In the slide, `a` and `b` each hold 42. With `pa = &a` and `pb = &b`, the address comparison `pa == pb` is false. The integer comparison `*pa == *pb` is true. The pointer `pc = &pa` points to the variable `pa`, so `**pc = 7` changes only `a`. [Fall 2025 pointer diagram, p. 58](../assets/materials/f25-ch08.pdf#page=58)

    In a declaration such as `int *p1, p2`, only `p1` is a pointer. Write `int *p1, *p2` for two pointers. [Fall 2025 pointer declarations, pp. 59–60](../assets/materials/f25-ch08.pdf#page=59)

## Keep the object alive for every access

In question 4, `toLowerCase` returns the address of an array it created inside the function. That array stops existing when the function returns. The caller needs an array that will still be there when it reads the converted text. [Fall 2024 pointer exercises, question 4](../assets/materials/f24-practice5.pdf#page=2) · [Lifetime correction](errata.md#returning-a-local-array)

One way to fix the exercise is to let the caller provide the output array and its capacity. The function checks for space for the converted characters and the final `'\0'` before writing. The caller's array is still available after the function returns. [Working with allocated storage in the C extensions](c-extensions.md#build-and-release-a-list)

A null pointer represents the absence of an object. If `p` is either null or points to a live `int`, you can write `p != NULL && *p == 30`. When the first test is false, `&&` skips the second test, so the program only reads an integer when there is one.

## Read the uppercasing loop

The lecture opens with a program that reads one character, converts lowercase letters to uppercase, and writes each result with `putchar`. It uses the same `getchar` and `EOF` pattern as Chapter 7. The slide about comments asks you to describe the program from the caller's perspective. For this example, the contract is that it reads standard input and writes the converted text to standard output. [Fall 2025 uppercase program and comment exercise, pp. 6–8](../assets/materials/f25-ch08.pdf#page=6)

### Check what the condition evaluates to

In C89, zero counts as false and a nonzero value counts as true. Comparisons and the operators `!`, `&&` and `||` produce integer results of 0 or 1. The slides use two short examples to show how this affects a condition. [Fall 2025 conditions and logic, pp. 9–16](../assets/materials/f25-ch08.pdf#page=9)

| Expression in the slides | How C evaluates it |
| --- | --- |
| `if (i = 5)` | Assigns 5 to `i`, then tests 5. To test equality, use `if (i == 5)`. |
| `-10 < i < -1` | Compares `-10` with `i`, then compares the resulting 0 or 1 with −1. Both give false. To test the range, use `-10 < i && i < -1`. |

In C89, declare variables at the start of their block. A nested block can have declarations of its own. [Fall 2025 declaration slides, pp. 17–22](../assets/materials/f25-ch08.pdf#page=17)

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

The two’s-complement assignment uses an array to hold the printed digits. Trace which element gets each digit and where the string ends. Then check what happens at the two ends of the signed eight-bit range. [Foundations on signed values](foundations.md#keep-track-of-width-and-signed-values)

## Practice and projects

- [HW6: C: decimal to two’s complement](../assets/materials/f24-hw6.pdf) (1 page · PDF · 83 KiB). [Download PDF](../assets/materials/f24-hw6.pdf){: download="" }. For a first version, handle the signed eight-bit range and reserve nine characters for eight digits and the terminator. Test −128, −1, 0 and 127 before trying variable widths.
- [C pointers classroom exercises](../assets/materials/f24-practice5.pdf) (2 pages · PDF · 80 KiB). [Download PDF](../assets/materials/f24-practice5.pdf){: download="" }. Start with questions 1–3 to trace changes to a shared object. Use question 4 to explain a lifetime error and sketch a caller-owned output buffer.

??? note "Original solutions and examples"

    Try the exercises first. These are archived teaching files; their code and answers have not all been revalidated.

    - [Two’s-complement converter original solution](../assets/materials/f24-twos-complement.c) (C · 2 KiB).
    - [C pointers original solutions](../assets/materials/f24-practice5-solution.pdf) (2 pages · PDF · 82 KiB). [Download PDF](../assets/materials/f24-practice5-solution.pdf){: download="" }.


The source files retain their dates and classroom instructions. [Source notes](sources.md) · [Known corrections](errata.md)

In the C extensions, you'll follow a pointer from one list node to the next and count characters in a file named on the command line. [Continue to C extensions · Files, structures, linked lists and recursion](c-extensions.md)
