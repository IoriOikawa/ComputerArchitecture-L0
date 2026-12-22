# Course reading guide { #course-materials-library }

**Start with [Chapter 0](chapter-00.md).** If you can read a loop and call a function in any language, you can follow the course. Use the web lesson first, then open the relevant slide or assignment when you want another example.

## When to set up your tools

| When | What to have ready |
| --- | --- |
| Chapter 0 through Chapter 3, including Foundations | Paper for the traces. Run the optional programming exercises in a language you know. |
| Chapter 4 | Install LC3Tools and assemble the multiplication example. Reuse the same simulator in Chapters 5 and 6. [First simulator walkthrough](chapter-04.md#assemble-and-run-the-example) |
| Chapter 7 | A terminal and a C compiler such as GCC or Clang. Keep them for Chapter 8 and C Extensions. [First C build](chapter-07.md#build-and-run-it-from-a-shell) |
| Cache, ISA and L1 | Use the browser exercises or trace on paper. The Arm and RISC-V chapter has an optional Clang exercise. |

## How to do the exercises

1. **Write a prediction.** Use the blank rows in the lesson. For the character counter, record the current letter, the count and what makes the loop stop.
2. **Check one step at a time.** Open the folded answer or step through the example. Compare the first result that differs from your prediction.
3. **Try a change.** Swap a character, change a branch or pick a different input pattern. Write down what should change before you test it.

Use the [assignment index](assignments.md) after the relevant lesson. The reading sections at the end of each chapter point to the matching PDF pages and exercises.

## Reading map

| Lesson | What you will work out |
| --- | --- |
| [Chapter 0 · Why architecture?](chapter-00.md) | Trace a loop that counts the A's in BANANA. |
| [Chapter 1 · History and performance](chapter-01.md) | Explain why the same work can take different amounts of time. |
| [Chapter 2 · Measuring computers](chapter-02.md) | Compare timing measurements and estimate speedup with Amdahl's law. |
| [Foundations · Bits and logic](foundations.md) | Represent a letter as bits and work out how a register keeps a count. |
| [Chapter 3 · The LC-3 instruction set](chapter-03.md) | Decode a machine word and trace a load, an addition and a branch. |
| [Chapter 4 · Programming in LC-3](chapter-04.md) | Use the simulator to trace and debug a multiplication loop. |
| [Chapter 5 and 5+ · Control flow and hazards](chapter-05.md) | Count characters in assembly and see where a pipeline waits. |
| [Chapter 6 · Assembly and subroutines](chapter-06.md) | Compute a branch offset and trace the return addresses in a nested call. |
| [Chapter 7 · Building C](chapter-07.md) | Write the counter as a C function and inspect each build stage. |
| [Chapter 8 · C and pointers](chapter-08.md) | Walk a string with a pointer and change a value through its address. |
| [C Extensions · Files, lists and recursion](c-extensions.md) | Read a file, follow and free a list, and trace a recursive call. |
| [Chapter 9 · Why caches help](cache.md) | Predict hits and misses, compare two cache layouts and calculate average access time. |
| [Chapter 10 · Arm, RISC-V and GPUs](isa-parallelism.md) | Trace the registers and branches of the same loop on two ISAs, then predict which GPU lanes work together. |
| [From L0 to L1](level-1.md) | Schedule a load, add and multiply, then check which instructions wait and when they commit. |

## Practice in the browser { #choose-a-way-through }

- **Performance.** [Change the fraction that gets faster](chapter-02.md#try-amdahls-law-in-the-browser).
- **Bits and instructions.** [Compare two letters as bits](foundations.md#try-the-bit-comparison), [control a register write](foundations.md#try-a-register-write), or [step through an LC-3 instruction trace](chapter-03.md#try-the-instruction-trace).
- **Assembly.** [Follow the counting loop](chapter-05.md#try-the-loop-in-the-browser), [find a pipeline stall](chapter-05.md#try-a-load-to-branch-stall), or [trace two nested calls](chapter-06.md#see-how-saving-r7-changes-the-return).
- **Memory.** [Follow a C pointer](chapter-08.md#step-through-the-string-in-your-browser) or [compare two caches one read at a time](cache.md#step-through-the-cache).
- **Other architectures.** [Trace AArch64 and RV64I](isa-parallelism.md#trace-the-same-loop) or [compare which GPU lanes are active](isa-parallelism.md#see-what-happens-when-lanes-take-different-paths).
- **L1.** [Compare instruction issue policies](level-1.md#compare-issue-policies) or [check a scoreboard decision](level-1.md#decide-whether-the-instruction-can-proceed).

## Use the original course files { #about-this-first-collection }

The source PDFs keep their historical dates and submission instructions. Use the web exercises for self-study. If a PDF opens at its cover, jump to the page shown in the link. [Sources and recommended books](sources.md) · [Known corrections](errata.md)
