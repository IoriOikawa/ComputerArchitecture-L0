# Chapter 4 · Programming in LC-3

Turn a small problem into a complete LC-3 program. Start with Fall 2025's repeated-addition example and use the 2024 debugging method to find the first step that disagrees with your prediction.

**Before you begin** Read [Chapter 3](chapter-03.md) through the instruction trace.

??? note "Apply Amdahl's law to the lecture's profile"

    Treat the slide's percentages as shares of a particular program's original time. Suppose 10% stays unchanged, 40% runs at 1.10× on the CPU, and 50% runs at 1.20× to 1.30× on the graphics processor. The new fraction of time is `0.10 + 0.40 / 1.10 + 0.50 / s`, where `s` is the graphics speedup. Taking the reciprocal gives about 1.14× to 1.18× for that profile. [Fall 2025 practice problem, p. 6](../assets/materials/f25-ch04.pdf#page=6) · [Amdahl's law in Chapter 2](chapter-02.md#estimate-the-whole-job-speedup)

## Plan the computation before writing instructions

Follow the classroom example of `5 × 4`. In the slide's coding form, `M[x3007]` holds 5 and `M[x3008]` holds 4. The program puts the number to add in `R1`, the remaining repetitions in `R2`, and the running sum in `R3`. [Fall 2025 flowchart, pp. 23–32](../assets/materials/f25-ch04.pdf#page=23) · [Completed coding form, p. 41](../assets/materials/f25-ch04.pdf#page=41)

Use the lecture's five steps to get from the problem to an executable program. [Fall 2025 workflow, pp. 21–22](../assets/materials/f25-ch04.pdf#page=21)

1. **Break down the problem.** To multiply, start at zero and add 5 four times.
2. **Map each step to the ISA.** Load the inputs into registers, add to the running sum, and decrement the remaining count.
3. **Write and trace the mnemonics.** Use `ADD` and a branch for the loop. Predict the register values before running it.
4. **Encode the instructions.** Use the coding form to check a branch or a load in binary and hexadecimal.
5. **Run and compare.** Step through the program and find the first difference between the expected and observed state.

| Point in the program | `R2` remaining | `R3` sum | Condition code |
| --- | --- | --- | --- |
| After loading the count | 4 | 0 | P |
| After the first decrement | 3 | 5 | P |
| After the second decrement | 2 | 10 | P |
| After the third decrement | 1 | 15 | P |
| After the fourth decrement | 0 | 20 | Z |

Each time you reach the repeat decision, the sum is 5 times the number of completed iterations. A branch just after `ADD R2, R2, #-1` reads the condition codes for the remaining count. The next classroom exercise asks how to subtract a value held in a register. Flip its bits with `NOT`, add 1 to negate it, and use `ADD` to combine it with the first value. [Fall 2025 subtraction exercise, pp. 44–46](../assets/materials/f25-ch04.pdf#page=44)

The lecture also asks how to move values and change where the program runs. In this lab, `ST` writes the result to a nearby address. In the lecture's `JMP R2` example, `R2` holds `x6600`, so the next fetch is at `x6600` even when the jump instruction was at `x3000`. A PC-relative branch has a shorter reach. [Fall 2025 slides, pp. 48–50](../assets/materials/f25-ch04.pdf#page=48)

## Assemble and run the example

Save the following as `multiply.asm`. A name such as `LOOP` is a **label** for an address. Directives such as `.ORIG` and `.FILL` tell the assembler where to place code and what data to place with it. Chapter 5 shows how to read those directives and Chapter 6 shows how the assembler resolves the labels.

The slide tests for zero after the first pass through the loop. The web program also checks before the first pass and saves the product to `RESULT`. Those two changes shift the data addresses. This version accepts a count from 0 through 32,767. The hardware keeps the low 16 bits of each sum. A signed result fits when the product is between −32,768 and 32,767.

```asm
        .ORIG x3000
        LD   R1, MULTIPLICAND
        AND  R3, R3, #0
        LD   R2, MULTIPLIER
        BRnz DONE
LOOP    ADD  R3, R3, R1
        ADD  R2, R2, #-1
        BRp  LOOP
DONE    ST   R3, RESULT
        HALT
MULTIPLICAND .FILL #5
MULTIPLIER   .FILL #4
RESULT       .BLKW #1
        .END
```

The examples use LC3Tools v2.1.0. Get LC3Tools for your platform from its [release page](https://github.com/chiragsakhuja/lc3tools/releases). In the [graphical interface](https://github.com/chiragsakhuja/lc3tools/blob/v2.1.0/docs/GuideToUsingLC3Tools.pdf), assemble the file and load the resulting object file. Check that the PC starts at `x3000`. Set a breakpoint at the `HALT` instruction, `x3008`, so you can inspect your program's state before the halt service runs. Use **Step In** to compare the register values and **Run** to reach the breakpoint.

If you have the [LC3Tools command-line tools](https://github.com/chiragsakhuja/lc3tools/blob/v2.1.0/docs/CLI.md) on your shell's command path, use:

```sh
assembler multiply.asm
simulator multiply.obj
```

At the simulator prompt, enter `step in` to execute an instruction and `regs` to display the registers. Enter `break set 0x3008`, then `run` and `mem 0x300b` to inspect `RESULT`. The simulator prompt uses the `0x` prefix for hexadecimal addresses. Before `HALT`, expect `R2 = x0000`, `R3 = x0014`, and `M[x300B] = x0014`. If you change the source, assemble and load the new object file before repeating the check.

## Start your Survival Kit

Use this small scratchpad for the first instruction. The slide loads from `x3007`, so the offset from `x3001` is 6. The web version loads from `x3009`, so its offset is 8. The opcode and destination register are the same. Fill in the last row for the web program's `AND`. [Fall 2025 coding form, pp. 16–18](../assets/materials/f25-ch04.pdf#page=16) · [Original encoded program, p. 41](../assets/materials/f25-ch04.pdf#page=41)

| Address and version | Hex word | Binary fields | Assembly |
| --- | --- | --- | --- |
| `x3000`, slide | `x2206` | `0010 001 000000110` | `LD R1, #6` |
| `x3000`, web | `x2208` | `0010 001 000001000` | `LD R1, MULTIPLICAND` |
| `x3001`, web |  |  | `AND R3, R3, #0` |

For each instruction you step, record the PC before and after, the registers or memory words that changed, and the condition code. Copy an extra row for every step you want to track.

| PC before | Instruction | Changed value | Condition code | PC after |
| --- | --- | --- | --- | --- |
| `x3000` | `LD R1, MULTIPLICAND` | `R1 = x0005` | P | `x3001` |
| | | | | |

Add instruction reference cards as you use them. In the 2024 array-sum example, apply the same approach to the register that holds the current address.

## Check your understanding

1. Change `MULTIPLIER` to 0. What should be stored in `RESULT`? Which instruction decides to skip the body?
2. In the web program, why is `BRp LOOP` placed just after the decrement?
3. Fill in the coding form for `AND R3, R3, #0` at `x3001`. What word does the assembler place there?

??? note "Answers"

    1. `RESULT` should contain `x0000`. `LD R2, MULTIPLIER` sets `Z`, so `BRnz DONE` goes straight to the store.
    2. The decrement sets the condition code for `R2`. If an instruction that updates the codes runs in between, the branch may test that instruction's result.
    3. The fields are `0101 011 011 1 00000`, which give `x56E0`. The destination and source both select `R3`, and bit 5 selects the immediate zero.

## Reading order

- [Programming in LC-3](../assets/materials/f25-ch04.pdf) (61 pages · PDF · 2.3 MiB). [Download PDF](../assets/materials/f25-ch04.pdf){: download="" }. Read pages 16–42 for the coding worksheet, multiplication and state tracing; 43–51 extend the instruction vocabulary; 52–61 introduce character counting.
- [LC-3 programming and debugging](../assets/materials/f24-lc3-programming.pdf) (21 pages · PDF · 530 KiB). [Download PDF](../assets/materials/f24-lc3-programming.pdf){: download="" }. Pages 8–10 give an array-summing example; 13–20 discuss problem decomposition and debugging.
- [Patt and Patel](sources.md#patt-and-patel), Chapter 6, offers further examples of decomposing problems and tracing loops.

## Carry one example forward

The lecture ends with three flowcharts for character counting. The program gets a target character and initializes the count. It then loops over stored text, comparing each word, before it formats and prints the count. Locate the two decisions in the middle chart. One says when to stop, and the other says when to increment the count. Chapter 5 maps both decisions to branches. [Fall 2025 flowcharts, pp. 57–59](../assets/materials/f25-ch04.pdf#page=57) · [Chapter 5 worked program](chapter-05.md#trace-a-character-count)

## Practice and projects

- [Assignment 0: LC-3 Survival Kit](../assets/materials/f25-a0.pdf) (2 pages · PDF · 5 KiB). [Download PDF](../assets/materials/f25-a0.pdf){: download="" }. Use the scratchpad and register trace above to begin the working sheet and state tracker.
- [HW4, question 3](../assets/materials/f24-hw4.pdf), gives a second repeated-addition program. Predict its stored word and explain the loop before comparing it with the original solution in Chapter 5.

Original files retain historical dates and course instructions. Use them as archived learning materials; see [source notes](sources.md) and [known corrections](errata.md).

**Continue:** [Chapter 5: control flow, hazards and assembly notation](chapter-05.md)
