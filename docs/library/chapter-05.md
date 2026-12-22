# Chapter 5 · Control flow, hazards and assembly notation

Use branches and labels to count characters, then examine what the same kind of loop asks of a pipelined processor.

**Before you begin** Step through the [Chapter 4 multiplication program](chapter-04.md). For the performance section, review [CPU time and average CPI](chapter-01.md#work-out-cpu-time).

## Choose how a loop ends

The slides ask you to identify the iterator, the condition and the step that updates the state. In the twelve-word sum, `R1` starts at `x3100` and points to the current word. `R2` starts at 12, and `R3` starts at zero. At the top of each pass, test `R2`. Then load and add one word, advance `R1`, and decrement `R2`. After the last read at `x310B`, the next test sees zero. [Fall 2025 counted loop, pp. 3–8](../assets/materials/f25-ch05.pdf#page=3)

The next sum uses a **sentinel**, a value that signals the end. Its `BRn` exits at the first negative word. That test suits data in which every value to be added is nonnegative. Use a count if negative words can also be data. The web string example uses a zero word as its sentinel. [Fall 2025 sentinel loop, pp. 9–11](../assets/materials/f25-ch05.pdf#page=9)

| Assembly feature | What it does |
| --- | --- |
| Label such as `LOOP` | Names an address so the assembler can work out branch and load offsets. |
| Comment starting with `;` | Records the programmer's intent. |
| `.ORIG x3000` | Chooses the starting address for this block of code and data. |
| `.FILL`, `.BLKW`, `.STRINGZ` | Supply a word, reserve words, or place characters followed by zero. |
| `.END` | Marks the end of the source for the assembler. |

`.FILL x0006` supplies the value 6 in one word. `.BLKW #6` reserves six words. `.END` emits no halt instruction, so use `HALT` if the processor should stop there. [Fall 2025 Chapter 5+ directives, pp. 9–11](../assets/materials/f25-ch05-assembly.pdf#page=9) · [Directive note](errata.md#lc-3-assembly-notation)

### Trace the Chapter 5+ subtraction loop

The discussion slide starts `R4` at 11, subtracts 3 at `LOOP`, and uses `BRzp LOOP` to continue for zero or positive results. Tracing each subtraction gives `8 → 5 → 2 → −1`. That is four executions of the subtraction and three taken branches. Chapter 6 uses these same labels to explain the assembler's two passes. [Fall 2025 Chapter 5+ discussion, pp. 12–13](../assets/materials/f25-ch05-assembly.pdf#page=12)

## Trace a character count

The classroom flowchart turns into three blocks of code in Chapter 5+. Its `IN` service reads a target into `R0`, `R3` points to the input data, and `R2` counts matches. The loop first checks for the terminator `x0004` (ASCII End of Transmission, or EOT). It then tests for a match by subtraction. On exit, it adds ASCII `x0030` to the count and sends the character to `OUT`. The 2024 example uses the same arrangement. [Fall 2025 flowcharts, pp. 22–25](../assets/materials/f25-ch05.pdf#page=22) · [Chapter 5+ listing, pp. 15–23](../assets/materials/f25-ch05-assembly.pdf#page=15) · [Earlier assembly example](../assets/materials/f24-count-occurrences.txt)

In the web program, count uppercase A in BANANA. It fixes the target in advance, stops at the zero word produced by `.STRINGZ`, and stores the binary count in `RESULT`. It keeps the classroom roles for `R2` and `R3`. `R1` holds the negated target, so adding it to a matching character gives zero.

Save this program as `count.asm` and use the [assemble-and-run steps from Chapter 4](chapter-04.md#assemble-and-run-the-example). Stop at `HALT` at `x300D`. Read `RESULT` at `x300F` and expect `x0003`.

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

At the top of the loop, `R3` points at the next word and `R2` counts matches in the preceding words. `LDR` sets the condition code for the sentinel check. The subtraction sets it again for the match check. Advance the pointer on either path so that a mismatch also makes progress.

| Words processed | Next word | Count |
| --- | --- | --- |
| None | B | 0 |
| B | A | 0 |
| BA | N | 1 |
| BANANA | `x0000` | 3 |

The classroom output step displays one decimal digit for counts from 0 through 9. A count of 10 yields ASCII `x003A`, a colon. The stored count in this version is still 10 when the text contains ten matches. Chapter 7 uses C's decimal formatting to print counts that have several digits.

## Explain why a pipeline might wait

A **pipeline** overlaps stages of several instructions. While one instruction uses a later stage, a younger instruction may already be fetching or decoding. A **hazard** occurs when the next instruction cannot use a stage or a needed value on schedule.

| Hazard | Example | One way hardware can handle it |
| --- | --- | --- |
| Structural | A data load and an instruction fetch need the same memory port in one cycle. | Provide separate ports or make one wait. |
| Data | In the counting loop, the match check needs the condition code from `ADD R4, R0, R1`. | Pass the result directly to the next instruction that needs it, or stall until it is ready. |
| Control | Fetch needs to know whether a branch changes the next instruction address. | Wait, or predict a path and discard work if the prediction was wrong. |

The longer slide deck shows three ways to handle a data hazard. Hardware can forward a value or insert a stall. A compiler can sometimes move an independent instruction into the gap. When you reason about a reordered sequence, include condition codes as values that instructions can read and write. [Fall 2025 hazard slides, pp. 34–44](../assets/materials/f25-ch05-hazards.pdf#page=34)

The counting loop still obeys the ISA's instruction order as observed by the program. The hazard discussion concerns how a particular implementation may schedule that work. In an idealized five-stage pipeline, the first instruction finishes after five cycles. If the pipeline stays full, one more finishes each cycle. Six instructions then finish in `5 + 6 − 1 = 10` cycles. Two extra stall cycles make it 12.

Without overlap, the same five steps would take 30 cycles for six instructions. At the same clock rate the pipeline with stalls gives `30 / 12 = 2.5×` speedup in this example. A register trace from the LC-3 simulator shows instruction effects. Cycle counts here belong to the stated pipeline model.

??? note "Read and write dependencies"

    In the counting loop, the branch has a **read after write** dependency on the condition code. A later instruction can also write a register that an earlier instruction still needs to read (**write after read**), or two instructions can write the same register (**write after write**). These ordering constraints matter when an implementation may run operations out of order. Two reads of the same value have no such ordering requirement, although they can still compete for a hardware port.

### Recalculate the branch prediction example

The slide gives two rates. Conditional branches are 20% of the executed instructions, and 59% of those branches are taken. Assume a base CPI of 1 and one extra cycle for each wrong prediction. Keep the instruction count and clock rate fixed. With a one-cycle stall on every branch as the baseline, compare the choices. [Fall 2025 hazard slides, pp. 56–57](../assets/materials/f25-ch05-hazards.pdf#page=56)

| Policy | Average cycles per instruction |
| --- | --- |
| Stall on every branch | `1 + 0.20 = 1.200` |
| Always predict taken | `1 + 0.20 × 0.41 = 1.082` |
| Always predict not taken | `1 + 0.20 × 0.59 = 1.118` |

Always predicting taken gives `1.200 / 1.082 ≈ 1.109×` speedup relative to stalling. The slide's printed `1.118` charges the penalty to taken branches, which corresponds to always predicting not taken under these assumptions. [Branch prediction note](errata.md#branch-prediction-penalty)

## Check your understanding

1. Keep the target A and replace `"BANANA"` with `"ANANAS"` or `""`. Predict the stored result for each, then run both inputs.
2. For the same five-stage pipeline, how long would ten instructions take with no stalls? What if a branch incurs three extra cycles?

??? note "Answers"

    1. `"ANANAS"` yields 3. The empty string yields 0 because its first word is the zero terminator.
    2. With no stalls the count is `5 + 10 − 1 = 14` cycles. With the branch penalty it is 17 cycles.

## Reading order

- [Control flow and hazards](../assets/materials/f25-ch05.pdf) (36 pages · PDF · 2.4 MiB). [Download PDF](../assets/materials/f25-ch05.pdf){: download="" }. Main 36-page chapter: loops and systematic decomposition on pages 3–25, then an introduction to hazards.
- [Chapter 5 alternate: worked example and pipeline hazards](../assets/materials/f25-ch05-hazards.pdf#page=30) (62 pages · PDF · 2.6 MiB). [Download PDF](../assets/materials/f25-ch05-hazards.pdf){: download="" }. The source filename contains “拷貝”, but this is a distinct 62-page version. Pages 12–29 develop character counting; 30–62 expand pipeline hazards and speedup examples.
- [Chapter 5+: From machine code to assembly](../assets/materials/f25-ch05-assembly.pdf) (25 pages · PDF · 706 KiB). [Download PDF](../assets/materials/f25-ch05-assembly.pdf){: download="" }. Chapter 5+ introduces labels, comments and pseudo-operations, then revisits character counting in assembly notation.
- [Patt and Patel](sources.md#patt-and-patel), Chapters 6–7, reinforces loops and assembly notation. For a deeper read on hazards, use [Hennessy and Patterson](sources.md#hennessy-and-patterson), Chapter 3's introductory treatment of instruction-level parallelism.

## Two complementary paths

For a first programming pass, follow control flow and Chapter 5+ into Chapter 6. For a performance pass, read the 62-page hazard version alongside Chapters 1–2. The hazard slides discuss broader processor concepts; do not assume every mechanism describes the LC-3 simulator you use.

## Worked-example files

- [Character-counting example](../assets/materials/f24-count-occurrences.txt) (TXT · 1 KiB). Archived example to compare with the character-counting slides; not newly executed.
- [Character-counting input data](../assets/materials/f24-count-input.txt) (TXT · 1 KiB). Companion input data.

## Practice and projects

- [Assignment 1: Fibonacci](../assets/materials/f25-a1.pdf) (1 page · PDF · 3 KiB). [Download PDF](../assets/materials/f25-a1.pdf){: download="" }. For self-study, use `F(0) = 0`, `F(1) = 1`, so `F(20) = 6765`. The 2024 C warm-up starts with `1, 1` at indices 0 and 1. Write down your starting values before comparing results across the two assignments.
- [HW4: LC-3 assembly: bit counting and tracing](../assets/materials/f24-hw4.pdf) (1 pages · PDF · 63 KiB). [Download PDF](../assets/materials/f24-hw4.pdf){: download="" }. Bit counting, instruction tracing and machine-code reasoning.
- [HW5: LC-3 assembly: division and GCD](../assets/materials/f24-hw5.pdf) (1 pages · PDF · 82 KiB). [Download PDF](../assets/materials/f24-hw5.pdf){: download="" }. Division and Euclidean GCD.
- [LC-3 bit operations classroom exercises](../assets/materials/f24-practice3.pdf) (1 pages · PDF · 63 KiB). [Download PDF](../assets/materials/f24-practice3.pdf){: download="" }. Further bit-rotation and bit-reversal practice.

??? note "Original solutions and examples"

    Try the exercises first. These are archived teaching files; their code and answers have not all been revalidated.

    - [HW4: original solution](../assets/materials/f24-hw4-solution.pdf) (2 pages · PDF · 63 KiB). [Download PDF](../assets/materials/f24-hw4-solution.pdf){: download="" }.
    - [HW5: original solution](../assets/materials/f24-hw5-solution.pdf) (1 pages · PDF · 23 KiB). [Download PDF](../assets/materials/f24-hw5-solution.pdf){: download="" }.
    - [Bit rotation original example](../assets/materials/f24-rotate.txt) (TXT · 2 KiB).
    - [Bit reversal original example](../assets/materials/f24-reverse.txt) (TXT · 1 KiB).


Original files retain historical dates and course instructions. Use them as archived learning materials; see [source notes](sources.md) and [known corrections](errata.md).

**Continue:** [Chapter 6: assembly, subroutines and data structures](chapter-06.md)
