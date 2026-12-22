# Chapter 7 · High-level languages and building C

In Chapter 6, the main program put 3 in `R0`, called `TWICE_NEXT` and got 8 back in `R0`. In C, you write the inputs in the call and use the value the function returns. Try this with a familiar job. Write a function that counts the uppercase `A`s in `BANANA`, then follow that program from C source to an executable. [Chapter 6 nested call](chapter-06.md#call-a-routine-that-calls-another-routine)

## Write the loop in C

Start with a function named `count_char`. Give it a string and the character to look for. Inside the function, move through the string one position at a time and add one for each match. A C string ends with a zero character, written `'\0'`. That gives the loop the same two decisions as the LC-3 version. [Earlier C basics, slide 16](../assets/materials/f24-c-basics.pptx) · [Chapter 5 paper trace](chapter-05.md#trace-a-character-count)

The earlier functions lecture shows how a **prototype** tells the compiler a function's name, its parameter types and what it returns. In this program it goes above `main`, where the compiler can see it before the call. The **definition** below `main` includes the body that does the work. [Earlier C functions lecture, slides 3–7](../assets/materials/f24-c-functions.pptx)

Try writing the body before looking at the example. Use `text[i]` to read the character at position `i`, starting from zero. Decide what makes the loop stop and what makes the count go up.

Save this as `banana.c`. In `main`, `TARGET` stands for `'A'`. Inside the function, `target` is the parameter that receives that character.

```c
#include <stdio.h>

#define TARGET 'A'

unsigned long count_char(const char text[], char target);

int main(void)
{
    unsigned long matches;

    matches = count_char("BANANA", TARGET);
    printf("%lu\n", matches);
    return 0;
}

unsigned long count_char(const char text[], char target)
{
    size_t i;
    unsigned long count = 0;

    for (i = 0; text[i] != '\0'; i += 1) {
        if (text[i] == target) {
            count += 1;
        }
    }
    return count;
}
```

`size_t` is a type for sizes and works for array positions. `const` marks `text` as read-only through this parameter. The `for` loop checks for the zero character before it enters the body. The `if` inside checks whether to add one. [Earlier C control structures, slides 3 and 9](../assets/materials/f24-c-controls.pptx)

Predict what goes into `matches` and find the `return` statement that sends the value back. The compiler uses the target machine's calling convention to pass the two arguments and bring back the result. `printf` displays the result with `%lu`, the format for `unsigned long`.

## Build and run it from a shell

On macOS or Linux, open a terminal in the folder where you saved `banana.c`. Use `pwd` to check the folder and `ls` to look for the file. Run the following with GCC or Clang as `cc`. The `./` tells the shell to run the executable in your current folder. [Fall 2024 Linux lecture on folders, p. 7](../assets/materials/f24-linux.pdf#page=7) · [Building and running C, p. 29](../assets/materials/f24-linux.pdf#page=29)

```sh
cc -std=c90 -pedantic-errors -Wall -Wextra banana.c -o banana
./banana
```

It prints `3`. The examples use the original C dialect covered in the slides, called C89 or C90. The build command checks that dialect. Declare local variables before the statements in each block.

## See what each build stage produces

The one-line build takes care of all four stages. Now feed each stage's output into the next one. The input filename's ending tells `cc` where to start. Options such as `-E`, `-S` and `-c` tell it where to stop. Run the commands in the same folder as `banana.c`. [Fall 2025 build stages, pp. 40–49](../assets/materials/f25-ch07.pdf#page=40) · [GCC stage options](https://gcc.gnu.org/onlinedocs/gcc/Overall-Options.html) · [Clang stage options](https://clang.llvm.org/docs/CommandGuide/clang.html#stage-selection-options)

### Preprocess · Read `.i` as C text

```sh
cc -std=c90 -E banana.c -o banana.i
grep -n 'matches = count_char' banana.i
```

In `banana.i`, find `matches = count_char("BANANA", 'A');`. The preprocessor replaced `TARGET` with the character from the `#define`. It also brought in text from `<stdio.h>`. Search for `printf` above `main` to see the declaration that the compiler can read. [Fall 2025 preprocessing, pp. 42–44](../assets/materials/f25-ch07.pdf#page=42)

### Compile · Find the call in `.s`

```sh
cc -std=c90 -Wall -Wextra -O0 -S banana.i -o banana.s
grep -n count_char banana.s
```

The compiler checks the C code using the declarations, then writes assembly for your target machine. `-O0` turns off optimization for this exercise. Find the reference to `count_char` in the body of `main`, then find where the function itself starts. [Fall 2025 compilation, pp. 45–47](../assets/materials/f25-ch07.pdf#page=45)

On Apple Silicon, look for `bl _count_char`. In this build, `x0` holds the address of the string and `w1` holds 65, the code for `A`. After the call returns, `x0` holds the count. Those are the same roles you tracked with `R0` in Chapter 6. Other targets use their own calling conventions. [Arm register conventions](https://github.com/ARM-software/abi-aa/blob/main/aapcs64/aapcs64.rst#general-purpose-registers)

### Assemble · Find names in `.o`

```sh
cc -c banana.s -o banana.o
file banana.o
nm banana.o
```

The assembler writes machine code in an **object file**. It also records names, called symbols, and places the linker will need to fill in. `file` identifies the format. In the output of `nm`, look for `T` beside `count_char` for code defined in this object, and `U` beside `printf` for a name used here and supplied elsewhere. On macOS these names start with an underscore. [Fall 2025 assembly stage, p. 48](../assets/materials/f25-ch07.pdf#page=48) · [Symbol letters in `nm`](https://sourceware.org/binutils/docs/binutils/nm.html)

### Link · Run the executable

```sh
cc banana.o -o banana-staged
file banana-staged
./banana-staged
```

The `cc` command asks the linker to combine the object file with the code needed to start the program. It also tells the linker where to find `printf`. The slide shows library code going into the executable. With shared libraries, the executable records which library it needs, and that library is loaded when the program runs. The new executable `banana-staged` should also print `3`. [Fall 2025 linking, p. 49](../assets/materials/f25-ch07.pdf#page=49) · [Corrected command in the archived slides](errata.md#c-linking-command)

??? note "See a missing definition at link time"

    Copy `banana.c` to `print_count.c`. Move just the `count_char` definition, including its body, to a new file named `count_char.c`. Put `#include <stddef.h>` above the definition so `size_t` is available there. Leave the prototype in `print_count.c`. The older functions lecture introduces this idea of keeping a declaration and definition in different files. [Earlier C functions lecture, slide 5](../assets/materials/f24-c-functions.pptx)

    ```sh
    cc -std=c90 -pedantic-errors -Wall -Wextra -c print_count.c count_char.c
    nm print_count.o count_char.o
    ```

    Both object files build. Find `U` beside `count_char` in `print_count.o` and `T` for the same name in `count_char.o`. Try `cc print_count.o -o banana-split` by itself. The linker reports that it needs the definition of `count_char`. Supply the second object to finish the build.

    ```sh
    cc print_count.o count_char.o -o banana-split
    ./banana-split
    ```

    The call now has a definition to use, and the program prints `3` again.

## Check your understanding

- **Change the arguments.** Predict the result for `count_char("", 'A')`, `count_char("aAa", 'A')` and `count_char("BANANA", 'N')`. Try them one at a time and rebuild after each change. If you're using a C debugger, add `-g -O0` to the one-line build. Pause on the call and use **Step Into** to watch `i` and `count` change. [Earlier C debugging, slides 7–8](../assets/materials/f24-c-debugging.pptx)
- **Read a nested call.** In the old functions slides, `main` calls `Watt`, and `Watt` calls `Volt` while it is still running. Which function resumes after that call to `Volt` returns? Which one resumes when `Watt` returns? [Earlier C functions lecture, slide 10](../assets/materials/f24-c-functions.pptx)
- **Put a loop in a function.** In the 2024 warm-up, the triangle of height 4 has rows of one, two, three and four stars. Put the nested loops inside a `void print_triangle(int height)` function and call it with 4 from `main`. Then try height zero. `void` tells the caller that the function returns without a value. [Fall 2024 C warm-up, question 1](../assets/materials/f24-practice4.pdf#page=1)

??? note "Check the calls and the triangle"

    - **Count the matches.** The three calls return 0, 1 and 2. The empty string has its zero character at position 0. The counter leaves the loop before the first comparison.
    - **Follow the returns.** `Volt` returns a value to `Watt`, which finishes the assignment that called it. `Watt` then returns to `main`. The return order is the same as in the LC-3 nested call.
    - **Print each row.** Use an outer loop over row numbers 1 through `height`. In row `r`, an inner loop prints `r` stars. After the inner loop, print one newline. When the height is zero, the outer loop's first test is false, so the helper prints nothing.

## Feed a file to the counter

The Fall 2025 slide reads standard input until there is nothing left to read. Its example counts every character in two lines, including the two newlines. Try the same setup with a file containing `BANANA` and one newline. The all-character counter would give 7. A counter that adds one only for `A` still gives 3. [Fall 2025 character counter and file input, pp. 35–39](../assets/materials/f25-ch07.pdf#page=35)

Make the sample file in your working folder. You'll use it again in the C extensions.

```sh
printf 'BANANA\n' > sample.txt
```

??? note "Build the file-input version"

    Save this as `charcount.c`. Here `getchar()` reads standard input. It returns an `int` so that it can represent a character value and the special result `EOF`. When the loop ends, `ferror(stdin)` checks whether a read error caused it to stop. A zero byte in a stream is part of the data. The string version stops at the first zero character. [C library character input](https://sourceware.org/glibc/manual/latest/html_node/Character-Input.html)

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

    ```sh
    cc -std=c90 -pedantic-errors -Wall -Wextra charcount.c -o charcount
    ./charcount < sample.txt
    ```

    The shell's `<` feeds the file to the program. To save the count in a file, use `./charcount < sample.txt > result.txt`. For a case-insensitive count, include `<ctype.h>` and compare `toupper(ch)` with `'A'` after checking for `EOF`. [Fall 2025 character conversion, pp. 50–56](../assets/materials/f25-ch07.pdf#page=50) · [C library case conversion](https://sourceware.org/glibc/manual/latest/html_node/Case-Conversion.html)

## Read the C and Java comparison

The lecture calls C a high-level language compared with assembly. It also compares the work the programmer does in C with what the Java runtime handles. Java checks array indices for you. In C, the loop has to stay within the array. In `count_char`, the terminating zero tells the loop where to stop. [Fall 2025 abstraction, pp. 7–11](../assets/materials/f25-ch07.pdf#page=7) · [C and Java, pp. 19–22](../assets/materials/f25-ch07.pdf#page=19)

## Reading order

- **Main lecture.** Use pages 35–39 for the original counter and pages 40–49 to compare the files produced at each build stage. [Fall 2025 Chapter 7 slides](../assets/materials/f25-ch07.pdf) · [Download PDF](../assets/materials/f25-ch07.pdf){: download="" }
- **Shell practice.** Use the lecture to find your working folder and build and run a small program. Keep the command reference handy. [Fall 2024 Linux lecture](../assets/materials/f24-linux.pdf) · [Linux command reference](../assets/materials/f24-linux-sheet.pdf)
- **Textbook.** Chapters 11–15 of [Patt and Patel](sources.md#patt-and-patel) give more practice with C types, control flow, functions and debugging.

### How the older slides help { #how-the-older-slides-help }

The earlier collection includes four C decks dated 2022. Use them alongside the 2024 warm-up for short examples of C syntax, calls and debugging.

- **Read the characters.** See the examples of array indexing and the zero at the end of a string. [C basics, slides 15–16](../assets/materials/f24-c-basics.pptx)
- **Check the loop test.** Compare `while`, which checks first, with `do`–`while`, which runs the body once before checking. [C control structures, slides 9–11](../assets/materials/f24-c-controls.pptx)
- **Follow a call.** Use the prototype, definition and stack examples to compare what the caller sees with what happens inside the function. [C functions and runtime stack, slides 3–7 and 10](../assets/materials/f24-c-functions.pptx)
- **Pause and look.** Use the stepping examples to check an argument on entry and a result on return. [C debugging, slides 7–8](../assets/materials/f24-c-debugging.pptx)

### Original small examples { #original-small-examples }

The older examples explore arithmetic and data types. The data-type experiment includes signed-overflow and binary-literal issues. Use the `banana.c` lab above for the C90 build.

- **Character arithmetic.** [Original example](../assets/materials/f24-c-bitwise.c)
- **Division and conversion.** [Original example](../assets/materials/f24-c-divs.c)
- **Data types.** [Original experiment](../assets/materials/f24-c-test.c)

## Practice and projects

- **Change the direction of the triangle.** In question 4, use `while` loops and start with `height` stars on the first row. Keep the same function interface. [Fall 2024 C warm-up, question 4](../assets/materials/f24-practice4.pdf#page=1)
- **Choose your starting values.** The Fibonacci warm-up starts with `F(0) = F(1) = 1`. Compare it with the convention used in Chapter 5 before you build and test your program. [Fall 2024 C warm-up, question 2](../assets/materials/f24-practice4.pdf#page=1) · [Earlier warm-up variant](../assets/materials/f24-c-warmup-legacy.pdf) · [Chapter 5 Fibonacci practice](chapter-05.md#two-complementary-paths)

The source files retain their dates and classroom instructions. [Source notes](sources.md) · [Known corrections](errata.md)

The loop used `text[i]` to reach a character. In Chapter 8, you'll use an address to reach the same character and see how a function can use an address to change a caller's data. [Continue to Chapter 8 · C, indirection and pointers](chapter-08.md)
