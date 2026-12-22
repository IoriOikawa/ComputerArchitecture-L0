# Chapter 6 · Assembly, subroutines and data structures

Follow a symbolic program from labels to machine words, then make one LC-3 routine call another. Use the resulting stack to compare how stacks, queues and linked lists organize their data.

**Before you begin** Work through [the assembly example in Chapter 5](chapter-05.md#trace-a-character-count).

## Resolve a label in two passes

The assembler needs to know an address even when a branch or call refers to a label later in the file. The 2024 assembly lecture builds the **symbol table**, a mapping from each label to its address, in the first pass. It counts words as it goes. An instruction or `.FILL` takes one word, while `.BLKW` and `.STRINGZ` can take several.

In the second pass, the assembler uses the symbol table to encode instructions. In the program below, the call at `x3003` sees `TWICE_NEXT` at `x3006`. Its offset is `x3006 − x3004 = 2` words because `x3004` is the PC after fetch. The call encodes as `x4802`.

After assembly, an LC-3 object file carries the program's machine words and their load address. **Loading** places those words in simulated memory. **Linking** resolves references across separately assembled or compiled modules. The Fall 2025 slides illustrate external symbols, whose syntax and support vary by tool. The example below keeps everything in one assembly file.

## Call a routine that calls another routine

`JSR` calls a routine at a PC-relative target. `JSRR` takes the target from a register. Both save the return address in `R7`. `RET` is assembly shorthand for `JMP R7`.

Each routine needs a **calling convention** that says where arguments and results go and which registers it may change. Here, both routines take an integer in `R0` and return the result in `R0`. `TWICE_NEXT` calls `INCREMENT`, so it saves its own return address on a stack first. In this example, `R6` acts as the stack pointer and starts at `x4000`. A push decrements `R6` before writing the new top word.

```asm
        .ORIG x3000
        LD   R6, STACK_TOP
        AND  R0, R0, #0
        ADD  R0, R0, #3
        JSR  TWICE_NEXT
        ST   R0, RESULT
        HALT

TWICE_NEXT
        ADD  R6, R6, #-1
        STR  R7, R6, #0
        JSR  INCREMENT
        ADD  R0, R0, R0
        LDR  R7, R6, #0
        ADD  R6, R6, #1
        RET

INCREMENT
        ADD  R0, R0, #1
        RET

STACK_TOP .FILL x4000
RESULT    .BLKW #1
        .END
```

The first call puts `x3004` in `R7`. The nested call changes it to `x3009`. When `INCREMENT` returns there, the outer routine doubles 4, reloads `x3004`, and returns to the caller. Save the program as `calls.asm`, [assemble and load it](chapter-04.md#assemble-and-run-the-example), and stop at `x3005`. Expect `R0 = x0008`, `R6 = x4000`, and `M[x3010] = x0008`.

Use a **caller-save** rule when the caller is responsible for preserving a register it needs after the call. Use a **callee-save** rule when the called routine promises to restore the register it uses. Write down the agreement before using routines written by others. A single fixed memory slot for a return address works for a routine that cannot overlap with another call to itself. A stack lets each active call keep its own saved state.

### Ask the system for input or output

An LC-3 program can execute `TRAP` to request a service. A **trap vector** selects the entry from a table of service addresses. In the course tools, `GETC` (`TRAP x20`) reads a character into `R0`, `OUT` (`TRAP x21`) writes a character from the low byte of `R0`, and `PUTS` (`TRAP x22`) reads a zero-terminated string from the address in `R0`.

A device can also raise an **interrupt**, for example when a keyboard has input. The machine decides when to service a pending interrupt. A trap request starts with an instruction in your program. For details of how the system saves and restores state, use the LC-3 reference for your simulator's ISA version.

## Pick a data structure by its behavior

An **abstract data type** specifies the operations and their effects. You can test whether a stack behaves correctly without knowing which addresses it uses.

| Structure | What a removal returns | If you add 21 and then 35 |
| --- | --- | --- |
| Stack | Most recently added item, or last in, first out (LIFO) | The first pop returns 35. |
| Queue | Earliest remaining item, or first in, first out (FIFO) | The first removal returns 21. |

Both can use a fixed-size array. Reject a removal when the structure is empty and an insertion when it is full. A queue can reuse freed cells by wrapping at the end. One design keeps the index of the first item and the number of items. In a capacity-three queue with first index 2 and one item, the next insertion goes in slot `(2 + 1) mod 3 = 0`.

In the LC-3 calculator project, the data stack holds operands. Push 2, push 3, then apply addition by popping both and pushing 5. The program can use a separate call stack to save return addresses and registers while it does that work.

The closing slides use the Java Virtual Machine (JVM) as another stack example. In its instruction set, each method call has a frame with local variables and an operand stack for intermediate results. [Java Virtual Machine specification on frames](https://docs.oracle.com/javase/specs/jvms/se25/html/jvms-2.html#jvms-2.6)

### Compare arrays and linked lists in memory

An array of LC-3 words starting at `x4100` puts element `i` at `x4100 + i`. A linked list can place its nodes anywhere and store a link to the next node. If the current node address is in `R1`, this two-word layout puts the value at offset 0 and the next address at offset 1.

| Node address | Value at offset 0 | Next address at offset 1 |
| --- | --- | --- |
| `x4100` | 9 | `x4120` |
| `x4120` | 4 | `x0000` |

To visit the nodes, read the value and load the next address. Stop when the next address is zero. With an array, you compute the address of the element directly. With this list, finding the second node requires reading the first node's link. Assignment 2 asks you to implement both layouts. The [C extensions](c-extensions.md#build-and-release-a-list) revisit the list with a C pointer field.

## Check your understanding

1. Why would removing the save and restore of `R7` break `TWICE_NEXT`?
2. In the two-node list above, which instruction uses the saved next address to advance when `R1` holds the current node's address? Where does it go on the first step?

??? note "Answers"

    1. The nested `JSR` overwrites `R7` with `x3009`. The outer `RET` needs `x3004`. The saved word lets the outer routine recover that return address.
    2. Use `LDR R1, R1, #1` to load the next address into `R1`. From the first node it loads `x4120`. Check for zero before dereferencing the updated pointer.

## Reading order

- [Assembly, subroutines and abstract data structures](../assets/materials/f25-ch06.pdf) (128 pages · PDF · 3.8 MiB). [Download PDF](../assets/materials/f25-ch06.pdf){: download="" }. Main chapter, organized into the smaller reading blocks below.
- [Assembly format and symbol tables](../assets/materials/f24-assembly.pdf) (17 pages · PDF · 585 KiB). [Download PDF](../assets/materials/f24-assembly.pdf){: download="" }. A shorter companion for assembly format, pseudo-operations and symbol tables.
- [Patt and Patel](sources.md#patt-and-patel), Chapters 7–10, provides more assembly, data structure and I/O examples. [Nisan and Schocken](sources.md#nisan-and-schocken) use the Hack computer for an assembler project and a separate stack-based virtual-machine project.

## Reading blocks

| Pages | Topic | Connection |
| --- | --- | --- |
| 3–29 | Assembly and symbol tables | Explains how Chapter 5+ notation becomes machine code |
| 32–59 | TRAP, subroutines, register saving and arguments | Prepares reusable operations for projects |
| 63–81 | Object files, linking and loading | Conceptual bridge to the C build process; tool support for `.EXTERNAL` must be checked |
| 82–106 | Abstract data structures and stacks | Preparation for the LC-3 calculator |
| 107–121 | Queues and wrap-around | Compare the operation contracts of stacks and queues |
| 122–128 | Virtual machines and JVM | Optional connection to higher-level execution models |

## Across the two languages

First use Assignment 2 to represent arrays and linked lists directly in LC-3 memory. After C pointers, return to the same structures in [the C extension](c-extensions.md). Compare the representation and traversal, rather than treating these as two unrelated topics.

## Practice and projects

- [Assignment 2: arrays and linked lists in LC-3](../assets/materials/f25-a2.pdf) (4 pages · PDF · 25 KiB). [Download PDF](../assets/materials/f25-a2.pdf){: download="" }. Arrays and linked lists at ISA level.
- [Project: stack-based LC-3 calculator](../assets/materials/f25-lc3-project.pdf) (6 pages · PDF · 36 KiB). [Download PDF](../assets/materials/f25-lc3-project.pdf){: download="" }. Stack-based integer calculator: subroutines, I/O, conversions and stack operations.
- [Project: Caesar cipher in LC-3](../assets/materials/f24-lc3-project.pdf) (2 pages · PDF · 82 KiB). [Download PDF](../assets/materials/f24-lc3-project.pdf){: download="" }. Alternative project: Caesar cipher in LC-3. Use as an I/O and control-flow exercise; the historical security claims in its introduction need revision.

Original files retain historical dates and course instructions. Use them as archived learning materials; see [source notes](sources.md) and [known corrections](errata.md).

**Continue:** [Chapter 7: high-level languages and building C](chapter-07.md)
