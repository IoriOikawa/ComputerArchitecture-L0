# Chapter 2 · Measuring computers

Pick a metric that answers the question you care about, compare equal work, and estimate how much a local improvement can help the whole job.

**Before you begin** Use the CPU-time equation from [Chapter 1](chapter-01.md).

## Measure one job or a stream of jobs

| Metric | What to record |
| --- | --- |
| Elapsed time, or latency for one job | Seconds from the start to the completion of the job, including waits |
| CPU time | Time spent running on the processor for the work you measure |
| Throughput | Completed units of work divided by elapsed time during the measurement |

A worker that completes a file in two seconds handles 0.5 files per second when it processes one at a time. Four independent workers doing that same job can complete four files in two seconds if they do not compete for resources. Each file still takes two seconds. Higher throughput may help a batch while leaving each job's latency unchanged.

Instructions per second and floating-point operations per second describe rates of particular operations. A program executing 100 million instructions in one second has a rate of 100 MIPS (millions of instructions per second). Another program doing the same job in 0.75 seconds with 60 million instructions has a rate of 80 MIPS and finishes sooner. Use time per job when comparing those two implementations.

The lecture makes this concrete with video processing. A direct matrix calculation of a Fourier transform takes work proportional to `n²` for `n` samples. A fast Fourier transform (FFT) can do it with work proportional to `n log n`. If both approaches produce the required frames, compare frames per second. Millions of floating-point operations per second (MFLOPS) describe the arithmetic rate along the way. [Fall 2025 slides, pp. 12–16](../assets/materials/f25-ch02.pdf#page=12)

## Design a fair benchmark

A **benchmark** defines the task, the input and what you measure. A suite includes several benchmarks to give you a wider view of how a system performs.

1. **Fix the input.** For a character count, use the same file and target letter. Confirm the reported counts agree.
2. **Record the setup.** Include the machine, compiler options, number of workers and whether the timer includes reading the file.
3. **Repeat the measurement.** For runs of 9, 10 and 15 milliseconds on one configuration, the median is 10 milliseconds. Keep the observed variation as well as the median.
4. **Name the baseline.** If a second configuration has a median of 8 milliseconds, its speedup relative to the first is `10 / 8 = 1.25×` for that workload.

Scheduling, cache state and file I/O can all affect elapsed time. If two runs differ, vary one condition at a time to investigate. For a published example of how a suite controls inputs, build settings and reporting, see the [SPEC CPU 2017 run and reporting rules](https://www.spec.org/cpu2017/Docs/runrules.html).

### Read the baseline and the peak rate

In the lecture's timing example, A takes 10 seconds and B takes 15. With B as the reference, A's normalized time is `10 / 15 ≈ 0.67`. A's speedup is the reciprocal, `15 / 10 = 1.5×`. State which ratio you are reporting. [Fall 2025 slides, pp. 21–24](../assets/materials/f25-ch02.pdf#page=21)

The i860 example starts at a theoretical peak of 80 MFLOPS, based on 40 million cycles per second and up to two operations per cycle. One measured routine reached 15 MFLOPS, about 19% of peak. Another reached 3.2, or 4%. The measured rate belongs to the routine and test conditions. The peak is a ceiling under the stated assumptions. [Fall 2025 slide, p. 25](../assets/materials/f25-ch02.pdf#page=25)

## Estimate the whole-job speedup

**Amdahl's law** starts from the original time. Let `f` be the fraction of that time spent in the part you improve and `s` be the speedup of that part. The calculation assumes the rest of the job takes the same time and the change adds no overhead.

```text
new time / old time = (1 − f) + f / s
whole-job speedup   = 1 / ((1 − f) + f / s)
```

Suppose scanning takes 80 ms of a 100 ms job and setup takes the other 20 ms. Making the scan eight times as fast cuts it to 10 ms, for a new total of 30 ms. The whole job speeds up by about 3.33×. Even if scanning cost nothing, the 20 ms setup would limit the speedup to 5×. Splitting work among processors can also add coordination and waiting, so treat an overhead-free calculation as an estimate.

Use the slide's parallelism example with `f = 0.90` and `s = 1024`. The whole-job speedup is `1 / (0.10 + 0.90 / 1024) ≈ 9.91×`, assuming the parallel portion really accelerates by 1,024×. Use the definitions under the formula on page 18. Here `f` measures the fraction of original **time** improved and `s` is that part's speedup factor. [Fall 2025 slides, pp. 17–19](../assets/materials/f25-ch02.pdf#page=17) · [Notation note](errata.md#amdahls-law-notation)

## Check your understanding

1. A program spends 70 ms reading a file and 30 ms processing it. If processing becomes three times as fast, what are the new time and speedup?
2. A batch finishes twice as many jobs per second after you add workers. What should you measure to find out whether one request now finishes sooner?
3. In the lecture's 90% parallel example, what is the speedup if that portion runs ten times as fast?

??? note "Answers"

    1. The new time is `70 + 30 / 3 = 80 ms`. The original 100 ms divided by 80 ms gives a speedup of 1.25×.
    2. Measure elapsed time per request. The throughput figure alone gives no time for an individual request.
    3. The job takes `0.10 + 0.90 / 10 = 0.19` of its original time. The speedup is about 5.26×.

## Reading order

- [Measuring computers](../assets/materials/f25-ch02.pdf) (36 pages · PDF · 18.5 MiB). [Download PDF](../assets/materials/f25-ch02.pdf){: download="" }. Pages 8–27 cover performance measurement; 29–36 introduce binary data and historical machine examples.
- [Hennessy and Patterson](sources.md#hennessy-and-patterson), Chapter 1, expands on performance measurements and quantitative design.

## Bridge to LC-3

The lecture asks where a letter such as `a` is stored. A character code such as ASCII gives it a bit pattern. The storage technology determines how the machine holds that pattern. The PDP-8 reference card at the end makes a similar point about instructions. The control hardware interprets an instruction's bit fields to select what to do. [Fall 2025 opening question, p. 4](../assets/materials/f25-ch02.pdf#page=4) · [Fall 2025 slides, pp. 29–36](../assets/materials/f25-ch02.pdf#page=29)

In the [foundations bridge](foundations.md), use the earlier lectures and exercises to decide what those bits represent and how circuits store them.

Original files retain historical dates and course instructions. Use them as archived learning materials; see [source notes](sources.md) and [known corrections](errata.md).

**Continue:** [Foundations: data representation and digital logic](foundations.md)
