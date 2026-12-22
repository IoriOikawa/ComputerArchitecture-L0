# Chapter 5 · Control flow, hazards and assembly notation

Use branches and labels to count characters, then examine what the same kind of loop asks of a pipelined processor.

**Before you begin** Step through the [Chapter 4 multiplication program](chapter-04.md). For the performance section, review [CPU time and average CPI](chapter-01.md#work-out-cpu-time).

## Choose how a loop ends

Every loop needs an initial state, a condition that tells it when to stop, and an update that moves it toward that condition. To add twelve words starting at `x3100`, keep a counter. The loop reads through `x310B`, and `x310C` is the first address after those twelve words.

To scan a string, you can instead agree on a **sentinel**, a value that signals the end. LC-3's `.STRINGZ` directive places one character code in each word and appends a zero word. The character-counting program below stops at that word. The 2024 input places an end-of-text word `x0004` after the zero word, and its scanner stops at `x0004`. Match the test to the terminator if you adapt either program.

| Assembly feature | What it does |
| --- | --- |
| Label such as `LOOP` | Names an address so the assembler can work out branch and load offsets. |
| Comment starting with `;` | Records the programmer's intent. |
| `.ORIG x3000` | Chooses the starting address for this block of code and data. |
| `.FILL`, `.BLKW`, `.STRINGZ` | Supply a word, reserve words, or place characters followed by zero. |
| `.END` | Marks the end of the source for the assembler. |

## Trace a character count

Count uppercase A in BANANA. Keep the current address in `R3`, the running count in `R2`, and the negated target code in `R1`. The negated target lets you test equality by adding it to the current character and checking for zero.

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

The older interactive example turns a count into one ASCII digit by adding the code for `'0'`. That only displays counts from 0 through 9 correctly. This version stores the binary count, so you can inspect it directly and focus on the loop.

## Explain why a pipeline might wait

A **pipeline** overlaps stages of several instructions. While one instruction uses a later stage, a younger instruction may already be fetching or decoding. A **hazard** occurs when the next instruction cannot use a stage or a needed value on schedule.

| Hazard | Example | One way hardware can handle it |
| --- | --- | --- |
| Structural | A data load and an instruction fetch need the same memory port in one cycle. | Provide separate ports or make one wait. |
| Data | In the counting loop, the match check needs the condition code from `ADD R4, R0, R1`. | Pass the result directly to the next instruction that needs it, or stall until it is ready. |
| Control | Fetch needs to know whether a branch changes the next instruction address. | Wait, or predict a path and discard work if the prediction was wrong. |

The counting loop still obeys the ISA's instruction order as observed by the program. The hazard discussion concerns how a particular implementation may schedule that work. In an idealized five-stage pipeline, the first instruction finishes after five cycles. If the pipeline stays full, one more finishes each cycle. Six instructions then finish in `5 + 6 − 1 = 10` cycles. Two extra stall cycles make it 12.

Without overlap, the same five steps would take 30 cycles for six instructions. At the same clock rate the pipeline with stalls gives `30 / 12 = 2.5×` speedup in this example. A register trace from the LC-3 simulator shows instruction effects. Cycle counts here belong to the stated pipeline model.

??? note "Read and write dependencies"

    In the counting loop, the branch has a **read after write** dependency on the condition code. A later instruction can also write a register that an earlier instruction still needs to read (**write after read**), or two instructions can write the same register (**write after write**). These ordering constraints matter when an implementation may run operations out of order. Two reads of the same value have no such ordering requirement, although they can still compete for a hardware port.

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
