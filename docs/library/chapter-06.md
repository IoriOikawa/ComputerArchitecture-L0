# Chapter 6 · Assembly, subroutines and data structures

Follow a symbolic program from labels to machine words, then make one LC-3 routine call another. Use the resulting stack to compare how stacks, queues and linked lists organize their data.

**Before you begin** Work through [the assembly example in Chapter 5](chapter-05.md#trace-a-character-count).

## Resolve a label in two passes

The assembler needs to know an address even when a branch or call refers to a label later in the file. In the first pass, a **location counter** starts at the address in `.ORIG`. As the assembler counts words, it records labels in a **symbol table**. An instruction or `.FILL` takes one word, while `.BLKW` and `.STRINGZ` can take several. The second pass uses that table to encode each reference. [Fall 2025 slides, pp. 15–16](../assets/materials/f25-ch06.pdf#page=15)

The slides reuse the subtraction loop from Chapter 5+. Starting at `x3005`, pass one finds `LOOP` at `x3007` and `DATA` at `x300A`. In pass two, subtract the PC after fetch from each target address.

| Instruction | Calculation in the second pass |
| --- | --- |
| `LEA R2, DATA` at `x3005` | `x300A − x3006 = +4`. The instruction word is `xE404`. |
| `BRzp LOOP` at `x3008` | `x3007 − x3009 = −2`. The instruction word is `x07FE`. |

Both labels produce relative offsets because these instruction formats encode an offset. [Fall 2025 worked assembly, pp. 17–29](../assets/materials/f25-ch06.pdf#page=17) · [2024 collection, Assembly programming](../assets/materials/f24-assembly.pdf)

Apply the same rule to the program below. The call at `x3003` sees `TWICE_NEXT` at `x3006`. Its offset is `x3006 − x3004 = 2` words, so the call encodes as `x4802`.

After assembly, an LC-3 object file carries the program's machine words and their load address. **Loading** places those words in memory. **Linking** resolves references across separately assembled or compiled modules. The lecture's hypotenuse example has a caller refer to a separately supplied square-root routine. An external symbol names that routine until the modules are put together. Support for directives such as `.EXTERNAL` varies by assembler. [Fall 2025 object files and linking, pp. 63–73](../assets/materials/f25-ch06.pdf#page=63)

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

The lecture's `2sComp` routine describes a contract in registers. The caller passes the value in `R0` and the routine returns its negation there. With a **caller-save** rule the caller preserves a register it still needs. With a **callee-save** rule the called routine restores the register it promised to preserve. A stack gives each active call its own saved state. [Fall 2025 calling conventions, pp. 48–56](../assets/materials/f25-ch06.pdf#page=48)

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
