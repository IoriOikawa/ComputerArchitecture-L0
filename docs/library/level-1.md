# From L0 to L1 · How processors schedule work

In Chapter 10, GPU lanes worked on different letters in `BANANA`. Now follow one CPU thread and ask which of its instructions can work at the same time. You'll schedule three instructions on paper, compare their timing in the browser, and see why a result can finish before it's safe to commit. [Chapter 10 GPU lanes](isa-parallelism.md#predict-which-lanes-work-together)

## Predict the schedule on paper

Use these three instructions in program order. Each has its own execution unit. The load takes four cycles, the add takes one, and the multiply takes three. All inputs are ready at the start except the new `r1` that the add needs. If an instruction finishes at the end of cycle 4, its result is ready for another instruction at the start of cycle 5.

| Instruction | What it does | Cycles to execute |
| --- | --- | --- |
| I1 · Load | Read a value from memory into `r1` | 4 |
| I2 · Add | Add the new `r1` to `r3` and put the sum in `r2` | 1 |
| I3 · Multiply | Multiply `r5` by `r6` and put the product in `r4` | 3 |

In this exercise, **issue** means sending a ready instruction to its execution unit. The **issue width** is the maximum number that can start in one cycle. A **superscalar** processor can start more than one per cycle when its units and inputs are ready. The three policies below change how many can start and whether a ready instruction can pass one that's waiting. [Hennessy and Patterson, Chapter 3](sources.md#hennessy-and-patterson)

| Policy | How it chooses instructions |
| --- | --- |
| Single issue, in order | Start up to one per cycle. Stop at the first instruction that has to wait. |
| Dual issue, in order | Start up to two per cycle. Stop at the first instruction that has to wait. |
| Dual issue, out of order | Start up to two ready instructions. A ready instruction can pass one that's waiting. |

Start I1 in cycle 1. For each policy, draw one row per instruction and mark the cycles it spends executing. Skip fetch and decode in this exercise. Count the last cycle that contains any execution.

| Policy | I1 runs in cycles | I2 runs in cycles | I3 runs in cycles | Last execution cycle |
| --- | --- | --- | --- | --- |
| Single issue, in order | 1–4 | ? | ? | ? |
| Dual issue, in order | 1–4 | ? | ? | ? |
| Dual issue, out of order | 1–4 | ? | ? | ? |

### Compare issue policies { #compare-issue-policies }

Pick a policy and press **Advance one cycle**. Check your paper schedule one cycle at a time. Watch I2 for the wait on `r1` and I3 for the first cycle in which it can start. Changing the policy or turning on the commit view starts a fresh trace.

<div data-course-lab="issue">
  <noscript><p>Fill in the schedule above, then open the answers below.</p></noscript>
</div>

??? note "Check the three schedules"

    | Policy | I1 | I2 | I3 | Last execution cycle |
    | --- | --- | --- | --- | --- |
    | Single issue, in order | 1–4 | 5 | 6–8 | 8 |
    | Dual issue, in order | 1–4 | 5 | 5–7 | 7 |
    | Dual issue, out of order | 1–4 | 5 | 1–3 | 5 |

    I2 needs `r1` in every schedule. With dual issue in order, I3 can start in the same cycle as I2. With out-of-order execution, I3 can start with I1 because its own inputs are ready. A free execution unit alone cannot help I2 while its input is missing. [Chapter 5 load-to-branch stall](chapter-05.md#try-a-load-to-branch-stall)

## See what the scoreboard checks { #keep-track-of-dependencies-with-a-scoreboard }

A **scoreboard** keeps track of busy execution units, pending register writes, and the values each instruction still needs to read. In the classic CDC 6600 design, instructions enter the scoreboard in program order. Once they're in, a ready instruction can execute while an older one waits for its inputs. Here **issue** means reserving a unit before reading the inputs. In the timing exercise above, it meant starting execution. [Berkeley CS 252 on the classic scoreboard, PDF pp. 3–4](https://people.eecs.berkeley.edu/~kubitron/courses/cs252-S12/lectures/lec07-dynasched2.pdf#page=3)

Suppose I1 has started and I2 has reserved the add unit. The scoreboard records that I1 still owes I2 the new `r1`. I2 waits to read it. I3 can reserve the free multiplier and read `r5` and `r6` while I2 waits.

| When the scoreboard checks | What makes it wait |
| --- | --- |
| Reserve a unit | The needed execution unit is busy. This is a **structural hazard**. |
| Reserve a destination register | An older instruction still plans to write that register. This is **write after write (WAW)**. |
| Read an input | An older instruction still needs to produce that value. This is **read after write (RAW)**. |
| Write the result | An older instruction still needs to read the old value in that register. This is **write after read (WAR)**. |

### Decide whether the instruction can proceed

Start with I2 reading `r1` and I3 using its own inputs. For each case, read what the scoreboard knows, then choose **Proceed** or **Wait**. The other cases change the destination register or make a unit busy so you can practice each rule.

<div data-course-lab="scoreboard">
  <noscript><p>Use the table above to decide when I2 and I3 can proceed.</p></noscript>
</div>

A newer design can use **register renaming** to give separate writes to the same program register different places to keep their results. That can remove the WAW and WAR conflicts caused by sharing a name. I2 still needs the actual value produced by I1. [Berkeley notes on register renaming](https://people.eecs.berkeley.edu/~kubitron/courses/cs252-S07/lectures/lec09-ilp3.pdf#page=3)

## Run early and commit in order

I3 can work ahead because it reads its own inputs. When it finishes, the processor can keep its result in a temporary place. In many out-of-order CPUs, a **reorder buffer (ROB)** tracks instructions in program order and marks their results as ready. **Commit**, also called **retire**, makes a result part of the state the program sees. The oldest pending instruction gets the next chance to commit. [Berkeley CS 252 on the reorder buffer and precise exceptions, PDF pp. 2–4](https://people.eecs.berkeley.edu/~kubitron/courses/cs252-S07/lectures/lec08-ilp2.pdf#page=2)

### Follow the three results to commit

Use the dual-issue out-of-order schedule. Copy each instruction's finish cycle from your paper trace. For this example, only one instruction can commit per cycle. It can commit from the cycle after it finishes, once all older instructions have committed.

| Instruction, in program order | Finishes at the end of cycle | Commits in cycle |
| --- | --- | --- |
| I1 · Load | ? | ? |
| I2 · Add | ? | ? |
| I3 · Multiply | ? | ? |

Predict when I3 finishes and when it commits. Go back to [Compare issue policies](#compare-issue-policies), choose **Dual issue, out of order**, and select **Show in-order commit**. Step past the end of execution to see the last commits.

??? note "Check the finish and commit order"

    | Instruction | Finish | Commit |
    | --- | --- | --- |
    | I1 · Load | 4 | 5 |
    | I2 · Add | 5 | 6 |
    | I3 · Multiply | 3 | 7 |

    I3 finishes first and commits last. At the start of cycle 5, I1's result is ready for I2, so I2 can start that cycle. I3 is ready to commit after I2 has had its turn.

### If the load fails

Suppose I1 finds an invalid memory address. I3 might already have calculated the product. Since I3 is still waiting to commit, the processor can discard that result and report the error at I1. The program sees the state just before the failing load. An earlier branch that guessed wrong can also cause the processor to discard younger work. [Berkeley notes on precise exceptions](https://people.eecs.berkeley.edu/~kubitron/courses/cs252-S07/lectures/lec08-ilp2.pdf#page=2) · [Chapter 5 branch prediction](chapter-05.md#recalculate-the-branch-prediction-example)

??? note "Check which registers change"

    In this three-instruction example, I1 never commits its new `r1`. I2 never receives that value, and I3's temporary product is discarded. The program can still see the old values of `r1`, `r2` and `r4` when it handles the error.

## Continue with the book and Princeton courses

- **ELE/COS 375, Computer Architecture and Organization.** Take your schedule to the pipeline lectures and check where a dependent instruction waits. Then use the Chapter 9 address trace when you reach the memory hierarchy. Princeton lists this course as ECE/COS 375. [Chapter 5 pipeline timing](chapter-05.md#explain-why-a-pipeline-might-wait) · [Chapter 9 Cache](cache.md#step-through-the-cache) · [Princeton 375 course description](https://ece.princeton.edu/courses/computer-architecture-and-organization-6) · [David August's lecture archive](https://www.cs.princeton.edu/courses/archive/fall15/cos375/)
- **ELE/COS 475, Computer Architecture.** Reuse the three instructions for the lectures on superscalar processors in modules 4–7. Follow their results again when the course introduces register renaming and the reorder buffer. Princeton lists this course as ECE/COS 475. [Princeton 475 course description](https://ece.princeton.edu/courses/computer-architecture-13) · [David Wentzlaff's lecture modules](https://www.coursera.org/learn/comparch/)

For reading alongside those lectures, use *Computer Architecture: A Quantitative Approach*, sixth edition. Start with Chapter 3 for multiple issue, Scoreboard and dynamic scheduling. Chapter 2 picks up caches, Chapter 4 picks up SIMD and GPUs, and Chapter 5 follows work across cores. [Recommended textbook](sources.md#hennessy-and-patterson)

### Try one hardware description exercise

If you want to build a small piece of the datapath, try the `Mux` chip in Nand to Tetris Project 1. Use its hardware simulator to check that `sel = 0` chooses `a` and `sel = 1` chooses `b`. That's the same choice Foundations used between the old count and the count plus one. [Foundations register example](foundations.md#add-one-and-keep-the-result) · [Nand to Tetris Project 1](https://www.nand2tetris.org/project01)
