# Chapter 4 · Programming in LC-3

In Chapter 3, you tracked the next instruction, the registers and memory as a program copied the letter `A`. Here you'll use the same method to multiply `5 × 4`. Predict what happens on paper, then step through the program and find out what goes wrong if the loop runs once too often. [Chapter 3 instruction trace](chapter-03.md#decode-and-trace-three-instructions)

## Plan the computation before writing instructions

Read `5 × 4` as “add 5 four times.” Start the sum at zero. Each pass adds 5 and reduces the number of additions still to do by one. The 2025 flowchart gives each value its own register. [Fall 2025 register choices, p. 25](../assets/materials/f25-ch04.pdf#page=25) · [Multiplication flowchart, p. 28](../assets/materials/f25-ch04.pdf#page=28)

| Register | What it holds | Starting value |
| --- | --- | --- |
| `R1` | The number to add each time | 5 |
| `R2` | How many additions are left | 4 |
| `R3` | The sum so far | 0 |

Walk through one pass. First, add `R1` to `R3`, giving 5. Then subtract one from `R2`, leaving 3. Since 3 is positive, go back and add again. You can now tell when to stop by checking `R2` at the end of each pass.

## Trace the loop on paper { #check-your-understanding }

LC-3's `ADD` can add a negative number. The loop therefore uses `ADD R2, R2, #-1` to count down. That instruction sets the condition code for the new value in `R2`. The next instruction, `BRp`, goes back to `LOOP` when the code is `P` for positive. When the decrement sets `Z` for zero, the branch falls through to `DONE`. [Fall 2025 loop and register trace, pp. 29–32](../assets/materials/f25-ch04.pdf#page=29) · [Fall 2024 loop patterns, pp. 13–16](../assets/materials/f24-lc3-programming.pdf#page=13)

Fill in the table after the decrement on each pass. Use decimal for the two register values. The last column tells you where the next instruction will come from after the branch.

| Pass | `R2` left | `R3` sum | Code | Next after `BRp` |
| --- | --- | --- | --- | --- |
| 1 | 3 | 5 | `P` | `LOOP` |
| 2 | ? | ? | ? | ? |
| 3 | ? | ? | ? | ? |
| 4 | ? | ? | ? | ? |

??? note "Check your paper trace"

    | Pass | `R2` left | `R3` sum | Code | Next after `BRp` |
    | --- | --- | --- | --- | --- |
    | 2 | 2 | 10 | `P` | `LOOP` |
    | 3 | 1 | 15 | `P` | `LOOP` |
    | 4 | 0 | 20 | `Z` | `DONE` |

    The sum after four passes is 20, or `x0014` in hexadecimal. The decrement is right before the branch so the branch tests the remaining count.

The slide checks the count after the first addition. This lab also checks it before the first addition, so an initial count of zero skips the loop. At `DONE`, it writes the sum to a memory word named `RESULT`. [Original encoded program, p. 41](../assets/materials/f25-ch04.pdf#page=41) · [Fall 2025 store instruction, p. 49](../assets/materials/f25-ch04.pdf#page=49)

Before you run it, predict what will happen if you change the initial count from 4 to 0. Which branch skips the first addition? What goes into `RESULT`?

??? note "Check the zero-count case"

    Loading zero into `R2` sets `Z`. The first branch, `BRnz DONE`, takes that path. `R3` is still zero from initialization, so `ST` writes `x0000` to `RESULT`.

## Assemble and run the example

Save the code as `multiply.asm`. `LOOP` and `DONE` are **labels**, names for addresses the branch can use. `.ORIG` places the program at `x3000`. `.FILL` supplies one word for each input, and `.BLKW #1` reserves one word for the result. This loop uses a nonnegative repetition count. For a signed 16-bit result, keep the product within −32,768 through 32,767.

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

Use LC3Tools v2.1.0 for the steps below. In the editor, select **Assemble** to produce `multiply.obj`. Then open that object file in the simulator tab. The program counter (`PC`) should show `x3000`, the address of the next instruction to execute. [LC3Tools v2.1.0 download](https://github.com/chiragsakhuja/lc3tools/releases/tag/v2.1.0) · [LC3Tools graphical guide, pp. 12–17](https://github.com/chiragsakhuja/lc3tools/blob/v2.1.0/docs/GuideToUsingLC3Tools.pdf)

1. **Set a breakpoint at `x3008`.** In the memory panel, jump to that address and click the stop sign beside it. A breakpoint pauses execution before the instruction at that address. Here it lets you inspect the result before `HALT` runs.
2. **Step through setup.** Use **Step In** until the PC is `x3004`. `R1` should hold 5, `R2` should hold 4 and `R3` should hold 0.
3. **Step through one pass.** At `x3004`, execute the addition and check `R3`. At `x3005`, execute the decrement and check `R2` and the condition code. When the PC reaches the branch at `x3006`, compare those values with the first row of your paper trace. Step the branch and check that the PC returns to `x3004`.
4. **Repeat and check the store.** Use the same three steps for passes two through four. On pass four, the branch should leave the PC at `x3007`. Step `ST` once. The PC should now be `x3008`, and the memory word at `x300B` (`RESULT`) should be `x0014`, or 20. You can also use **Run** to reach the `HALT` breakpoint after checking a pass by hand.

For the zero-count test, change `.FILL #4` on the `MULTIPLIER` line to `.FILL #0`. Save, assemble and reload the new object file. Step until the PC is `x3003`, then step `BRnz` once. Check that it goes straight to `x3007`. Step the store and check that `RESULT` is `x0000`. Restore 4 before the debugging exercise.

??? note "Use the command-line simulator"

    If the LC3Tools command-line programs are installed, run these in the folder with `multiply.asm`. [LC3Tools command-line guide](https://github.com/chiragsakhuja/lc3tools/blob/v2.1.0/docs/CLI.md)

    ```sh
    assembler multiply.asm
    simulator multiply.obj
    ```

    Enter `break set 0x3008`, then `step in` for each instruction and `regs` to inspect the registers. If the `CC` line is hard to read, use the last three bits of `PSR` in this lab. `PSR = 0x8001` means `P`, `0x8002` means `Z`, and `0x8004` means `N`. Use `run` to reach the breakpoint and `mem 0x300b` to see the saved result. The command-line display uses `0x` for hexadecimal.

## Debug one pass too many

The 2024 debugging example adds 10 three times. Its branch is `BRzp`, which repeats for zero as well as positive values. The total reaches 30 with zero additions left, then the program adds 10 again and reports 40. The lecture finds the problem by pausing at the branch and checking what the next instruction should be. [Fall 2024 multiplication debugging, pp. 18–20](../assets/materials/f24-lc3-programming.pdf#page=18)

| At the branch on page 20 | Sum in `R2` | Additions left in `R5` |
| --- | --- | --- |
| After the third pass | 30 | 0 |
| After the extra pass | 40 | −1 |

Try the same mistake in your own program. Save a copy as `multiply-extra.asm` with multiplier 4. Change only `BRp LOOP` to `BRzp LOOP`. Assemble and open the copy's object file in the simulator.

1. **Pause at the decision.** Set a breakpoint at `x3006`, on the branch, and another at `x3008`, on `HALT`. Run to `x3006`.
2. **Compare before you step.** Read `R2`, `R3` and the condition code at each stop. Compare them with the corresponding row in your paper trace. Use **Step In** to execute the branch, then **Run** to reach the next stop.
3. **Find the first wrong next PC.** When `R2` is zero and `R3` is 20, predict the PC after the branch. Step once and compare it with your prediction. Then run to the `HALT` breakpoint and inspect `RESULT`.

??? note "Check the extra pass and fix the branch"

    At the fourth branch, the register values still agree with the paper trace. The difference is what happens next. The correct branch goes to `x3007`. `BRzp` takes the branch on `Z` and goes back to `x3004`.

    The extra pass makes `R3 = 25` and `R2 = −1` (`xFFFF`). The decrement sets `N`, so `BRzp` falls through and the store writes `x0019` (25) to `RESULT`. Restore `BRp LOOP`, assemble and reload. On the fourth pass the branch should fall through, and `RESULT` should be `x0014` again.

## Start your Survival Kit

Use the lecture's coding form to compare one instruction in the slide and on this page. Both first loads write `R1`. On page 41 of the slides, the value 5 is at `x3007`. In the lab, `MULTIPLICAND` is at `x3009`, so the two loads use different offsets from `x3001`, the PC after fetch. Fill in the missing fields for the instruction that clears `R3`. [Fall 2025 coding form, pp. 16–18](../assets/materials/f25-ch04.pdf#page=16) · [Original encoded program, p. 41](../assets/materials/f25-ch04.pdf#page=41)

| Address and version | Hex word | Binary fields | Assembly |
| --- | --- | --- | --- |
| `x3000`, slide | `x2206` | `0010 001 000000110` | `LD R1, #6` |
| `x3000`, lab | `x2208` | `0010 001 000001000` | `LD R1, MULTIPLICAND` |
| `x3001`, lab | ? | ? | `AND R3, R3, #0` |

Try the backward branch too. When `BRp LOOP` has been fetched, the PC is `x3007`. `LOOP` is at `x3004`. How many words must the branch move from that PC? [Chapter 3 PC-relative branch examples](chapter-03.md#decode-and-trace-three-instructions)

??? note "Check the encoding and the backward branch"

    `AND R3, R3, #0` has fields `0101 011 011 1 00000`, which give `x56E0`. Both register fields select `R3` and the next `1` selects the immediate zero. You can check the word at `x3001` in the simulator.

    The loop branch moves `x3004 − x3007 = −3` words. With the opcode `0000`, the condition bits `001` and the nine-bit offset `111111101`, the word is `x03FD`.

Keep a copy of the loop table as your first state tracker. When you need to track individual instructions, start with a row like this for each step. [Fall 2025 Assignment 0, p. 1](../assets/materials/f25-a0.pdf#page=1)

| PC before | Instruction | Change to data | Code | PC after |
| --- | --- | --- | --- | --- |
| `x3000` | `LD R1, MULTIPLICAND` | `R1 = x0005` | `P` | `x3001` |

## Practice and projects

- **Trace a count checked at the top.** In the 2024 homework, `M0 = x0004` and `M1 = x0803`. Find the register that counts down, then predict the word stored at `RESULT`. Trace the first pass and the zero test before using the answer below. [Fall 2024 homework 4, question 3](../assets/materials/f24-hw4.pdf#page=1)
- **Read different numbers on each pass.** In the older array-sum example, trace two passes with the first two words `1` and `2`. `R1` now holds the current address, and `R4` gets the value to add on each pass. What do `R1`, `R2` and `R3` hold just before the third read? [Fall 2024 array sum, pp. 8–10](../assets/materials/f24-lc3-programming.pdf#page=8)

??? note "Check the two 2024 exercises"

    In homework 4, `R1` counts down. `x0803` is 2,051 in decimal, so the product is `4 × 2051 = 8204`. The word stored at `RESULT` is `x200C`. Once the decrement sets `Z`, the unconditional branch returns to the top and `BRz DONE` takes the exit. [Original homework solution, p. 2](../assets/materials/f24-hw4-solution.pdf#page=2)

    In the array sum, `R1` starts at `x3100`. After adding 1 and 2, `R1` points to `x3102`, `R2` has 10 left and `R3` holds 3. On page 9, the instruction at `x3006` subtracts one from `R2`, the counter.

## Reading order

- **Main lecture.** Read pages 21–28 for planning, 29–41 for the loop and coding form, and 49 for saving the result. [Fall 2025 Chapter 4 slides](../assets/materials/f25-ch04.pdf) · [Download PDF](../assets/materials/f25-ch04.pdf){: download="" }
- **Earlier lecture.** Use pages 13–16 to map a problem to instructions. Then follow the single-step and breakpoint traces side by side on page 20. [Fall 2024 LC-3 programming and debugging](../assets/materials/f24-lc3-programming.pdf#page=13) · [Download PDF](../assets/materials/f24-lc3-programming.pdf){: download="" }
- **Textbook.** Chapter 6 of [Patt and Patel](sources.md#patt-and-patel) has more examples of planning and tracing LC-3 programs.

??? note "More examples from the 2025 slides"

    - **Apply Amdahl's law.** Treat the figures on page 6 as shares of one program's original time. Suppose 10% stays unchanged, 40% runs at 1.10× on the CPU, and 50% runs at 1.20× to 1.30× on the graphics processor. If `s` is the graphics speedup, the new time is `0.10 + 0.40 / 1.10 + 0.50 / s` of the original time. Taking the reciprocal gives about 1.14× to 1.18×. [Fall 2025 practice problem, p. 6](../assets/materials/f25-ch04.pdf#page=6) · [Amdahl's law in Chapter 2](chapter-02.md#estimate-the-whole-job-speedup)
    - **Subtract a register value.** Flip the bits of the value to subtract with `NOT`, then add 1 and use `ADD` to combine it with the first value. Use a spare register if you still need the original input. [Fall 2025 subtraction exercise, pp. 44–46](../assets/materials/f25-ch04.pdf#page=44)
    - **Jump to an address in a register.** If `R2` holds `x6600`, `JMP R2` makes `x6600` the next PC. A branch gets its target by adding a signed offset to the PC after fetch. [Fall 2025 jump example, p. 50](../assets/materials/f25-ch04.pdf#page=50) · [Offset reading note](errata.md#lc-3-instruction-encodings)

## Carry one example forward

The character-counting flowchart on page 58 has two decisions. One checks whether the input is finished. The other decides whether the current letter should increase the count. Find both on the slide. In Chapter 5, you'll turn those decisions into branches and reuse the same method to trace the loop. [Fall 2025 character-counting flowchart, p. 58](../assets/materials/f25-ch04.pdf#page=58)

**Continue with [Chapter 5 · Control flow, hazards and assembly notation](chapter-05.md).**
