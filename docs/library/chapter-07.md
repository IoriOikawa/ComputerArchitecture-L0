# Chapter 7 · High-level languages and building C

Build a C program from source and run it with a file as input. The program reuses the LC-3 counting loop and introduces the shell steps from the earlier Linux and C lessons.

**Before you begin** Review the difference between [assembly, linking and loading](chapter-06.md#resolve-a-label-in-two-passes) and the [LC-3 counting loop](chapter-05.md#trace-a-character-count).

## Read the C and Java comparison

The lecture describes C as high-level when you compare it with assembly. The same C code exposes more details about memory when you compare it with Java. Look at what the language or its runtime does for you, and what the program has to handle. [Fall 2025 abstraction slides, pp. 7–11](../assets/materials/f25-ch07.pdf#page=7) · [C and Java, pp. 19–22](../assets/materials/f25-ch07.pdf#page=19)

| Task | What to look for in the comparison |
| --- | --- |
| Declare a loop counter | Java can declare the counter in the `for` header. The C89 example declares it at the start of the block and assigns its first value in the header. |
| Access an array element | Java checks that the index is within the array. In C, write the loop condition or an explicit check so each access stays in range. |
| Allocate an object | Java's runtime manages reclamation. When a C program obtains storage from `malloc`, it must arrange for that storage to be released. |

For the loop itself, the familiar `while` and `for` structure carries over. The `do` loop tests its condition after the body, so it executes once even if the first test is false. [Fall 2025 control-flow comparison, p. 28](../assets/materials/f25-ch07.pdf#page=28) · [Earlier C control-flow slides](../assets/materials/f24-c-controls.pptx)

## Write the loop in C

C lets you express the loop in terms of variables, types, conditions and function calls. A compiler chooses target instructions, and the standard library provides operations such as reading a character. The instructions depend on the target machine. A normal host C compiler produces code for the chosen host target.

In the earlier C lessons, a function prototype gives its name, return type and parameter types. Its definition supplies the body. For the example below, `stdio.h` declares input and output functions for the compiler. That lets it check how the program calls them before the linker locates the definitions.

On the slide, `charcount.c` counts every character from standard input, the stream the program reads by default. You can account for its result of 14 by counting six characters plus a newline on each of the two input lines. The web version keeps the same input loop and counts only uppercase A, as in the LC-3 exercise. Save it as `charcount.c`. [Fall 2025 character-count example, pp. 35–39](../assets/materials/f25-ch07.pdf#page=35)

```c
#include <stdio.h>

int main(void)
{
    int ch;
    unsigned long count = 0;

    while ((ch = getchar()) != EOF) {
        if (ch == 'A') {
            count += 1;
        }
    }

    if (ferror(stdin)) {
        fputs("Could not read the input.\n", stderr);
        return 1;
    }

    printf("%lu\n", count);
    return 0;
}
```

`getchar()` returns an `int` that can carry a character value or `EOF`. The latter indicates the end of the stream or a read error. Use `ferror(stdin)` to check whether a read error ended the loop. Chapter 5 stopped at a zero word stored in memory. This version stops when the input operation reports `EOF`, so a zero byte in the stream does not end the count. [GNU C Library character input reference](https://sourceware.org/glibc/manual/latest/html_node/Character-Input.html)

`count` is an `unsigned long`, so its decimal format in `printf` is `%lu`. With the small files used here, it is large enough for every possible count.

## Build and run it from a shell

Open a terminal in the folder that holds `charcount.c`. Use `pwd` to see the current directory and `ls` to check that the file is there. The commands below use GCC or Clang as `cc`.

```sh
cc -std=c90 -pedantic-errors -Wall -Wextra charcount.c -o charcount
printf 'BANANA\n' > sample.txt
./charcount < sample.txt
```

The output is `3`. The shell connects the file to the program's input with `<`. Use `./charcount < sample.txt > result.txt` to send the printed count to a file. The `./` in the command selects the executable in your current directory. The lecture shows the same two redirections with the all-character counter. [Fall 2025 redirection examples, pp. 38–39](../assets/materials/f25-ch07.pdf#page=38)

`C89` and `C90` refer to the ANSI and ISO editions of the first C standard. The lesson examples use that style. In particular, place declarations before statements in each block and use `/* ... */` for comments. The `-std=c90` and `-pedantic-errors` options ask the compiler to check this dialect.

The slides show why uppercase conversion based on the numbers 97, 122 and 32 assumes ASCII. The standard interface is `toupper` in `<ctype.h>`. For a case-insensitive count, compare `toupper(ch)` with `'A'` after checking for `EOF`. The result of `getchar()` after that check is a valid input to `toupper`. [Fall 2025 character-encoding and interface slides, pp. 50–56](../assets/materials/f25-ch07.pdf#page=50) · [GNU C Library case conversion reference](https://sourceware.org/glibc/manual/latest/html_node/Case-Conversion.html)

## See what each build stage produces

Run these commands one at a time. Each command uses the previous stage's output. The last command produces the executable again.

```sh
cc -std=c90 -E charcount.c -o charcount.i
cc -std=c90 -S charcount.i -o charcount.s
cc -c charcount.s -o charcount.o
cc charcount.o -o charcount
```

| Stage | What you can inspect |
| --- | --- |
| Preprocess | `charcount.i` has the source after header inclusion and macro expansion. |
| Compile | `charcount.s` is assembly for the selected target. |
| Assemble | `charcount.o` contains machine code and information the linker needs. |
| Link | `charcount` is the executable. The linker resolves references such as `printf` through the target's libraries. |

Use the slide's `getchar` call to follow one name through the build. The header supplies a declaration before compilation. The object file can refer to the library function, and the linker handles the reference. When the executable links dynamically, the library supplies the implementation at run time. The slide uses one system's header and library paths as examples. Keep the symbolic `EOF` in your source. [Fall 2025 build stages, pp. 40–49](../assets/materials/f25-ch07.pdf#page=40)

Use the error message to identify the stage to inspect. An undeclared name in C points you back to the source or its headers. An undefined reference during linking points to a missing definition or library. Once the program runs, use a small known input and step through the loop to compare the values of `ch` and `count`. [GCC stage options](https://gcc.gnu.org/onlinedocs/gcc/Overall-Options.html)

## Check your understanding

1. What should the program print for an empty file and for a file containing `aAa`?
2. Which command gives you readable target assembly? Which command combines an object file with the required library references?
3. For the file created above, containing BANANA and one newline, how many characters does the slide's all-character counter count?

??? note "Answers"

    1. The empty file prints 0. The second prints 1 because only the uppercase A matches.
    2. `cc -std=c90 -S charcount.i -o charcount.s` produces assembly. `cc charcount.o -o charcount` links the program.
    3. It counts 7. The web counter prints 3 because it only increments for A.

## Reading order

- [Introduction to high-level languages](../assets/materials/f25-ch07.pdf) (56 pages · PDF · 9.0 MiB). [Download PDF](../assets/materials/f25-ch07.pdf){: download="" }. Main lecture: language comparisons, a character-counting program and the C build process.
- [Linux command-line lecture](../assets/materials/f24-linux.pdf) (30 pages · PDF · 173 KiB). [Download PDF](../assets/materials/f24-linux.pdf){: download="" }. Read before trying command-line examples if the shell is unfamiliar.
- [Linux command reference sheet](../assets/materials/f24-linux-sheet.pdf) (1 pages · PDF · 88 KiB). [Download PDF](../assets/materials/f24-linux-sheet.pdf){: download="" }. Keep nearby as a compact command reference.
- [C basics](../assets/materials/f24-c-basics.pptx) (16 pages · PPTX · 246 KiB). PPTX only: variables and operations.
- [Control structures in C](../assets/materials/f24-c-controls.pptx) (15 pages · PPTX · 90 KiB). PPTX only: conditions and iteration.
- [C functions and runtime stack](../assets/materials/f24-c-functions.pptx) (11 pages · PPTX · 199 KiB). PPTX only: functions and the runtime stack.
- [IDE and debugging](../assets/materials/f24-c-debugging.pptx) (10 pages · PPTX · 258 KiB). PPTX only: a historical IDE walkthrough; focus on breakpoints and stepping concepts.
- [Patt and Patel](sources.md#patt-and-patel), Chapters 11–15, gives additional practice with C types, control flow, functions and debugging.

## How the older slides help

The four PPTX decks come from the old `didn_t use` directory. They fill practical C-language steps between the Fall25 overview and pointers. Their presence in the library does not imply they were taught in Fall25.

## Original small examples

These are experiments to inspect, not a validated portable C89 starter kit. In particular, the data-type experiment includes signed-overflow and binary-literal issues.

- [Original character arithmetic example](../assets/materials/f24-c-bitwise.c) (C · 1 KiB).
- [Original division and conversion example](../assets/materials/f24-c-divs.c) (C · 1 KiB).
- [Original data-type experiment](../assets/materials/f24-c-test.c) (C · 1 KiB).

## Practice and projects

- [C warm-up classroom exercises](../assets/materials/f24-practice4.pdf) (1 page · PDF · 96 KiB). [Download PDF](../assets/materials/f24-practice4.pdf){: download="" }. Try the triangle with nested loops first. Then move the print logic into a function. The Fibonacci task uses the starting values stated in that sheet.
- [Earlier C warm-up exercise variant](../assets/materials/f24-c-warmup-legacy.pdf) (1 pages · PDF · 95 KiB). [Download PDF](../assets/materials/f24-c-warmup-legacy.pdf){: download="" }. Earlier warm-up variant, retained separately rather than assumed identical.

Original files retain historical dates and course instructions. Use them as archived learning materials; see [source notes](sources.md) and [known corrections](errata.md).

**Continue:** [Chapter 8: C, indirection and pointers](chapter-08.md)
