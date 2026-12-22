# Known corrections and reading notes

These notes record corrections to the archive and clarify how to read specific slides. Page numbers refer to the PDF, counting the cover as page 1. The stack and queue labels and the C linking command were verified in the PDFs updated on **October 18, 2026**.

## Stack and queue order

**Fixed in the current chapter PDF.** In [Assembly, subroutines and abstract data structures](../assets/materials/f25-ch06.pdf), page 90 now labels a stack “First In, Last Out”, and page 108 labels a queue “First In, First Out”. These are correct:

- **Stack:** last in, first out (LIFO).
- **Queue:** first in, first out (FIFO).

The earlier version reversed these labels. Both corrected slides were visually checked, and the website now serves the corrected chapter PDF. Definitions: [NIST stack](https://xlinux.nist.gov/dads/HTML/stack.html) and [NIST queue](https://xlinux.nist.gov/dads/HTML/queue.html).

## C linking command

**Fixed in the current chapter PDF.** In [Introduction to high-level languages](../assets/materials/f25-ch07.pdf), page 49 now shows the correct linking command:

```sh
gcc charcount.o -o charcount
```

The earlier version included `-S`, which stops before assembly and linking. The corrected slide uses ASCII hyphens and was visually checked. The website now serves the corrected chapter PDF. See [GCC output-stage options](https://gcc.gnu.org/onlinedocs/gcc/Overall-Options.html).

## Amdahl's law notation

The text above the formula on [Chapter 2, page 18](../assets/materials/f25-ch02.pdf#page=18) conflicts with the formula's legend. Use `f` for the fraction of original running time improved and `s` for that portion's speedup factor. The serial fraction is `1 − f` in the parallelism example. This agrees with the legend and the example on page 19.

## LC-3 instruction encodings

- **AND immediate.** The opcode, registers and immediate fields on [Chapter 3, page 33](../assets/materials/f25-ch03.pdf#page=33) spell `0101 1100 0011 1100` (`x5C3C`). The slide's combined binary word and hex word encode `#12`. Use the intended field `11100`, the signed five-bit value `#-4`. [Web decoding exercise](chapter-03.md#try-the-instruction-words-from-the-2025-slides)
- **PC-relative operands.** The load and branch examples on [Chapter 3, pages 35–38](../assets/materials/f25-ch03.pdf#page=35) use the PC value after fetch. The 9-bit offset range is −256 through 255 words from that value. Use this range when reading the comparison with `JMP` on [Chapter 4, page 50](../assets/materials/f25-ch04.pdf#page=50).
- **Base-register loads and stores.** The `STR` bit diagram on [Fall 2024 LC-3 instructions, page 23](../assets/materials/f24-lc3-instructions.pdf#page=23) shows the correct opcode `0111`. The bullet below it gives `0110`, which belongs to `LDR`. The six-bit offsets on pages 21 and 23 run from −32 through 31 and are added to the value in the base register. [LC-3 instruction reference](https://www.cs.colostate.edu/~cs270/.Fall18/resources/PattPatelAppA.pdf#page=4)
- **Trap vector.** On [Chapter 3, page 39](../assets/materials/f25-ch03.pdf#page=39), `x0025` is the table entry for the halt service. It contains the address where the handler starts.

## LC-3 assembly notation

- **Storage directives.** The descriptions of `.FILL` and `.BLKW` are interchanged on [Chapter 5+, page 10](../assets/materials/f25-ch05-assembly.pdf#page=10). Use `.FILL` to place one initialized word and `.BLKW` to reserve a block of words. [Chapter 6 directives, pp. 11–14](../assets/materials/f25-ch06.pdf#page=11) · [2024 assembly lecture](../assets/materials/f24-assembly.pdf)
- **Load through a register.** [Chapter 5+, page 20](../assets/materials/f25-ch05-assembly.pdf#page=20) writes `LD R1 R3` for a read from the address in `R3`. Use the base-register form `LDR R1, R3, #0` for that operation.
- **Symbol table addresses.** The small tables on [Chapter 6, pages 22–23](../assets/materials/f25-ch06.pdf#page=22) give `LOOP` as `x3008` and `DATA` as `x300B`. Use `LOOP = x3007` and `DATA = x300A`, as shown alongside the source lines and in the [machine-code listing, page 28](../assets/materials/f25-ch06.pdf#page=28). The [web exercise](chapter-06.md#pass-1-assign-addresses-to-labels) walks through these addresses.

## Branch prediction penalty

On [Chapter 5 alternate, page 57](../assets/materials/f25-ch05-hazards.pdf#page=57), 59% of conditional branches are taken. If you always predict taken and only incorrect predictions cost a cycle, charge the penalty to the other 41%. The printed prediction CPI of `1.118` instead charges it to the 59% that are taken. The [web derivation](chapter-05.md#recalculate-the-branch-prediction-example) shows both policies under the same assumptions.

## LC-3 services and stack register

- **Service inputs and outputs.** [Chapter 6, page 55](../assets/materials/f25-ch06.pdf#page=55) attributes a keyboard character returned in `R0` to `PUTS`. In the character count program, `IN` reads the character. `PUTS` uses the address in `R0` to print a string.
- **Stack pointer.** The prose on [Chapter 6, page 95](../assets/materials/f25-ch06.pdf#page=95) names `R7`. Use `R6`, as in the diagram and the stack routine in the following slides. `JSR` and `JSRR` save their return address in `R7`.
- **Queue front.** The [wrap-around diagram on page 116](../assets/materials/f25-ch06.pdf#page=116) marks the first item at `x8002`. In the protocol on pages 109 and 119–121, the `FRONT` register holds the preceding address, `x8001`. Apply that convention when tracing the full and empty tests.

## File input examples

The [earlier I/O slides, pages 15–21](../assets/materials/f24-io-files.pdf#page=15) use both formatted and character input. Pass an open `FILE *` to `fscanf` or `fprintf`. For `%s`, supply a writable array and a field width that leaves room for the terminator. Check the number of assignments before using the result. The [web I/O lesson](c-extensions.md#read-from-a-named-file) gives bounded examples and keeps the count program on character input.

## Returning a local array

In [C pointers classroom exercises](../assets/materials/f24-practice5.pdf), question 4's `toLowerCase` function already declares a `char*` return type. The function returns the address of a local array whose lifetime ends when the function returns. The original explanation focuses on the wrong cause. Review object lifetime before using this exercise and its original solution.

## C versions and archived examples

The Fall25 Chapter 8 discussion of Boolean values and declaration placement is explicitly about C89. Other archived examples use later conventions, and some contain intentional or uncorrected pitfalls. A single compiler-language setting has not yet been validated across the collection. In the C calculator task, the specified division and 32-bit range are project requirements, not properties to assume for every historical C environment.

## Assignment and source caveats

- The Fibonacci task does not fix an indexing convention. Record your starting values and indexing before comparing a result.
- The LC-3 calculator introduction mentions subtraction, while its command list specifies unary negation. Follow the explicit command list for this archived version; clarify binary subtraction in a future revision.
- The original C borrowing-system starter and completed example omit the reserved field required by the project specification.
- The recursion task is a LaTeX draft without a matching PDF in the inspected folder. Its heading and sample brace structure need editing.
- The Survival Kit describes a provided worksheet template, but no separate template was found in this import.
- The LC-3 Caesar-cipher project is useful programming practice. Its introductory claims about secrecy and detecting altered ciphertext should not be used as security guarantees.

## Version notes

The 62-page Chapter 5 alternate and 25-page Chapter 5+ contain distinct teaching material. Both remain linked alongside the main 36-page Chapter 5. Files with “copy” in their names were not discarded without comparison.

Several Fall25 Assignment 0 exports contain RTF control text. The library uses the readable `Assignment0_Survival_Kit.pdf`. Alternate exports remain in the original course folder and are recorded in the maintenance inventory.
