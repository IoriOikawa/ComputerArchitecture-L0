# Chapter 4 · Programming in LC-3

Turn a small problem into a complete LC-3 program. Start with Fall 2025's repeated-addition example and use the 2024 debugging method to find the first step that disagrees with your prediction.

**Before you begin** Read [Chapter 3](chapter-03.md) through the instruction trace.

## Plan the computation before writing instructions

Find `4 × 3` by starting with a sum of zero and adding 4 three times. Store the number to add in `R1`, the remaining repetitions in `R2`, and the running sum in `R3`. This implementation expects a count from 0 through 32,767. The hardware keeps the low 16 bits of every sum. For a signed product, choose inputs whose product fits −32,768 through 32,767.

Use the five-step workflow from the lecture.

1. **State the problem.** Produce a product by repeated addition, including the zero-repetition case.
2. **Write the steps.** Initialize the sum and remaining count. While the count is positive, add once and decrement the count.
3. **Choose instructions.** Use `LD` for the inputs, `ADD` for the loop body and `BRp` for the repeat decision.
4. **Predict the state.** Write one row per iteration. Here each row after the first records the state just after the decrement.
5. **Run and compare.** Step through the program and find the first difference between the expected and observed state.

| Point in the program | `R2` remaining | `R3` sum | Condition code |
| --- | --- | --- | --- |
| After loading the count | 3 | 0 | P |
| After the first decrement | 2 | 4 | P |
| After the second decrement | 1 | 8 | P |
| After the third decrement | 0 | 12 | Z |

Each time you reach the repeat decision, the sum is 4 times the number of completed iterations. This relationship lets you check both registers together. A branch just after `ADD R2, R2, #-1` reads the condition codes for the remaining count. To subtract one register value from another, negate the value to subtract with `NOT` and an increment, then add the two values.

## Assemble and run the example

Save the following as `multiply.asm`. A name such as `LOOP` is a **label** for an address. Directives such as `.ORIG` and `.FILL` tell the assembler where to place code and what data to place with it. Chapter 5 shows how to read those directives and Chapter 6 shows how the assembler resolves the labels.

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
MULTIPLICAND .FILL #4
MULTIPLIER   .FILL #3
RESULT       .BLKW #1
        .END
```

The examples use LC3Tools v2.1.0. Get LC3Tools for your platform from its [release page](https://github.com/chiragsakhuja/lc3tools/releases). In the [graphical interface](https://github.com/chiragsakhuja/lc3tools/blob/v2.1.0/docs/GuideToUsingLC3Tools.pdf), assemble the file and load the resulting object file. Check that the PC starts at `x3000`. Set a breakpoint at the `HALT` instruction, `x3008`, so you can inspect your program's state before the halt service runs. Use **Step In** to compare the register values and **Run** to reach the breakpoint.

If you have the [LC3Tools command-line tools](https://github.com/chiragsakhuja/lc3tools/blob/v2.1.0/docs/CLI.md) on your shell's command path, use:

```sh
assembler multiply.asm
simulator multiply.obj
```

At the simulator prompt, enter `step in` to execute an instruction and `regs` to display the registers. Enter `break set 0x3008`, then `run` and `mem 0x300b` to inspect `RESULT`. The simulator prompt uses the `0x` prefix for hexadecimal addresses. Before `HALT`, expect `R2 = x0000`, `R3 = x000C`, and `M[x300B] = x000C`. If you change the source, assemble and load the new object file before repeating the check.

## Start your Survival Kit

Use this small scratchpad for the first instruction. The second row gives you room to encode the following `AND`. An LC-3 word can be read as four hexadecimal digits or sixteen binary digits.

| Address | Hex word | Binary fields | Assembly |
| --- | --- | --- | --- |
| `x3000` | `x2208` | `0010 001 000001000` | `LD R1, MULTIPLICAND` |
| `x3001` |  |  | `AND R3, R3, #0` |

For each instruction you step, record the PC before and after, the registers or memory words that changed, and the condition code. Copy an extra row for every step you want to track.

| PC before | Instruction | Changed value | Condition code | PC after |
| --- | --- | --- | --- | --- |
| `x3000` | `LD R1, MULTIPLICAND` | `R1 = x0004` | P | `x3001` |
| | | | | |

Add instruction reference cards as you use them. In the 2024 array-sum example, apply the same approach to the register that holds the current address.

## Check your understanding

1. Change `MULTIPLIER` to 0. What should be stored in `RESULT`? Which instruction decides to skip the body?
2. In the original program, why is `BRp LOOP` placed just after the decrement?

??? note "Answers"

    1. `RESULT` should contain `x0000`. `LD R2, MULTIPLIER` sets `Z`, so `BRnz DONE` goes straight to the store.
    2. The decrement sets the condition code for `R2`. If an instruction that updates the codes runs in between, the branch may test that instruction's result.

## Reading order

- [Programming in LC-3](../assets/materials/f25-ch04.pdf) (61 pages · PDF · 2.3 MiB). [Download PDF](../assets/materials/f25-ch04.pdf){: download="" }. Read pages 16–42 for the coding worksheet, multiplication and state tracing; 43–51 extend the instruction vocabulary; 52–61 introduce character counting.
- [LC-3 programming and debugging](../assets/materials/f24-lc3-programming.pdf) (21 pages · PDF · 530 KiB). [Download PDF](../assets/materials/f24-lc3-programming.pdf){: download="" }. Pages 8–10 give an array-summing example; 13–20 discuss problem decomposition and debugging.
- [Patt and Patel](sources.md#patt-and-patel), Chapter 6, offers further examples of decomposing problems and tracing loops.

## Carry one example forward

Start the character-counting problem on pages 52–61 of the Fall 2025 reading. Decide which register could hold the current address, which could hold the count, and how the program will detect the end of the input. Compare your choices with [the worked program in Chapter 5](chapter-05.md#trace-a-character-count).

## Practice and projects

- [Assignment 0: LC-3 Survival Kit](../assets/materials/f25-a0.pdf) (2 pages · PDF · 5 KiB). [Download PDF](../assets/materials/f25-a0.pdf){: download="" }. Use the scratchpad and register trace above to begin the working sheet and state tracker.
- [HW4, question 3](../assets/materials/f24-hw4.pdf), gives a second repeated-addition program. Predict its stored word and explain the loop before comparing it with the original solution in Chapter 5.

Original files retain historical dates and course instructions. Use them as archived learning materials; see [source notes](sources.md) and [known corrections](errata.md).

**Continue:** [Chapter 5: control flow, hazards and assembly notation](chapter-05.md)
