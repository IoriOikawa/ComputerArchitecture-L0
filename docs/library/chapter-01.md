# Chapter 1 · History, design tradeoffs and performance

Follow the changes that made computers smaller and more practical, then compare two processors on the same workload.

**Before you begin** Read [Chapter 0](chapter-00.md) for the distinction between an instruction set and its implementation.

## What changed as computers evolved?

Treat the generations in the Fall 2025 lecture as a way to organize overlapping changes in technology. The useful question is what each change made easier.

| Change | What it enabled |
| --- | --- |
| Mechanical calculation | Machines could carry out repetitive calculations with moving parts. |
| Electronic switching with vacuum tubes | Electronic circuits could switch faster than purely mechanical parts. |
| Transistors and integrated circuits | Designers could combine more switches in less space and reduce power and heat. |
| Large-scale integration | A processor could fit on a chip. Designers could put computing inside all kinds of devices. |

One change was about organization. A **stored-program computer** keeps instructions in memory so the processor can fetch and execute them. The Manchester Baby's 1948 run is an early example. Its designers used a short program to test an electronic memory. Changing the program changes the instructions the processor fetches. The earlier von Neumann lecture follows that process from memory to the processor. [Fall 2024 stored-program lecture](../assets/materials/f24-von-neumann.pdf#page=4) · [Computer History Museum timeline](https://www.computerhistory.org/timeline/computers/)

## What does your workload need?

Your design choices depend on the work. A battery-powered sensor needs to record readings on a limited energy budget. A shared service might need to handle many requests at once. A personal computer may need compatibility with software users already run.

Compare designs using a **workload**, a defined program and input or a defined set of tasks. For a fixed job, CPU time is the time the processor spends executing the work being measured. Chapter 2 adds elapsed time and throughput, which answer different questions.

## Work out CPU time

A clock cycle is one tick of the processor clock. Clock rate is the number of cycles per second. **Average cycles per instruction (CPI)** is the number of cycles spent on the measured work divided by the number of instructions executed. Count repeated executions of a loop instruction each time it runs.

```text
CPU time = instruction count × average CPI ÷ clock rate
         = instructions × (cycles / instruction) ÷ (cycles / second)
```

Suppose two processors execute 100 million instructions for the same job at fixed rates in this example. A runs at 2.4 GHz (2.4 billion cycles per second) with an average CPI of 1.2. Its CPU time is `120 million cycles / 2.4 billion cycles per second = 0.050 s`.

B runs at 3.0 GHz with a CPI of 2.0. Its CPU time is about `0.067 s`. A finishes this job sooner because it uses fewer cycles and that advantage outweighs B's higher frequency.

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
