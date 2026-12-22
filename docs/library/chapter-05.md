# Chapter 5 · Control flow, hazards and assembly notation

In Chapter 4, you added 5 four times and used a counter to tell you when to stop. Here you'll count the uppercase `A`s in `BANANA`. The loop will read one word at a time and stop when it finds an end marker. You'll trace the two decisions on paper, check them in the LC-3 simulator, then see what happens when a processor tries to overlap these instructions. [Chapter 4 multiplication trace](chapter-04.md#check-your-understanding)

## Choose how a loop ends

The twelve-word sum in the slides knows how much data to read. It starts with 12 words left, advances one address per pass and stops when the count reaches zero. The next example stops at the first negative word. That works when the words you want to add are all nonnegative. A value placed in the data to mark its end is called a **sentinel**. [Fall 2025 counted sum, pp. 3–8](../assets/materials/f25-ch05.pdf#page=3) · [Sum with a sentinel, pp. 9–11](../assets/materials/f25-ch05.pdf#page=9)

In Chapter 0, the loop over the string handled the end of the input. Here you can see how LC-3 makes that decision. The assembler directive `.STRINGZ "BANANA"` places the six character codes in six consecutive words, then puts a zero word after the last `A`. That's the sentinel for this program. [Chapter 0 character counter](chapter-00.md#follow-one-loop-down-to-the-machine) · [Fall 2025 Chapter 5+ string storage, p. 11](../assets/materials/f25-ch05-assembly.pdf#page=11)

## Trace a character count

Read the lecture's flowchart as two questions about each word. The first diamond checks for the classroom program's End of Transmission (EOT) marker. Use the zero word as the end marker for this trace. You'll try both markers later. [Fall 2025 character-counting flowchart, p. 23](../assets/materials/f25-ch05.pdf#page=23)

At the start, `R2` holds the count, which is zero, and `R3` points at the first word. Every visit to the loop starts by loading the word at `R3` into `R0`.

1. **Is the word zero?** `LDR` sets the condition code from the word it loads. If the code is `Z` for zero, `BRz DONE` goes straight to the store.
2. **Does the word match `A`?** The code for `A` is `x0041`, or 65. Setup puts −65 in `R1`. The loop adds that to `R0` and puts the difference in `R4`. A zero difference sets `Z`, so `BRnp ADVANCE` falls through. That's when the next instruction runs in order and adds one to `R2`. A negative (`N`) or positive (`P`) difference takes the branch and skips that increment. Either path moves `R3` to the next word and returns to `LOOP`.

For the first word, `B` is 66. It passes the end check, and `66 − 65 = 1` makes the match branch skip the increment. For the first `A`, the loaded word is 65, so the end check lets it through. This time the difference is zero and the count goes up.

Fill in the difference and the count for the remaining rows. Which zero tells the loop to stop? Where does `R3` point when that happens?

| Address | Word read | Difference (decimal) | Count afterward |
| --- | --- | --- | --- |
| `x3010` | `B` · `x0042` | 1 | 0 |
| `x3011` | `A` · `x0041` | 0 | 1 |
| `x3012` | `N` · `x004E` | ? | ? |
| `x3013` | `A` · `x0041` | ? | ? |
| `x3014` | `N` · `x004E` | ? | ? |
| `x3015` | `A` · `x0041` | ? | ? |
| `x3016` | `x0000` | ? | ? |

??? note "Check your paper trace"

    | Address | Word read | Difference (decimal) | Count afterward |
    | --- | --- | --- | --- |
    | `x3012` | `N` | 13 | 1 |
    | `x3013` | `A` | 0 | 2 |
    | `x3014` | `N` | 13 | 2 |
    | `x3015` | `A` | 0 | 3 |
    | `x3016` | `x0000` | Comparison skipped | 3 |

    At `x3016`, `LDR` sets `Z` from the word itself. The branch to `DONE` skips both the comparison and the pointer advance. `R3` still points at `x3016`, and the program stores 3.

### Try the loop in the browser

Read one word at a time. Predict when the count changes, and watch where the pointer stops. Try the empty string before opening the simulator.

<div data-course-lab="count" data-position="lc3">
  <p>Paper check: the counts after the letters in BANANA are 0, 1, 1, 2, 2 and 3. The loop stops at x3016.</p>
</div>

## Check the trace in the simulator

Save this as `count.asm`. Setup loads the code for `A` into `R1`, flips its bits with `NOT` and adds one to get −65. It also points `R3` at `TEXT` and clears `R2`.

The labels `LOOP`, `ADVANCE` and `DONE` name the addresses where the branches can go. `.ORIG x3000` sets the starting address. `.FILL` supplies one initialized word and `.BLKW #1` reserves one word for the result. `.END` tells the assembler where the source ends, and `HALT` stops the running program. [Fall 2025 Chapter 5+ notation and directives, pp. 6–11](../assets/materials/f25-ch05-assembly.pdf#page=6) · [Notes on the slide examples](errata.md#lc-3-assembly-notation)

```asm
        .ORIG x3000
        LD   R1, TARGET
        NOT  R1, R1
        ADD  R1, R1, #1
        LEA  R3, TEXT
        AND  R2, R2, #0
LOOP    LDR  R0, R3, #0
        BRz  DONE
        ADD  R4, R0, R1
        BRnp ADVANCE
        ADD  R2, R2, #1
ADVANCE ADD  R3, R3, #1
        BRnzp LOOP
DONE    ST   R2, RESULT
        HALT
TARGET  .FILL x0041
RESULT  .BLKW #1
TEXT    .STRINGZ "BANANA"
        .END
```

Assemble and open `count.obj` in LC3Tools as you did in Chapter 4. Use **Step In** to execute the instruction at the current program counter (PC). Set a breakpoint at `x300D` to pause before `HALT`. [Chapter 4 LC3Tools setup](chapter-04.md#assemble-and-run-the-example)

1. **Check setup.** Take five steps. The PC should be at `x3005` (`LOOP`), with `R1 = xFFBF` (−65), `R2 = x0000` and `R3 = x3010`. In the memory panel, look at `x3010` through `x3016` to see the letters and the zero word.
2. **Follow the first `B`.** Step the load and check `R0 = x0042`. Step the end check and then the comparison. When the PC reaches `x3008`, expect `R4 = x0001` and `P`. Step `BRnp` and check that the PC jumps to `x300A`. Step the pointer advance and the branch back to `x3005`. The count is still zero, and `R3` points to the first `A` at `x3011`.
3. **Follow the first `A`.** Step through the same load, end check and comparison. At `x3008`, expect `R4 = x0000` and `Z`. Step `BRnp` and check that the PC goes to `x3009`. Step the increment and see `R2` change to `x0001`. Use the rest of your table to check the next four letters.
4. **Watch the loop stop.** On the final load, `R3 = x3016` and `R0` becomes `x0000`. Predict the next PC after `BRz`, then step it and check for `x300C`. Step the store. At `x300D`, memory at `x300F` (`RESULT`) should hold `x0003`.

??? note "Use the command-line simulator"

    In the folder with `count.asm`, run the assembler and open the object file.

    ```sh
    assembler count.asm
    simulator count.obj
    ```

    Enter `break set 0x300d`. Use `step in` and `regs` to follow the trace, and `mem 0x3010 0x3016` to view the input. You can use `run` to finish at the breakpoint after checking a few letters. Use `mem 0x300f` to read the result. If the condition code is hard to read, check the [condition bits in Chapter 4](chapter-04.md#assemble-and-run-the-example).

### Try two more inputs { #check-your-understanding }

Replace `"BANANA"` first with `""` and then with `"A@A"`. Predict which words increase the count and where the loop stops. The code for `@` is `x0040`, which is one less than the code for `A`. Save, assemble and reload for each input, then use the breakpoint at `x300D` to check `RESULT`.

??? note "Check the two inputs"

    The empty string begins with the sentinel at `x3010`, so the store writes zero. In `"A@A"`, the two `A`s each add one. For `@`, the difference is −1 (`xFFFF`), so `BRnp` skips the increment on `N`. The loop stops at `x3013` and stores `x0002`.

## Try the same decisions on the older examples { #practice-and-projects }

### Follow the end marker in the 2024 program { #worked-example-files }

The 2024 lecture and Chapter 5+ use the same two decisions on data starting at `x4000`. The archived program reads the target from the keyboard and checks for the ASCII EOT code `x0004`. Find `ADD R4, R1, #-4` and the branch right after it in the listing. They check for EOT before the program compares the character with the target. The archived data adds an explicit `x0004` after the zero placed by `.STRINGZ`. [Fall 2024 assembly example, p. 16](../assets/materials/f24-assembly.pdf#page=16) · [Fall 2025 Chapter 5+ listing, pp. 17–23](../assets/materials/f25-ch05-assembly.pdf#page=17) · [Original program](../assets/materials/f24-count-occurrences.txt) · [Original input](../assets/materials/f24-count-input.txt)

Take these five words in order: `x0042`, `x0041`, `x0000`, `x0041`, `x0004`. Count `A` twice on paper. For the first trace, stop at zero as in the web lab. For the second, use the older program's EOT rule. Which words do both traces read, and what count does each produce?

??? note "Check the two end markers"

    Both read `B`, `A` and the zero word. The web loop stops at that zero and saves 1. The EOT loop reads the zero as a nonmatching word, counts the second `A`, and stops at `x0004` with 2. The archived program adds the code for `0` (`x0030`) before printing, so it displays the digit `2`. That shortcut is for single-digit counts.

### Count the ones in a word

In the 2024 homework, one register holds the 16-bit word `0001001101110000`. Trace a scan from left to right. Keep one count for the bits left to check and one for the `1`s seen so far. What are the two counts after four bits? What condition tells you to stop? [Fall 2024 homework 4, question 1](../assets/materials/f24-hw4.pdf#page=1)

??? note "Check the bit scan"

    After four bits, 12 remain and you've seen one `1`. Each zero is a bit to check, so the scan ends after all 16 positions. The final count of `1`s is 6. To try it in assembly, load `x8000` into a spare register and use it with `AND` to keep just the leftmost bit. Doubling the original word with `ADD R0, R0, R0` moves the next bit into that position.

### Trace the Chapter 5+ subtraction loop

Chapter 5+ starts `R4` at 11, subtracts 3 at `LOOP` and uses `BRzp LOOP` to go back on zero or positive. Write down the new value on each pass. How many times does the subtraction run? Now start at 12. What happens when the result is zero? [Fall 2025 Chapter 5+ discussion, pp. 12–13](../assets/materials/f25-ch05-assembly.pdf#page=12)

??? note "Check when BRzp goes back"

    Starting at 11 gives `8 → 5 → 2 → −1`. The subtraction runs four times and the branch goes back three times. Starting at 12 gives `9 → 6 → 3 → 0 → −3`. This loop is meant to stop at the first negative result, so it branches back at zero and subtracts once more.

## Explain why a pipeline might wait

In the simulator, you finished the load and then stepped the branch. A **pipeline** overlaps the stages of several instructions. It can start fetching the branch while the load is still underway. A **hazard** is a reason this overlap might have to pause. Start with the first two instructions at `LOOP`. [Fall 2025 pipeline hazards, pp. 34–41](../assets/materials/f25-ch05-hazards.pdf#page=34)

A **data hazard** occurs here because `BRz DONE` needs the condition code from `LDR R0, R3, #0`. Before the load reads the final zero word, the old code is `P` from advancing `R3`. With that code, the branch would fall through and the loop would compare the end marker as if it were another letter.

The model below has five stages. F is fetch, D is decode, E is execute, M is memory and W is write back. The load gets the word and its condition code at the end of cycle 4. The branch would need the code at the start of its execute stage in that same cycle. Give the branch one cycle to wait and pass the code directly to it in cycle 5. This direct handoff is called **forwarding**.

| Cycle | `LDR` | `BRz` |
| --- | --- | --- |
| 1 | F | |
| 2 | D | F |
| 3 | E | D |
| 4 | M | Wait |
| 5 | W | E |
| 6 | | M |
| 7 | | W |

In cycle 5 the branch can tell whether the word was zero. It passes through the last two slots with no memory access or register write. The simulator trace checks the results of instructions. The table shows when those results would be ready on the model processor.

Two other delays can show up in the same loop.

- **Control hazard.** While `BRz` is still deciding, fetch needs to know where to read next. If the processor guesses the branch will fall through, it starts fetching from `x3007`. On the zero word the branch goes to `x300C`, and the processor has to discard the instructions it fetched down the wrong path. [Fall 2025 control hazards, pp. 43–44](../assets/materials/f25-ch05-hazards.pdf#page=43)
- **Structural hazard.** If instructions and data share one memory port, the load and another instruction's fetch can ask for that port in the same cycle. One waits. In the 2024 diagram, instruction 1 uses memory in cycle 4, so instruction 4 has to delay its fetch. [Fall 2024 pipeline example, p. 22](../assets/materials/f24-von-neumann.pdf#page=22)

Look back at the seven words in the paper trace. If the processor always guesses that `BRz DONE` will fall through, how many of its guesses are wrong? Then imagine ten instructions on a five-stage pipeline with no waits and one instruction finishing per cycle after the first. How many cycles does that take? What if a wrong guess adds three cycles?

??? note "Check the guesses and cycle counts"

    The guess is right for the six letters and wrong for the zero word. For the ten-instruction example, the first instruction finishes in cycle 5 and nine more finish in the next nine cycles. That's 14 cycles, or 17 with the extra three. The timing question gives the penalty separately from the load's one-cycle wait.

??? note "Read more about dependencies"

    The branch reads the condition code written by the load, a **read after write** dependency. Processors that can rearrange work also have to respect cases where an earlier instruction must read before a later write, or two writes must happen in order. Two reads of the same value can go either way, though they may compete for a hardware port. The slides also show how a compiler can sometimes move an independent instruction into a gap. Check condition codes as well as registers before moving an instruction. [Fall 2025 dependencies and scheduling, pp. 36–41](../assets/materials/f25-ch05-hazards.pdf#page=36)

### Try a load-to-branch stall

Advance the five-stage model one cycle at a time. Then replace the branch with an independent `ADD` that uses neither the loaded value nor its condition code. Which instruction can enter execute in cycle 4?

<div data-course-lab="pipeline">
  <p>Paper check: BRz waits in cycle 4 and executes in cycle 5. The independent ADD executes in cycle 4. This view models only the two instructions.</p>
</div>

### Recalculate the branch prediction example

The extended lecture gives a larger example. Of the instructions that run, 20% are conditional branches. Of those branches, 59% are taken. Start with an average of one cycle per instruction (CPI) before adding delays. A wrong prediction adds one cycle. The baseline waits an extra cycle on every conditional branch. With the instruction count and clock rate fixed, compute the CPI for each policy. [Fall 2025 branch prediction example, p. 57](../assets/materials/f25-ch05-hazards.pdf#page=57) · [Chapter 1 average CPI](chapter-01.md#work-out-cpu-time)

??? note "Compare the three policies"

    | Policy | Average cycles per instruction |
    | --- | --- |
    | Stall on every conditional branch | `1 + 0.20 = 1.200` |
    | Always predict taken | `1 + 0.20 × 0.41 = 1.082` |
    | Always predict fall-through | `1 + 0.20 × 0.59 = 1.118` |

    Always predicting taken gives about `1.200 / 1.082 = 1.109×` the speed of stalling. The slide's printed `1.118` corresponds to predicting fall-through because the extra cycle is charged to the taken branches. [Branch prediction note](errata.md#branch-prediction-penalty)

## Reading order

- **Main lecture.** Read pages 3–11 for two ways to end a loop and pages 22–25 for the character-counting flowchart. [Fall 2025 Chapter 5 slides](../assets/materials/f25-ch05.pdf) · [Download PDF](../assets/materials/f25-ch05.pdf){: download="" }
- **Assembly notation.** Read pages 6–13 for labels and directives, then follow the original version of the counting program on pages 15–23. [Fall 2025 Chapter 5+ slides](../assets/materials/f25-ch05-assembly.pdf) · [Download PDF](../assets/materials/f25-ch05-assembly.pdf){: download="" }
- **Pipeline timing.** Use pages 30–62 in the longer version to read more about hazards and their performance costs. [Fall 2025 alternate slides](../assets/materials/f25-ch05-hazards.pdf#page=30) · [Download PDF](../assets/materials/f25-ch05-hazards.pdf){: download="" }
- **Textbooks.** Chapters 6–7 of [Patt and Patel](sources.md#patt-and-patel) cover LC-3 loops and assembly. The opening of Chapter 3 of [Hennessy and Patterson](sources.md#hennessy-and-patterson) goes further into overlapping instructions.

### Keep practicing { #two-complementary-paths }

- **State the starting values.** For the Fibonacci assignment, start with `F(0) = 0` and `F(1) = 1` to get `F(20) = 6765`. The 2024 C warm-up starts with `1, 1` at those indices. Write down your starting values before comparing traces. [Fall 2025 Fibonacci assignment](../assets/materials/f25-a1.pdf)
- **Try a different loop.** Apply the two questions from this lab to the division and GCD homework or the bit rotation and reversal exercises. When does the loop stop? Which values change on each pass? [Fall 2024 homework 5](../assets/materials/f24-hw5.pdf) · [Fall 2024 bit operations exercises](../assets/materials/f24-practice3.pdf)

??? note "Original solutions and examples"

    - [Homework 4 solution](../assets/materials/f24-hw4-solution.pdf)
    - [Homework 5 solution](../assets/materials/f24-hw5-solution.pdf)
    - [Bit rotation example](../assets/materials/f24-rotate.txt)
    - [Bit reversal example](../assets/materials/f24-reverse.txt)

The source files retain their original dates and classroom instructions. [Source notes](sources.md) · [Known corrections](errata.md)

`BRz DONE` lets you read the branch by name. In Chapter 6, you'll work out how the assembler turns that name into an instruction and use labels to call subroutines. [Continue to Chapter 6 · Assembly, subroutines and data structures](chapter-06.md)
