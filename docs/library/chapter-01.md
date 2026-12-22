# Chapter 1 · History, design tradeoffs and performance

Two computers run the same program on the same file. Both count the same number of uppercase `A` characters. Why might one finish sooner? You'll use the loop from Chapter 0 to compare two designs and calculate how much time a change can save. You can do the exercises on paper. [Chapter 0 character-counting loop](chapter-00.md#follow-one-loop-down-to-the-machine)

## What changed as computers evolved?

Charles Babbage designed the Difference Engine to calculate tables of numbers. Its method uses addition, which is easier to build with gears than multiplication or division. The design fits the job it needs to do. [Fall 2025 Difference Engine slide, p. 10](../assets/materials/f25-ch01.pdf#page=10) · [Computer History Museum on how the engine works](https://www.computerhistory.org/babbage/howitworks/)

Try the idea on a table of squares. The first three values are `1, 4, 9`. The gaps are `3` and `5`. If each new gap is 2 larger than the last, use addition to find the next two squares.

??? note "Check the next two squares"

    The next gaps are 7 and 9, so the next squares are `9 + 7 = 16` and `16 + 9 = 25`. Once you have the starting values, the repeated work is addition.

A **stored-program computer** can change jobs by loading different instructions into memory. The Manchester Baby ran a program from electronic memory in 1948. The lecture's Institute for Advanced Study computer shows how memory works alongside the control and arithmetic units. [Fall 2025 stored-program slides, pp. 13–14](../assets/materials/f25-ch01.pdf#page=13) · [University of Manchester on the Baby](https://www.manchester.ac.uk/about/news/university-celebrates-babys-65th-birthday)

Find those three parts on the earlier machine diagram and follow one turn of the character-counting loop. Memory holds the letters and the instructions. The control unit directs the steps of each instruction. The arithmetic unit adds one to the count when there is a match. [Fall 2024 machine diagram, p. 5](../assets/materials/f24-von-neumann.pdf#page=5)

The IBM System/360 family gives an example of changing the hardware while keeping the same rules for software. Models shared an **instruction set architecture (ISA)**, the rules for what machine instructions do. Customers could move compatible software to a larger model as their needs grew. The models could still take different amounts of time to run that software. [Fall 2025 System/360 slides, pp. 16–17](../assets/materials/f25-ch01.pdf#page=16) · [IBM's System/360 history](https://www.ibm.com/history/system-360)

The lecture's other examples show how available parts and the job at hand shaped what engineers built.

| Machine | What the design shows |
| --- | --- |
| [Leibniz's calculator, p. 9](../assets/materials/f25-ch01.pdf#page=9) | A mechanical calculator can perform all four basic arithmetic operations. [Computer History Museum on the calculator](https://www.computerhistory.org/revolution/calculators/1/49/198) |
| [Zuse Z1, p. 12](../assets/materials/f25-ch01.pdf#page=12) | Mechanical parts can follow a program. The machine was unreliable in use. [German Patent and Trade Mark Office on Zuse](https://www.dpma.de/en/explore/milestones/computer-pioneers/konrad-zuse) |
| [IBM 608, p. 15](../assets/materials/f25-ch01.pdf#page=15) | Transistor circuits can do the work of vacuum tubes in a calculator. [IEEE history of the IBM 608](https://ibm1401.computerhistory.org/IBM1401_IEEE_SSCS_Mag_Jan2010-100DPI.pdf#page=3) |
| [Intel 4004, p. 18](../assets/materials/f25-ch01.pdf#page=18) | A programmable processor can fit on one chip. [Intel on the 4004](https://www.intel.com/content/www/us/en/history/virtual-vault/articles/the-intel-4004.html) |

## What does your workload need?

A **workload** is the task you give the computer. Keep it fixed here by using the same character counter, file and target letter on both devices. Page 21 asks what the device must do, what you can measure and what limits it must meet. Both devices can return the correct count. Time and energy will help you choose between them. [Fall 2025 design criteria, p. 21](../assets/materials/f25-ch01.pdf#page=21)

For this exercise, each device counts the letters once a minute. The energy figures include the wait between runs. Suppose the battery version can use at most 5 millijoules (mJ) per minute. The desktop version must show the result within 80 milliseconds (ms). Which device would you pick for each version?

| Device | Time to show the result | Energy per minute |
| --- | --- | --- |
| A | 60 ms | 8 mJ |
| B | 90 ms | 4 mJ |

??? note "Check which limits each device meets"

    Pick B for battery power because it uses 4 mJ per minute. Pick A for the desktop version because it returns the count in 60 ms.

To explain why one design runs the count faster, start with the time the processor spends on the job. Chapter 2 will look at what you include when you time the entire run.

## Work out CPU time

**CPU time** measures how long the central processing unit (CPU) spends running the job. A **clock cycle** is one tick of the processor clock. The **clock rate** counts those ticks per second. At the slide's 3.0 gigahertz (GHz), there are 3 billion cycles per second. One cycle lasts about 0.33 nanoseconds. [Fall 2025 CPU time slide, p. 24](../assets/materials/f25-ch01.pdf#page=24)

The **instruction count** includes every instruction the processor executes. If a loop runs an instruction six times, count all six. **Cycles per instruction (CPI)** is the average number of cycles per instruction for the job. If four instructions take five cycles in total, the average is `5 / 4 = 1.25`.

Multiply the instruction count by average CPI to get the total cycles. Then divide by the number of cycles per second to get the time in seconds.

```text
Total cycles = instruction count × average CPI
CPU time = total cycles ÷ clock rate
```

In the 2024 lecture, the processor may spend several cycles fetching an instruction from memory. If a processor spends fewer cycles fetching the count loop's instructions, the loop can have a lower CPI. Rebuilding the program with a different compiler or for a different instruction set can also change how many instructions it runs. [Fall 2024 instruction fetch, p. 16](../assets/materials/f24-von-neumann.pdf#page=16) · [Fall 2025 CPU time takeaways, p. 25](../assets/materials/f25-ch01.pdf#page=25)

## Compare two processors on the same file { #check-your-understanding }

Both processors run the same compiled character counter on the same file. Assume each executes 100 million instructions. Try the comparison before opening the answer. This exercise adapts the first question from the Fall 2025 midterm.

| Processor | Clock rate | Average CPI for this run |
| --- | --- | --- |
| P | 1 GHz | 1.2 |
| Q | 2 GHz | 2.0 |

1. **Find total cycles.** Multiply 100 million by the average CPI for each processor.
2. **Compare CPU times.** Divide by the clock rate in cycles per second. Which processor spends less CPU time on the count?
3. **Change just the CPI.** Suppose Q averages 2.6 cycles per instruction. Keep the clock rate and instruction count the same. Which processor now spends less CPU time on the count?

??? note "Check the CPU times"

    P uses 120 million cycles. At 1 billion cycles per second, it takes `0.120 s` (120 ms). Q uses 200 million cycles. At 2 billion cycles per second, it takes `0.100 s` (100 ms). Q uses more cycles, and its shorter cycles give it the lower CPU time.

    At a CPI of 2.6, Q takes 130 ms. P still takes 120 ms, so it now uses less CPU time.

## See what a faster scan can save { #connection-to-the-rest-of-the-course }

The NVIDIA DGX example uses graphics processors for parts of deep-learning jobs that can run in parallel, or at the same time. The count has a part you can split too. Several workers could count letters in separate chunks and then add their totals. How much time can this save on the whole job? [Fall 2025 DGX example, p. 19](../assets/materials/f25-ch01.pdf#page=19) · [NVIDIA's DGX-1 announcement](https://nvidianews.nvidia.com/news/nvidia-launches-world-s-first-deep-learning-supercomputer)

Suppose the original run takes 100 ms. Scanning the chunks accounts for 90 ms, and the other 10 ms go to setup and combining results. If the scan becomes 10 times as fast, keep those 10 ms and assume there's no added overhead. How long does the whole job take? What would it take if the scan could finish instantly?

??? note "Check the whole job's time"

    The scan takes `90 / 10 = 9 ms`. Add the other 10 ms to get 19 ms for the whole job. Even a scan that takes zero time leaves 10 ms of work. The biggest possible speedup in this example is `100 / 10 = 10×`.

The final slide imagines the parallel part running 1,024 times as fast. Apply its 90% to the original **time** spent on that part. The other tenth still takes the same time. **Amdahl's law** puts this idea into a formula. In Chapter 2, you'll use that formula and learn how to compare real runs. [Fall 2025 Amdahl's law and parallelism, pp. 26–27](../assets/materials/f25-ch01.pdf#page=26) · [Chapter 2 whole-job speedup](chapter-02.md#estimate-the-whole-job-speedup)

## Reading order

- **Main lecture.** Use pages 8–19 for historical machines, page 21 for design criteria and pages 24–27 for CPU time and speedup. [Fall 2025 Chapter 1 slides](../assets/materials/f25-ch01.pdf) · [Download the Chapter 1 PDF](../assets/materials/f25-ch01.pdf){: download="" } (31.1 MiB)
- **Textbook.** For more practice with performance and design choices, read Chapter 1 of [Hennessy and Patterson](sources.md#hennessy-and-patterson) after Chapter 2.
- **Return to CPI later.** Chapter 5 shows where a processor can overlap work and where it has to wait. [Chapter 5 pipeline example](chapter-05.md#explain-why-a-pipeline-might-wait)

The slides retain their original course dates and classroom instructions. [Source notes](sources.md) · [Known corrections](errata.md)

**Continue with [Chapter 2 · Measuring computers](chapter-02.md).**
