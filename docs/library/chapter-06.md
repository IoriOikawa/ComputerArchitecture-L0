# Chapter 6 · Assembly, subroutines and data structures

In Chapter 5, you stepped `BRz DONE` and watched the program counter (PC) jump to `x300C` when the counting loop read a zero word. This time you'll work out how the assembler turns a label like `DONE` into a branch offset. Then you'll use the simulator to see where a call goes and how it finds its way back. [Chapter 5 simulator trace](chapter-05.md#check-the-trace-in-the-simulator)

## Resolve a label in two passes

Use the Chapter 5+ loop that starts at 11 and subtracts 3 until the result is negative. The first instruction refers to `DATA` before that label appears. The assembler can handle this by reading the source twice. On the first pass, it finds where every label goes. On the second, it uses those addresses to write machine words. [Chapter 5+ subtraction loop, p. 12](../assets/materials/f25-ch05-assembly.pdf#page=12) · [Fall 2025 assembly process, pp. 15–17](../assets/materials/f25-ch06.pdf#page=15)

```asm
        .ORIG x3005
        LEA  R2, DATA
        LDR  R4, R2, #0
LOOP    ADD  R4, R4, #-3
        BRzp LOOP
        TRAP x25
DATA    .FILL x000B
        .END
```

### Pass 1 · Assign addresses to labels

Start the **location counter**, the address of the next word to lay out, at `x3005` as directed by `.ORIG`. Give each instruction one word. When a line defines a label, write down its address **before** advancing the counter. That list of names and addresses is the **symbol table**. [Fall 2025 first pass, pp. 20–23](../assets/materials/f25-ch06.pdf#page=20)

The `LEA` and `LDR` use the first two words. Finish assigning addresses down to `DATA`. The `.FILL` uses one word for the value 11. Labels and comments use no words of their own, and `.END` tells the assembler where to stop.

| Line | Address |
| --- | --- |
| `LEA R2, DATA` | `x3005` |
| `LDR R4, R2, #0` | `x3006` |
| `LOOP ADD R4, R4, #-3` | ? |
| `BRzp LOOP` | ? |
| `TRAP x25` | ? |
| `DATA .FILL x000B` | ? |

??? note "Check the symbol table"

    `LOOP` is at `x3007`, the branch is at `x3008`, and `TRAP x25` (the halt service) is at `x3009`. `DATA` is at `x300A`, so the next free address is `x300B`. Use the addresses next to the source lines on slides 22–23. The small symbol tables on those slides put both labels one word too far forward. [Symbol table correction](errata.md#lc-3-assembly-notation)

### Pass 2 · Turn labels into offsets

Start again at `x3005`. This time look up each label you use. For `LEA` and `BR`, write the distance in words from the **PC after fetch** to the target. Fetch has already advanced the PC by one word when the processor uses the offset. [Chapter 3 branch trace](chapter-03.md#decode-and-trace-three-instructions) · [Fall 2025 machine words, pp. 27–28](../assets/materials/f25-ch06.pdf#page=27)

```text
offset = target address − (instruction address + 1)
```

Work the first line. `LEA R2, DATA` is at `x3005`, so the PC after fetch is `x3006`. The symbol table gives `DATA = x300A`. The difference is +4 words, encoded as `000000100` in the nine-bit offset field. With the `LEA` opcode and the bits for `R2`, the word is `xE404`.

The assembler also writes the lines that need no lookup. The `LDR` already gives the base register `R2` and the offset `#0`. At `DATA`, `.FILL x000B` writes the word `x000B`.

Now find the PC after fetching `BRzp LOOP` at `x3008`. Use `LOOP` from your table to work out the signed offset. Try the same calculation on the Chapter 5 end check, `BRz DONE` at `x3006` with `DONE` at `x300C`.

??? note "Check the two branch offsets"

    - **Back to the loop.** `x3007 − x3009 = −2`. In nine-bit two's complement, −2 is `111111110`. The branch opcode is `0000` and the condition bits are `011` for zero or positive. Together they give `0000 011 111111110`, or `x07FE`. When the branch is taken, `x3009 − 2` lands back on the subtraction.
    - **Forward to the store.** `x300C − x3007 = +5`. The condition bits are `010` for zero and the offset bits are `000000101`, giving `x0405`. When the branch is taken, `x3007 + 5` lands on the store.

Save the subtraction example as `subtract.asm` if you want to check your work. Assemble and open the object file. In the memory panel, compare the words at `x3005` and `x3008` with your paper calculations. [Chapter 4 simulator setup](chapter-04.md#assemble-and-run-the-example)

### Try the 2024 symbol table

The earlier lecture's multiply-by-six example starts at `x3050`. On page 14, `SIX` is at `x3058`, and the word before it belongs to `NUMBER .BLKW 1`. Find the offset for the first instruction, `LD R1, SIX`. Then reserve two words for `NUMBER` with `.BLKW #2`. Where does `SIX` move, and what offset does the load need now? [Fall 2024 assembly program, p. 5](../assets/materials/f24-assembly.pdf#page=5) · [Fall 2024 symbol table, pp. 13–14](../assets/materials/f24-assembly.pdf#page=13)

??? note "Check how the reserved word moves the label"

    The load uses the PC after fetch, `x3051`. At first, the offset is `x3058 − x3051 = +7`. With two reserved words at `x3057` and `x3058`, `SIX` moves to `x3059` and the offset becomes +8. The two passes account for the extra word even though it holds data.

### From source to memory

Assembly turns source into machine words. An LC-3 object file carries the words and their load address. **Loading** places the words in memory. When the build uses separate modules, **linking** resolves references between them. The lecture's hypotenuse example calls a square-root routine supplied in a separate module. Support for directives such as `.EXTERNAL` varies by assembler. [Fall 2025 object files and linking, pp. 63–73](../assets/materials/f25-ch06.pdf#page=63)

## Call a routine that calls another routine

The offset tells a branch where to go. A subroutine call also needs an address to come back to. `JSR` saves the PC after fetch in `R7` before jumping to its target. `RET` is shorthand for `JMP R7`. The register form `JSRR` gets its target from a register and saves the return address in the same way. [Fall 2025 call and return, pp. 39–43](../assets/materials/f25-ch06.pdf#page=39) · [LC-3 instruction reference](https://www.cs.colostate.edu/~cs270/.Fall18/resources/PattPatelAppA.pdf#page=10)

In this lab, the main program puts 3 in `R0` and calls `TWICE_NEXT`. That routine calls `INCREMENT` to add one, then doubles the result. Both routines use `R0` for their input and their result. This agreement on registers is part of a **calling convention**. [Fall 2025 arguments and return values, pp. 54–56](../assets/materials/f25-ch06.pdf#page=54)

Before making the second call, `TWICE_NEXT` saves its return address in memory. This lab uses `R6` as the stack pointer. Pushing a word means subtracting one from `R6` and writing at that address. Popping means reading the saved word, then adding one to `R6`. The empty stack starts at `x4000`. [Fall 2025 stack operations, pp. 95–98](../assets/materials/f25-ch06.pdf#page=95)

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

### Trace both calls and returns in LC3Tools

Save the program as `calls.asm`, assemble it and open `calls.obj`. Set a breakpoint at `x3005` to stop before `HALT`. Use **Step In** on each call so you can see the target as soon as `JSR` runs. The 2024 debugging lecture uses the same idea of pausing at a decision and checking the PC and registers. [Chapter 4 simulator setup](chapter-04.md#assemble-and-run-the-example) · [Fall 2024 stepping and breakpoints, pp. 18–20](../assets/materials/f24-lc3-programming.pdf#page=18)

1. **Enter the first call.** Step to the `JSR` at `x3003`. Use the same offset rule from pass 2. The target is `x3006`, two words beyond the PC after fetch, `x3004`. This gives `x4802`, with +2 in the 11-bit offset field. Step once and check both the new PC and the address saved in `R7`.
2. **Save the return address.** Step the next two instructions. `R6` moves from `x4000` to `x3FFF` and `STR` copies `x3004` into that word. Keep the memory panel on `x3FFF` as you step the inner `JSR` at `x3008`. Which address does `R7` hold now? What is still in memory?
3. **Return from `INCREMENT`.** Step its `ADD` and check that `R0` holds 4. Predict where the `RET` at `x300E` will land. Step it and write down the new PC.
4. **Return to the main program.** Step the doubling, the reload of `R7` and the increment of `R6`. Predict where the `RET` at `x300C` will land. Step the return and then the store. At `x3005`, check that `R0 = x0008`, `R6 = x4000`, and `RESULT` at `x3010` holds `x0008`.

| Instruction stepped | PC afterward | `R7` afterward |
| --- | --- | --- |
| `JSR TWICE_NEXT` at `x3003` | `x3006` | `x3004` |
| `JSR INCREMENT` at `x3008` | ? | ? |
| `RET` at `x300E` | ? | ? |
| `RET` at `x300C` | ? | ? |

??? note "Check where the calls return"

    | Instruction stepped | PC afterward | `R7` afterward |
    | --- | --- | --- |
    | `JSR INCREMENT` at `x3008` | `x300D` | `x3009` |
    | `RET` at `x300E` | `x3009` | `x3009` |
    | `RET` at `x300C` | `x3004` | `x3004` |

    The inner call replaces the value in `R7`. The stack word at `x3FFF` still holds `x3004`. The outer routine loads that word back into `R7` before its own return.

    At greater nesting depths, each push uses a fresh word on the stack. The most recent save is the first one a routine restores as the calls return.

### See how saving R7 changes the return

Use the browser trace to check the two return addresses. Each step pauses at a point in the program above. Then skip the restore and predict the destination of the outer `RET`. Use LC3Tools to see the intervening instructions.

<div data-course-lab="calls">
  <p>Paper check: the inner call saves x3009 in R7. The outer RET should go to x3004. When you skip the restore, the outer RET goes to x3009 instead.</p>
</div>

??? note "Use the command-line simulator"

    Run these commands in the folder with `calls.asm`. [LC3Tools command-line guide](https://github.com/chiragsakhuja/lc3tools/blob/v2.1.0/docs/CLI.md)

    ```sh
    assembler calls.asm
    simulator calls.obj
    ```

    Enter `break set 0x3005`, then use `step in` and `regs` for the trace. Use `mem 0x3fff` to inspect the saved return address and `mem 0x3010` to check the result after the store.

### Find the first wrong return { #check-your-understanding }

Make a copy of `calls.asm`. Replace only `LDR R7, R6, #0` with `ADD R7, R7, #0`. Adding zero lets you see the value from the inner call when you reach the outer return. Assemble and open the copy. Set a breakpoint at `x300C` on the outer `RET` and run to that point. Read `R7`, predict the next PC, then step once. Which instruction would run next?

??? note "Check the missing restore"

    At the outer `RET`, `R7` still holds `x3009` from the inner call. The return goes to the doubling instruction at `x3009`. One more step doubles 8 to 16. The main program was waiting at `x3004`, so it hasn't stored the result. Restore the `LDR`, then repeat the breakpoint check. This time `R7` should hold `x3004`.

The lecture's `2sComp` routine receives a value in `R0` and returns its negation there. If the caller still needs the original number, it can save it before the call. This is the idea behind **caller-save**. With **callee-save**, the called routine restores registers it has agreed to preserve. In the lab, `TWICE_NEXT` saves `R7` before calling `INCREMENT` because it still needs that address for its own return. [Fall 2025 register saving, pp. 48–52](../assets/materials/f25-ch06.pdf#page=48)

??? note "Apply the same idea to the 2024 division exercise"

    Homework 5 starts with 40 in `R0` and 3 in `R1`. Imagine making `DIVIDE` a subroutine that returns the quotient in `R2` and the remainder in `R3`. It calls a helper to try each subtraction. After 13 accepted subtractions, the remainder is 1. What does the next trial subtraction produce? Which address must `DIVIDE` keep before calling the helper? [Fall 2024 homework 5, question 1](../assets/materials/f24-hw5.pdf#page=1)

    The next trial gives −2. Keep 13 as the quotient and 1 as the remainder. Before a helper call, save the return address to whoever called `DIVIDE`, then restore it before `DIVIDE` executes `RET`.

### Ask the system for input or output

An LC-3 program can execute `TRAP` to request a service. A **trap vector** selects the entry from a table of service addresses. `GETC` (`TRAP x20`) reads a character into `R0`. `IN` (`TRAP x23`) reads and echoes it. `OUT` (`TRAP x21`) writes a character from the low byte of `R0`. `PUTS` (`TRAP x22`) prints a zero-terminated string starting at the address in `R0`. The lecture's Hello World routine uses `LEA` to put its string address in `R0` before calling `PUTS`. [Fall 2025 trap discussion, pp. 32–35](../assets/materials/f25-ch06.pdf#page=32) · [Hello World call, pp. 45–46](../assets/materials/f25-ch06.pdf#page=45) · [Service and register notes](errata.md#lc-3-services-and-stack-register)

A device can also raise an **interrupt**, for example when a keyboard has input. The machine decides when to service a pending interrupt. A trap request starts with an instruction in your program. For details of how the system saves and restores state, use the LC-3 reference for your simulator's ISA version.

## Pick a data structure by its behavior

An **abstract data type** specifies the operations and their effects. You can test whether a stack behaves correctly without knowing which addresses it uses.

| Structure | What a removal returns | If you add 21 and then 35 |
| --- | --- | --- |
| Stack | Most recently added item, or last in, first out (LIFO) | The first pop returns 35. |
| Queue | Earliest remaining item, or first in, first out (FIFO) | The first removal returns 21. |

Both can use a fixed-size array. Reject a removal when the structure is empty and an insertion when it is full. The slides' five-entry stack starts with `R6 = x4000` and grows toward smaller addresses. Its first push writes to `x3FFF` and its fifth writes to `x3FFB`. With the stack full, reject a sixth push. An empty stack cannot be popped. [Fall 2025 stack protocol, pp. 95–106](../assets/materials/f25-ch06.pdf#page=95)

### Wrap the queue's rear pointer

The written queue protocol uses `x8000` through `x8005`. Its `FRONT` points just before the oldest item, and `REAR` points to the newest. Equal pointers mean the queue is empty. An insertion first calculates the next `REAR`, wrapping from `x8005` to `x8000`. If that candidate equals `FRONT`, the queue is full. The protocol leaves one of its six cells unused so the two cases stay distinct.

Use the state on page 109 with `FRONT = x8001` and `REAR = x8005`. Inserting 20 puts it at `x8000`. A second insertion would put the rear at `x8001`, so the routine rejects it as full. The next removal still reads `x8002`, whose value is 23. [Fall 2025 queue layout, p. 109](../assets/materials/f25-ch06.pdf#page=109) · [Wrap and full/empty tests, pp. 116–121](../assets/materials/f25-ch06.pdf#page=116) · [Diagram note](errata.md#lc-3-services-and-stack-register)

In the LC-3 calculator project, the data stack holds operands. Push 2, push 3, then apply addition by popping both and pushing 5. The program can use a separate call stack to save return addresses and registers while it does that work.

The closing slides use the Java Virtual Machine (JVM) as another stack example. In its instruction set, each method call has a frame with local variables and an operand stack for intermediate results. [Java Virtual Machine specification on frames](https://docs.oracle.com/javase/specs/jvms/se25/html/jvms-2.html#jvms-2.6)

### Compare arrays and linked lists in memory

An array of LC-3 words starting at `x4100` puts element `i` at `x4100 + i`. A linked list can place its nodes anywhere and store a link to the next node. If the current node address is in `R1`, this two-word layout puts the value at offset 0 and the next address at offset 1.

| Node address | Value at offset 0 | Next address at offset 1 |
| --- | --- | --- |
| `x4100` | 9 | `x4120` |
| `x4120` | 4 | `x0000` |

To visit the nodes, read the value and load the next address. Stop when the next address is zero. With an array, you compute the address of the element directly. With this list, reaching the second node means reading the first node's link. Assignment 2 asks you to implement both layouts. [Fall 2025 Assignment 2](../assets/materials/f25-a2.pdf)

The 2024 linked-list lecture follows each node's `next` field until it reaches `NULL`. Try the same walk here. If `R1` holds `x4100`, which load instruction advances to the next node? What is in `R1` after advancing twice? [Fall 2024 linked lists, pp. 4–6](../assets/materials/f24-linked-lists.pdf#page=4) · [Linked list in C](c-extensions.md#build-and-release-a-list)

??? note "Check the two links"

    Use `LDR R1, R1, #1`. The first load reads from `x4101` and puts `x4120` in `R1`. The second reads from `x4121` and puts `x0000` in `R1`. Check for zero before trying to read another node.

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

The nested call in this lab passes an argument and brings back a result in `R0`. In Chapter 7, you'll see the same flow in a C function call, then follow the steps that turn C source into a program. [Continue to Chapter 7 · High-level languages and building C](chapter-07.md)
