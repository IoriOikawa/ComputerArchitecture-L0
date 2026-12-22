# From L0 to L1 · How processors schedule work

In L0 you traced what each instruction does. At L1, keep the program fixed and compare how different processors schedule the same instructions. Start with the dependencies in Chapter 5, then ask how many instructions can start together, which ones can run early, and when their results become visible. [Chapter 5 hazards](chapter-05.md#explain-why-a-pipeline-might-wait)

## Separate issue width from issue order

**Issue** means sending an instruction to execution in this example. An **in-order** processor starts instructions in program order. A **superscalar** processor can issue more than one per cycle when its rules and execution units allow it. It can still issue in order. An **out-of-order (OoO)** processor can let a ready instruction pass an older one that's waiting. [Hennessy and Patterson, Chapter 3](sources.md#hennessy-and-patterson)

Use these three operations. Assume each has its own execution unit. The load takes four cycles, the add takes one, and the multiply takes three. A result that finishes at the end of a cycle is available at the start of the next. Count from the first issue and ignore fetch, decode and retirement for this exercise.

| Instruction | Work | What it needs |
| --- | --- | --- |
| I1 | Load a value into `r1` | Four cycles in the load unit |
| I2 | Add `r1` to `r3`, write `r2` | The value of `r1` produced by I1 |
| I3 | Multiply `r5` by `r6`, write `r4` | Two inputs that are ready at the start |

### Compare issue policies

Start with one instruction per cycle in order. Predict when I3 can start. Compare with two instructions per cycle in order, and then with two per cycle that can choose ready instructions.

<div data-course-lab="issue">
  <p>Paper check: I2 starts in cycle 5 in every version. I3 starts in cycle 6, 5 or 1. The last execution finishes in cycle 8, 7 or 5, respectively.</p>
</div>

A wide processor can still leave slots empty when the next instruction needs something that isn't ready. In this example, choosing I3 early helps because it has no dependency on I1 or I2.

## Keep track of dependencies with a scoreboard

A **scoreboard** tracks busy execution units and which instructions read or write registers. The classic CDC 6600-style scoreboard issues in order. After issue, an instruction can wait for operands while another with ready operands starts executing. Completion can occur out of order. Track these rules separately from the last exercise's scheduler, which could pick a younger instruction at issue. [Berkeley CS 252 on CDC 6600 scoreboarding, notes pp. 2–4](https://people.eecs.berkeley.edu/~kubitron/courses/cs252-S12/lectures/lec07-dynasched2.pdf#page=2)

| Hazard | What to check before proceeding |
| --- | --- |
| **Read after write (RAW)** | Wait to read until the older instruction's value is ready. |
| **Write after write (WAW)** | Wait to issue a second writer for a destination already reserved by an older instruction. |
| **Write after read (WAR)** | Delay writing if an older instruction still needs to read the old value. |
| **Structural** | Wait if the execution unit needed for issue is busy. |

### Decide whether the instruction can proceed

Pick a case. Decide whether the scoreboard would let that step go ahead, then check the reason.

<div data-course-lab="scoreboard">
  <p>Paper check: wait on an unavailable input, a pending writer, an older reader or a busy execution unit. Proceed for the independent add.</p>
</div>

**Register renaming** gives different writes to the same architectural register different physical registers. That can eliminate WAR and WAW name conflicts. A RAW dependency still needs the actual value produced by the older instruction. In many modern out-of-order designs, a **reorder buffer** tracks work in program order so instructions can retire in order even if they finish execution in a different order. That ordering lets the processor present a consistent state at an exception. [Berkeley notes on renaming, dynamic scheduling and precise state](https://people.eecs.berkeley.edu/~kubitron/courses/cs252-S12/lectures/lec07-dynasched2.pdf#page=11)

<figure class="course-diagram">
  <ol class="course-flow">
    <li>Rename destinations</li>
    <li>Run operations when ready</li>
    <li>Retire in program order</li>
  </ol>
  <figcaption>A common modern organization. In the three-instruction exercise, I3 can finish before I2. To retire in order, I3 still waits for its turn.</figcaption>
</figure>

??? note "Check when I3 can retire"

    With the third issue policy, I3 starts in cycle 1 and finishes at the end of cycle 3. It can retire only after I1 and I2 retire. I2 finishes at the end of cycle 5, and the exact retirement cycle depends on how the processor retires instructions.

Branch prediction gives that machinery a path to work on before the branch resolves. If the guess was wrong, the processor discards younger work from that path and resumes from the correct one. Revisit the example in Chapter 5 and identify which work would have to be discarded. [Chapter 5 branch prediction](chapter-05.md#recalculate-the-branch-prediction-example)

## Continue with the book and Princeton courses

Use *Computer Architecture: A Quantitative Approach*, sixth edition, with the exercises you've already done. Chapter 2 extends the cache model. Chapter 3 develops multiple issue and dynamic scheduling. Chapter 4 compares vector, SIMD and GPU architectures. Chapter 5 continues to multiprocessors and thread-level parallelism. [Publisher’s table of contents](https://shop.elsevier.com/books/computer-architecture/hennessy/978-0-12-811905-1)

| Course | What to carry forward |
| --- | --- |
| **Princeton ELE/COS 375** (listed as ECE/COS 375) | Be able to read an instruction, trace a pipeline hazard and calculate average cache access time. Then follow the lectures on processor design and the memory hierarchy. [Princeton 375 course description](https://ece.princeton.edu/courses/computer-architecture-and-organization-6) · [David August's lecture archive](https://www.cs.princeton.edu/courses/archive/fall15/cos375/) |
| **Princeton ELE/COS 475** (listed as ECE/COS 475) | Compare issue width and issue order, explain renaming and retirement, and relate GPU utilization to a workload. Reuse the three-instruction example when you reach modules 4–7 on superscalar processors. [Princeton 475 course page](https://ece.princeton.edu/courses/computer-architecture-13) · [David Wentzlaff's lecture modules](https://www.coursera.org/learn/comparch/) |

### Try one hardware description exercise

If you want to build a small piece of the datapath, try the `Mux` chip in Nand to Tetris Project 1. Use its hardware simulator to check that `sel = 0` chooses `a` and `sel = 1` chooses `b`. That's the same choice Foundations used between the old count and the count plus one. [Foundations register example](foundations.md#add-one-and-keep-the-result) · [Nand to Tetris Project 1](https://www.nand2tetris.org/project01)
