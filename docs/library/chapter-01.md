# Chapter 1 · History, design tradeoffs and performance

Follow the changes that made computers smaller and more practical, then compare two processors on the same workload.

**Before you begin** Read [Chapter 0](chapter-00.md) for the distinction between an instruction set and its implementation.

## What changed as computers evolved?

The lecture groups overlapping changes into generations. Follow the named examples to see what each change made easier. [Fall 2025 slides, pp. 8–19](../assets/materials/f25-ch01.pdf#page=8)

| Lecture example | What changed |
| --- | --- |
| Babbage's Difference Engine | Mechanical parts could automate the repeated calculations used to produce numerical tables. |
| The Institute for Advanced Study computer | A stored program could direct electronic control, arithmetic, memory and input/output units. |
| IBM 608 | Transistor circuitry took the place of vacuum tubes in this calculator. |
| IBM System/360 | A compatible family let customers choose different machine sizes while keeping a common architecture. |
| Intel 4004 | Integration put a processor on a single chip. |
| NVIDIA DGX | The lecture uses it as an example of specialized processors working together. |

One change was about organization. A **stored-program computer** keeps instructions in memory so the processor can fetch and execute them. The Manchester Baby's 1948 run is an early example. Its designers used a short program to test an electronic memory. Changing the program changes the instructions the processor fetches. The earlier von Neumann lecture follows that process from memory to the processor. [Fall 2024 stored-program lecture](../assets/materials/f24-von-neumann.pdf#page=4) · [Computer History Museum timeline](https://www.computerhistory.org/timeline/computers/)

System/360 illustrates the boundary from Chapter 0. If two models share the architecture a program uses, their internal hardware can differ while the program remains compatible. [Fall 2025 slides, pp. 16–17](../assets/materials/f25-ch01.pdf#page=16) · [IBM's System/360 history](https://www.ibm.com/history/system-360)

## What does your workload need?

The slides frame a design decision in terms of the required function, the properties you can measure, and the constraints you have to meet. A battery-powered sensor must record readings reliably within a limited energy budget. A shared service might prioritize requests per second. A personal computer may need compatibility with software users already run. [Fall 2025 slide, p. 21](../assets/materials/f25-ch01.pdf#page=21)

Compare designs using a **workload**, a defined program and input or a defined set of tasks. For a fixed job, CPU time is the time the processor spends executing the work being measured. Chapter 2 adds elapsed time and throughput, which answer different questions.

## Work out CPU time

A clock cycle is one tick of the processor clock. Clock rate is the number of cycles per second. **Average cycles per instruction (CPI)** is the number of cycles spent on the measured work divided by the number of instructions executed. Count repeated executions of a loop instruction each time it runs.

```text
CPU time = instruction count × average CPI × clock cycle time
         = instruction count × average CPI ÷ clock rate
```

Clock cycle time is the reciprocal of clock rate. The lecture's 3.0 GHz example has about 0.333 nanoseconds per clock cycle. Instruction count depends on the program, compiler and ISA. Average CPI also depends on the processor design and the mix of instructions the workload executes. [Fall 2025 slides, pp. 24–25](../assets/materials/f25-ch01.pdf#page=24)

Suppose two processors execute 100 million instructions for the same job. A runs at 2.4 GHz with an average CPI of 1.2. Dividing 120 million cycles by 2.4 billion cycles per second gives `0.050 s`.

B runs at 3.0 GHz with a CPI of 2.0. Its CPU time is about `0.067 s`. A finishes this job sooner because it uses fewer cycles and that advantage outweighs B's higher frequency.

The lecture closes by asking what 1,024 processors could do when the parallel portion takes 90% of the original runtime. The serial tenth already sets a ceiling near 10×. Chapter 2 calculates the speedup when the parallel portion runs 1,024 times as fast. [Fall 2025 slides, pp. 26–27](../assets/materials/f25-ch01.pdf#page=26)

## Check your understanding

1. With the same instruction count and frequency, what happens to CPU time if average CPI rises from 1.2 to 1.8?
2. Name one constraint you would prioritize for a device that takes a temperature reading every minute and must run for a year on a battery.

??? note "Answers"

    1. It becomes `1.8 / 1.2 = 1.5` times as long. With the other factors fixed, CPU time grows in proportion to CPI.
    2. Energy per measurement cycle is a useful choice. Include the energy used while the device waits for the next reading.

## Reading order

- [History, design tradeoffs and performance](../assets/materials/f25-ch01.pdf) (28 pages · PDF · 31.1 MiB). [Download PDF](../assets/materials/f25-ch01.pdf){: download="" }. Pages 3–6 collect suggested readings; 7–19 cover history; 20–27 introduce design considerations, CPU time and Amdahl’s law.
- [Hennessy and Patterson](sources.md#hennessy-and-patterson), Chapter 1, develops quantitative design tradeoffs after this chapter and the next.

## Connection to the rest of the course

Keep the CPU-time relationship in mind while learning instructions. Return to it after [Chapter 5](chapter-05.md), where pipeline hazards give a concrete reason that extra parallelism does not always produce proportional speedup.

Original files retain historical dates and course instructions. Use them as archived learning materials; see [source notes](sources.md) and [known corrections](errata.md).

**Continue:** [Chapter 2: measuring computers](chapter-02.md)
