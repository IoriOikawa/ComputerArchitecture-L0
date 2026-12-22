# Chapter 3 · LC-3 components and ISA

In Foundations, you put the letter `A` in memory as the word `x0041`. Here you'll follow the instructions that read it into `R1`, copy it and store it at a new address. Then you'll predict where the processor goes next. You can work through the whole example on paper. [Foundations memory example](foundations.md#how-the-two-collections-fit)

## Set up the letter in memory { #identify-the-machine-state }

Memory holds instructions and data in 16-bit words. For this trace, the program begins at address `x3000`. The word at `x4000` holds `A`. We'll use `R3` to hold that address and `R1` to hold the letter after we read it. In this chapter, `M[x4000]` means the word stored at address `x4000`. [Fall 2024 stored-program model, pp. 4–7](../assets/materials/f24-von-neumann.pdf#page=4)

| Place to look | Before the first instruction |
| --- | --- |
| Program counter (`PC`) | `x3000`, the address of the next instruction to fetch |
| `R3` | `x4000`, the address of the input letter |
| `R1` and `R2` | `x0000` in each |
| `M[x3000]` | `x62C0`, the first instruction word |
| `M[x4000]` | `x0041`, the input letter |
| `M[x4001]` | `x0000`, a place for the copy |

LC-3 has eight working registers, `R0` through `R7`. Each holds 16 bits. The **arithmetic logic unit (ALU)** does operations such as addition and AND. The **datapath** connects the parts that move and compute values. [Fall 2025 datapath and registers, pp. 10–14](../assets/materials/f25-ch03.pdf#page=10)

## Fetch the instruction { #follow-the-datapath-during-a-fetch }

To **fetch** an instruction, the control unit uses the address in the PC. Follow the address and the word it selects. [Fall 2024 fetch walkthrough, p. 15](../assets/materials/f24-von-neumann.pdf#page=15)

1. **Select the address.** Copy `x3000` from the PC to the memory address register (`MAR`). Advance the PC by one word to `x3001`.
2. **Read the word.** Memory uses the address in the MAR and sends `x62C0` to the memory data register (`MDR`).
3. **Save the instruction for decoding.** Copy `x62C0` from the MDR to the instruction register (`IR`).

Find `PC`, `MAR`, `MDR` and `IR` on the datapath diagram. In the trace, the address goes from the PC to the MAR, and the instruction word goes from memory through the MDR to the IR. [Fall 2025 datapath, p. 10](../assets/materials/f25-ch03.pdf#page=10)

At this point, the PC points to `x3001` and the IR holds `x62C0`. `R1` still holds `x0000`. The processor has the instruction it needs to read the letter.

## Decode and execute the load { #find-the-instructions-operands }

To **decode** an instruction, the control unit reads its fields. Start with `x62C0` as `0110 0010 1100 0000`. Regroup the same bits into the four fields of a base-register load (`LDR`). [Fall 2024 decoding, p. 17](../assets/materials/f24-von-neumann.pdf#page=17) · [Fall 2024 LDR diagram, pp. 21–22](../assets/materials/f24-lc3-instructions.pdf#page=21)

| Field | Bits | What they tell the processor |
| --- | --- | --- |
| Operation code (opcode) | `0110` | Load using an address from a register plus an offset. |
| Destination register | `001` | Write the word into `R1`. |
| Base register | `011` | Start at the address in `R3`. |
| Offset | `000000` | Add zero to the address in `R3`. |

```asm
LDR R1, R3, #0
```

In the assembly line, `#0` is the number zero. The processor adds it to the address in `R3`, giving `x4000`. It puts that address in the MAR and reads `x0041` into the MDR, then writes the word into `R1`. The IR still holds `x62C0`. The PC is ready for the next fetch at `x3001`. [Fall 2024 memory reads and writes, p. 7](../assets/materials/f24-von-neumann.pdf#page=7)

The slides describe six parts of the **instruction cycle**. Fetch and decode come first. Then the processor finds an address and reads the inputs when the instruction needs them. It carries out the operation and writes the result to its destination. For an `ADD` with two register inputs, it reads the values directly from those registers. [Fall 2025 instruction cycle, p. 16](../assets/materials/f25-ch03.pdf#page=16) · [Fall 2024 address through write-back, pp. 18–21](../assets/materials/f24-von-neumann.pdf#page=18)

Change `#0` to `#1` in the load. With the original setup, which address would it read, and what word would go into `R1`?

??? note "Check the offset and the word"

    The address is `x4001` because `R3` holds `x4000` and the offset is one word. `R1` would get `x0000` from that address.

## Trace a copy, a store and a branch { #decode-and-trace-three-instructions }

The next instruction uses `ADD` to copy the letter. This adapts the 2024 homework's one-instruction copy. Adding `#0` takes the value from `R1` and writes the same value into `R2`. Then `STR` copies it from `R2` to memory at `R3 + 1`, which is `x4001`. Its opcode is `0111`, as shown in the diagram. [Fall 2024 homework 3, question 3(a)](../assets/materials/f24-hw3.pdf#page=2) · [Fall 2024 STR diagram, pp. 23–24](../assets/materials/f24-lc3-instructions.pdf#page=23) · [Slide correction](errata.md#lc-3-instruction-encodings)

Loads and `ADD` also set a **condition code** based on their result. Record `N` for a negative value, `Z` for zero, or `P` for a positive value. `STR` leaves the code as it was. `BRz` uses the current code to decide where to go. Use the PC **after fetch** as the starting address for the branch offset. [Fall 2025 instruction groups, p. 17](../assets/materials/f25-ch03.pdf#page=17) · [Fall 2024 branch diagram, p. 28](../assets/materials/f24-lc3-instructions.pdf#page=28)

| PC before fetch | Instruction word | Assembly |
| --- | --- | --- |
| `x3000` | `x62C0` | `LDR R1, R3, #0` |
| `x3001` | `x1460` | `ADD R2, R1, #0` |
| `x3002` | `x74C1` | `STR R2, R3, #1` |
| `x3003` | `x0401` | `BRz #1` |

Start with the completed load row. After each instruction, record the next PC, the code and any change to a working register or memory word. Carry values forward until another instruction writes them. Stop as soon as the branch finishes. [Fall 2025 branch examples, pp. 36–38](../assets/materials/f25-ch03.pdf#page=36)

| Step | PC after | Change to data | Code |
| --- | --- | --- | --- |
| Load | `x3001` | `R1 = x0041` | `P` |
| Copy | ? | ? | ? |
| Store | ? | ? | ? |
| Branch | ? | ? | ? |

??? note "Check the trace for A"

    After the copy, the PC is `x3002`, `R2 = x0041`, and the code is `P`. After the store, the PC is `x3003` and `M[x4001] = x0041`. `R1` and `R3` still hold their values. `STR` leaves `P` set.

    Fetching the branch advances the PC to `x3004`. The branch sees `P`, so the next instruction will be fetched from `x3004`. `R1`, `R2`, `R3`, the memory words and `P` keep their values.

### Change the input and take the branch { #check-your-understanding }

Reset the setup with `M[x4000] = x0000` and `M[x4001] = x0042`. Use the same four instructions. What does the store change this time? When the branch runs, which address does it select?

??? note "Check the trace for zero"

    The load gives `R1 = x0000` and the copy gives `R2 = x0000`. Both set `Z`. The store replaces the old word `x0042` at `x4001` with `x0000`. The condition code stays `Z`.

    After the branch fetch, the PC is `x3004`. Because `Z` is set, the branch adds the offset to that PC, giving `x3004 + 1 = x3005`.

### Try the instruction trace

Step the same four instructions. First use `A`. Then choose a zero word and predict the next PC after the branch before you take the last step.

<div data-course-lab="instruction">
  <p>Paper check: the next PC is x3004 for A and x3005 for zero. See the traces above for every register change.</p>
</div>

## Use the same rules on the original exercises

Question 2 of the 2024 homework gives a small memory table. Use the instructions in the question to decide what each word means. For part (b), read the word at `0100` as text. For part (d), read the word at `0101` as an address, then follow it to the word stored there. After tracing `ADD` in this lesson, try decoding the word at `0000` in part (c). [Fall 2024 homework 3, question 2](../assets/materials/f24-hw3.pdf#page=1)

??? note "Check the words in the homework table"

    At address `0100`, `x0065` holds the ASCII code for lowercase `e`. At address `0101`, `x0006` points to location `0110`, which holds `xFED3`.

    The word `x1E43` at `0000` splits into `0001 111 001 0 00 011`. `0001` selects `ADD`. `111` selects destination `R7`, and `001` selects source `R1`. The next `0` means the last three bits name a register. `011` selects `R3`, giving `ADD R7, R1, R3`.

??? note "Compare more ways to find an operand"

    An **operand** is an input or destination named by an instruction. For memory operations, call the actual address used the **effective address**. The table uses `PC′` for the PC after fetch. The instruction `ADD R1, R1, #-1` takes its second operand from the instruction itself. A number included this way is called an immediate value.

    | Instruction | What it puts in `R1` |
    | --- | --- |
    | `LD R1, label` | The word at the nearby address named by `label`, which is `PC′ + offset`. |
    | `LDR R1, R3, #0` | The word at the address in `R3`. |
    | `LDI R1, label` | The word at the address stored at `label`. Read the pointer first, then read the word it points to. |
    | `LEA R1, label` | The address named by `label` itself. |

    `ADD` can carry a signed five-bit immediate from −16 through 15. PC-relative loads and branches use a signed nine-bit offset from −256 through 255. `LDR` and `STR` use a signed six-bit offset from −32 through 31. [Fall 2025 ADD fields, pp. 25–29](../assets/materials/f25-ch03.pdf#page=25) · [Fall 2024 LD through LEA, pp. 12–25](../assets/materials/f24-lc3-instructions.pdf#page=12) · [LC-3 instruction reference, p. 4](https://www.cs.colostate.edu/~cs270/.Fall18/resources/PattPatelAppA.pdf#page=4)

    Suppose `label` names address `x3010`, which holds `x4010`. Try `LEA` and `LD` with that label. `LEA` puts `x3010` in `R1`. `LD` reads that location and puts `x4010` in `R1`.

### Try the instruction words from the 2025 slides

For each encoding below, name the operation and the register or address it uses. For the load and branch, use `x3017` as the PC after fetch. [Fall 2025 instruction examples, pp. 28–38](../assets/materials/f25-ch03.pdf#page=28)

1. `x14C4`
2. `0101 110 000 1 11100`
3. `x2203`
4. `x0BFE`

??? note "Check the four slide examples"

    - **Register addition.** In `x14C4`, the fields are `0001 010 011 0 00 100`. Bit 5 is `0`, so the last three bits select `R4`. This gives `ADD R2, R3, R4`. [Fall 2025 ADD, pp. 28–29](../assets/materials/f25-ch03.pdf#page=28)
    - **An immediate mask.** In `0101 110 000 1 11100`, the last five bits encode `−4`. The whole word is `x5C3C`, or `AND R6, R0, #-4`. It uses the mask `xFFFC` to clear the low two bits, so `R0 = x00B7` gives `R6 = x00B4`. [Fall 2025 AND, p. 33](../assets/materials/f25-ch03.pdf#page=33) · [Encoding correction](errata.md#lc-3-instruction-encodings)
    - **A nearby load.** For `x2203`, use the PC after fetch, `x3017`. Add 3 to get `x301A`, then copy the word there into `R1`. [Fall 2025 LD, p. 35](../assets/materials/f25-ch03.pdf#page=35)
    - **A backward branch.** `x0BFE` tests `N` or `P`. With either set and the PC after fetch at `x3017`, apply the signed offset `−2` to reach `x3015`. [Fall 2025 BR, p. 38](../assets/materials/f25-ch03.pdf#page=38)

??? note "Follow a saved address in another 2024 exercise"

    In homework 4, question 2, the label `THIS5` is at `xA404`, and the word there is `xA400`. The instruction `LDI R2, THIS5` is at `xA402`. Write down the PC after fetch. Then list the two addresses read for data and the word that goes into `R2`. [Fall 2024 homework 4, question 2](../assets/materials/f24-hw4.pdf#page=1)

    After fetch, the PC is `xA403`. The encoded offset is 1, so the first data read is at `xA404`. It gives `xA400`, the address for the second read. The instruction at `xA400` is `LEA R0, THIS1`, with `THIS1` also at `xA400`. Its word is `xE1FF`. The second read copies those bits into `R2`. To work out that word, the `LEA` uses an offset of `−1` from its own PC after fetch, `xA401`.

## Reading order

- **Follow a word through the machine.** Read pages 6–11 for the parts and 14–21 for the instruction cycle. [Fall 2024 von Neumann model](../assets/materials/f24-von-neumann.pdf#page=6) · [Download PDF](../assets/materials/f24-von-neumann.pdf){: download="" }
- **Follow a load and a store.** Use pages 21–24 for `LDR` and `STR`, then page 28 for branches. [Fall 2024 LC-3 instructions](../assets/materials/f24-lc3-instructions.pdf#page=21) · [Download PDF](../assets/materials/f24-lc3-instructions.pdf){: download="" }
- **Revisit the main lecture.** Pages 7–20 introduce the machine and pages 23–40 show the encodings. Page 39 shows `TRAP x25`, which looks up the halt routine's address at `x0025`. Pages 44–47 compare instruction-set designs and connect back to Chapter 2's question of how long a program takes. [Fall 2025 Chapter 3 slides](../assets/materials/f25-ch03.pdf) · [Download PDF](../assets/materials/f25-ch03.pdf){: download="" } · [Halt reading note](errata.md#lc-3-instruction-encodings)
- **Textbook.** Read Chapters 4–5 and Appendix A of [Patt and Patel](sources.md#patt-and-patel). The appendix gives the fields and effects of each instruction. [Appendix A, LC-3 instruction reference](https://www.cs.colostate.edu/~cs270/.Fall18/resources/PattPatelAppA.pdf)

## Practice and projects

- **Finish the 2024 homework.** Try encoding the register copy from question 3(a) and the condition-code exercise from question 3(d). [Fall 2024 homework 3](../assets/materials/f24-hw3.pdf#page=2) · [Download PDF](../assets/materials/f24-hw3.pdf){: download="" }
- **Start the Survival Kit.** Keep one card for `LDR` with its opcode, its operands and an example. Save your PC trace to use as the first entry in a state tracker. [Fall 2025 Assignment 0](../assets/materials/f25-a0.pdf#page=1) · [Download PDF](../assets/materials/f25-a0.pdf){: download="" }

??? note "Original homework solutions"

    [Fall 2024 homework 3 solution](../assets/materials/f24-hw3-solution.pdf) · [Download PDF](../assets/materials/f24-hw3-solution.pdf){: download="" }

In Chapter 4, you'll use a trace like this to build a loop for multiplication and check it one instruction at a time.

**Continue with [Chapter 4 · Programming in LC-3](chapter-04.md).**
