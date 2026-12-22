# Chapter 2 · Measuring computers

In Chapter 1, you compared the CPU time of two processors running the same character counter. This time you'll run two versions of that counter on your own machine. You'll measure each scan, then work out how much a faster scan can save when the program also has to read a file. [Chapter 1 CPU time exercise](chapter-01.md#check-your-understanding)

## Measure one job or a stream of jobs

Start the timer when you ask the program to count a file. Stop when you get the result. The time you waited is **elapsed time**. For a single request, that same time is also called **latency**. [Fall 2025 absolute time, p. 21](../assets/materials/f25-ch02.pdf#page=21)

| Measure | Question it answers for the counter | Unit |
| --- | --- | --- |
| Elapsed time | How long did I wait for the count? This includes time spent waiting for the file. | Seconds per result |
| CPU time | How long did the processor spend running the program? Count the time the processor was doing work for it. | Seconds of processor time |
| Throughput | How many files did the system finish in the time I watched? | Files per second |

Suppose one worker takes 2 seconds to finish a file and uses 0.5 seconds of CPU time. Now four workers start together, each with its own file. Assume all four can work at once and each still finishes in 2 seconds. What is the throughput with one worker and with four? How long does someone waiting for a single file wait in either case? [Fall 2025 throughput examples, p. 13](../assets/materials/f25-ch02.pdf#page=13)

??? note "Check the batch numbers"

    One worker completes `1 / 2 = 0.5` files per second. Four complete `4 / 2 = 2` files per second. Each file still takes 2 seconds from start to result. The 0.5 seconds of CPU time describes processor use for the single-worker run.

The lecture's video example compares two ways to process the same frames. The methods can do different amounts of arithmetic per frame. Frames per second tells you how much video gets done. For our batch of equal-size files, files per second serves the same purpose. [Fall 2025 video processing, pp. 14–15](../assets/materials/f25-ch02.pdf#page=14)

Now compare two ways to do one count. You'll use both clocks to see how long it took and how much processor time it used.

## Design a fair benchmark

A **benchmark** specifies the job, the input and what you measure. The 2024 assembly example counts matches for one character in a file. Here we'll count the uppercase `A` in the same text two ways. Version A is the loop you traced in Chapter 0. Version B asks Python's `count` method to do the scan. [Fall 2024 character-count exercise, p. 16](../assets/materials/f24-assembly.pdf#page=16) · [Fall 2025 benchmark suites, p. 16](../assets/materials/f25-ch02.pdf#page=16)

1. **Fix the input and check the result.** Both versions scan `BANANA` repeated one million times. Each `BANANA` has three uppercase `A` characters, so both counts should be 3,000,000.
2. **Time the same part.** Make the text before starting the timers. Measure one complete scan at a time on the same machine, using the same Python version. Record the machine and Python version with your results.
3. **Repeat and alternate.** Try each version once before timing. Then make five timed runs of each version, alternating which one goes first.

Save the code as `benchmark_count.py` and run it in your Python editor or with `python3 benchmark_count.py` in a terminal. If you prefer to work on paper, use the [practice measurements](#practice-with-a-set-of-measurements) below.

```python
from statistics import median
from time import perf_counter, process_time


def count_with_loop(text):
    count = 0
    for letter in text:
        if letter == "A":
            count += 1
    return count


def count_with_builtin(text):
    return text.count("A")


text = "BANANA" * 1_000_000
expected = 3_000_000
versions = (("A", count_with_loop), ("B", count_with_builtin))
samples = {"A": [], "B": []}

for _, count_letters in versions:
    if count_letters(text) != expected:
        raise ValueError("Wrong count")

for run in range(5):
    order = versions if run % 2 == 0 else versions[::-1]
    for name, count_letters in order:
        start_elapsed = perf_counter()
        start_cpu = process_time()
        count = count_letters(text)
        cpu_ms = (process_time() - start_cpu) * 1000
        elapsed_ms = (perf_counter() - start_elapsed) * 1000

        if count != expected:
            raise ValueError(f"{name} returned {count}, expected {expected}")
        samples[name].append((elapsed_ms, cpu_ms))
        print(f"{name} run {run + 1}  elapsed {elapsed_ms:.2f} ms  "
              f"CPU {cpu_ms:.2f} ms")

for name, runs in samples.items():
    elapsed_times, cpu_times = zip(*runs)
    print(f"{name} median  elapsed {median(elapsed_times):.2f} ms  "
          f"CPU {median(cpu_times):.2f} ms")
```

`perf_counter()` measures elapsed time between two readings. `process_time()` counts time the CPU spends running the program and handling its requests to the operating system. Time while the program is paused and waiting is outside that CPU total. Both timers report seconds. The code multiplies by 1,000 to show milliseconds (ms). [Python timing functions](https://docs.python.org/3/library/time.html#time.perf_counter)

Compare the middle value, or **median**, for each version. With five readings, sort them and take the third. Keep the individual readings too. The operating system may pause your program to run other work, so elapsed times can vary even on the same input. [Fall 2025 sources of timing variation, p. 24](../assets/materials/f25-ch02.pdf#page=24) · [Python median](https://docs.python.org/3/library/statistics.html#statistics.median)

The two clocks may give similar readings here because the scan starts with its input already in memory. If the task includes a file read, waiting for the data can add to the elapsed time.

To estimate this scan's **throughput**, divide the 6 million input characters by the median elapsed time in seconds. Use the length of the input because the job scans every character. The result describes the scan you timed.

These measurements start with the text already in memory and stop when the scan returns the count. If the question is how long a user waits for the count of a file, start both timers before opening the file. Use the same file-reading steps for both versions.

## Compare times against a baseline

### Practice with a set of measurements

Use the five sample elapsed times below or substitute your own. Use version A as the **baseline**, the run you compare against. Find the median for each version. Divide B's median by A's to get B's **normalized time**. Reverse the ratio to get B's **speedup**. [Fall 2025 relative time, p. 22](../assets/materials/f25-ch02.pdf#page=22)

| Version | Five elapsed times (ms) |
| --- | --- |
| A | 90, 87, 92, 89, 98 |
| B | 9, 8, 9, 10, 9 |

??? note "Check the medians and ratios"

    A's median is 90 ms. B's is 9 ms. B takes `9 / 90 = 0.10` of A's time, giving a speedup of `90 / 9 = 10×` for this scan. With 6 million characters in 0.009 seconds, B scans about 667 million characters per second in this example.

    On page 22, machine A takes 10 seconds and machine B takes 15. Using B as the baseline gives A a normalized time of `10 / 15 ≈ 0.67` and a speedup of `15 / 10 = 1.5×`.

The i860 example shows why a measured rate belongs to a particular task. The chip's theoretical peak is 80 million floating-point operations per second (MFLOPS). The fastest routine in the slide's table reached 15 MFLOPS, about 19% of that peak. Report the time you saw on your input and include the setup. [Fall 2025 peak and measured rates, p. 25](../assets/materials/f25-ch02.pdf#page=25)

??? note "Repeat the comparison with the 2024 bit-counting exercise"

    The old exercise counts the `1` bits in a 16-bit value. For a Python version, keep its example `0001001101110000` as text. Repeat it one million times in place of `BANANA` and change both search targets to `"1"`. Each pattern has six `1`s, so set `expected` to `6_000_000`. Run the same comparison. Divide one million by each median elapsed time in seconds to report patterns scanned per second. [Fall 2024 homework 4, question 1](../assets/materials/f24-hw4.pdf#page=1)

## Estimate the whole-job speedup

Now put the scan back inside a file job. Suppose the original run takes 100 ms of elapsed time. Reading the file takes 70 ms and scanning it takes 30 ms. These are practice numbers. Assume the steps run one after another and reading still takes 70 ms after the change.

| Part of the job | Original time | After a 3× faster scan |
| --- | --- | --- |
| Read the file | 70 ms | 70 ms |
| Scan for matches | 30 ms | Work out `30 / 3` |

**Amdahl's law** tells you how much a faster part helps the whole job. Let `f` be the fraction of the original time spent in the part you speed up. Let `s` be that part's speedup. The other fraction, `1 − f`, keeps its original time. Use the definitions beneath the formula on page 18. [Fall 2025 Amdahl's law, p. 18](../assets/materials/f25-ch02.pdf#page=18) · [Notation correction](errata.md#amdahls-law-notation)

```text
New time / original time = (1 − f) + f / s
Whole-job speedup = original time / new time
```

### Try the calculation { #check-your-understanding }

1. **Speed up the scan.** Use the 70 ms read and 30 ms scan above. What are the new elapsed time and the whole-job speedup if the scan becomes three times as fast?
2. **Use your scan result.** Use your measured elapsed-time speedup as `s`, or use 10 from the sample measurements. Apply it to the same 100 ms file job. What is the predicted whole-job speedup? What is the limit if the scan takes no time?
3. **Try the slide's 1,024 case.** Give the part you can speed up 90 ms of an original 100 ms run. If it runs 1,024 times as fast, how much time does the whole job take? [Fall 2025 parallelism example, p. 19](../assets/materials/f25-ch02.pdf#page=19)

??? note "Check the whole-job calculations"

    1. Here `f = 0.30` and `s = 3`. Reading still takes 70 ms. The scan takes `30 / 3 = 10 ms`. The new time is 80 ms and the speedup is `100 / 80 = 1.25×`.
    2. With `s = 10`, the new time is `70 + 30 / 10 = 73 ms`. The speedup is about 1.37×. An instant scan would still leave the 70 ms read, so the limit is `100 / 70 ≈ 1.43×`.
    3. The new time is `10 + 90 / 1024 ≈ 10.09 ms`, a speedup of about 9.91×. This assumes the faster part really achieves that speed and adds no time for coordinating the workers.

To predict the speedup for a real file job, measure how long it spends reading and scanning before the change. Then time the whole job after the change and compare that result with your prediction.

### Try Amdahl’s law in the browser

The sliders start at the file example above. Set the part you speed up to 90%, then move its speedup from 3× to 20×. How much time is still spent on the other part?

<div data-course-lab="amdahl">
  <p>Paper check: at 30% and 3×, the total is 70 + 10 = 80 ms. At 90% and 20×, it is 10 + 4.5 = 14.5 ms.</p>
</div>

## Where does a character live? { #bridge-to-lc-3 }

The lecture opens by asking where the letter `a` is stored. The 2024 character-code slide gives a bit pattern for uppercase `A`. In an ASCII file, the program reads that pattern and can compare it with the pattern for its target. The lecture's PDP-8 reference card shows that bit patterns also give the processor instructions. You'll read both kinds of patterns in Foundations. [Fall 2025 opening question, p. 4](../assets/materials/f25-ch02.pdf#page=4) · [Fall 2024 character codes, p. 4](../assets/materials/f24-representation-3.pdf#page=4) · [PDP-8 reference card, p. 36](../assets/materials/f25-ch02.pdf#page=36)

## Reading order

- **Main lecture.** Use pages 10–16 for CPU time and rates, pages 18–19 for Amdahl's law, and pages 21–25 for comparing times. [Fall 2025 Chapter 2 slides](../assets/materials/f25-ch02.pdf) · [Download the Chapter 2 PDF](../assets/materials/f25-ch02.pdf){: download="" } (18.5 MiB)
- **Benchmark rules.** The lecture presents SPEC JVM2008 as an example of a benchmark suite, a collection of tests. Look at the CPU 2017 rules for an example of how a suite specifies builds, runs and result reporting. [Fall 2025 benchmark suite slide, p. 16](../assets/materials/f25-ch02.pdf#page=16) · [SPEC CPU 2017 run and reporting rules](https://www.spec.org/cpu2017/Docs/runrules.html)
- **Textbook.** Chapter 1 of [Hennessy and Patterson](sources.md#hennessy-and-patterson) goes further into measuring and comparing performance.

The slides retain their original course dates and classroom instructions. [Source notes](sources.md) · [Known corrections](errata.md)

**Continue with [Foundations · Bits, logic and machine state](foundations.md).**
