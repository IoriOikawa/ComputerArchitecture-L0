# Chapter 9 · Why caches help

In Chapter 0, you saw that a processor can reuse a copy of the instructions for the `BANANA` loop. Now follow the loop's **data** reads. Even the first scan can benefit when the processor fetches several nearby bytes together. [Chapter 0 instruction cache](chapter-00.md#decide-which-question-you-are-answering)

## Keep useful blocks close to the processor

Main memory holds much more data than a small cache close to a processor core. Looking up a copy in the cache can take much less time than fetching it from farther away. A typical processor checks a small first-level cache (L1), then looks farther down the memory hierarchy if it needs to. The first level commonly has separate caches for instructions and data. This lesson follows one data cache and assumes each read finishes before the next one starts. [MIT Computation Structures on memory hierarchies and locality](https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c14/c14s1/)

<figure class="course-diagram">
  <ol class="course-flow">
    <li>CPU requests a byte</li>
    <li>L1 looks for the block that contains the byte</li>
    <li><strong>Hit.</strong> Return the byte. <br><strong>Miss.</strong> Fetch the block and return the byte.</li>
  </ol>
  <figcaption>On a miss, the fetched block stays in L1 so nearby bytes can hit on later reads.</figcaption>
</figure>

- **Temporal locality.** A program may soon use the same address again. The loop fetches the same small group of instructions many times.
- **Spatial locality.** A program may soon use nearby addresses. When the counter reads the first `B`, it will probably read the next `A` soon.

## Tell a hit from a miss

A **hit** means the cache already holds the requested block. A **miss** means the lookup fails and the cache has to get the block from the next level. Here every read miss fills a line with a copy of the whole block. A **block** is a group of consecutive memory bytes. A **cache line** is a place in the cache that can hold one block and information about which block it holds. [MIT cache lookup and fills](https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c14/c14s1/)

Imagine four cache lines, each holding four bytes. Put `B A N A N A \0` at byte addresses 0–6. The numbers below are small addresses for this exercise. In Chapter 5, the LC-3 counter used one word per character. The cache example uses the byte addresses of the C string.

| Read | What the cache does |
| --- | --- |
| Byte 0, the first `B` | Miss. Bring in bytes 0–3. |
| Byte 1, the first `A` | Hit. Byte 1 came in with its neighbor. |
| Byte 4, the second `N` | Miss on the first visit to bytes 4–7. Bring in that block. |
| Byte 6, the terminator | Hit once bytes 4–7 have arrived. The loop reads the zero before it stops. |

The model is **direct-mapped**. Each block has one possible line. Divide the byte address by 4 and round down to get the block number. The remainder of the block number divided by 4 selects the line. The quotient of that second division, rounded down, is the **tag**. A hit needs a filled line with the matching tag. [MIT direct-mapped cache example](https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c14/c14s1/)

Address 0 uses block 0, line 0, tag 0. Address 16 uses block 4, line 0, tag 1. Reading one can replace the other in line 0. This is a **conflict miss** on a later read of the displaced block, even if other lines are empty.

## Step through the cache

Predict the hits and misses for a cold cache. Step through the scan, then try alternating addresses 0 and 16. Look at the tag each time line 0 changes.

<div data-course-lab="cache">
  <p>Paper check: the scan has two misses, at 0 and 4, and five hits. Alternating 0 and 16 misses on every read. Reading 0 four times misses once, then hits three times.</p>
</div>

### Turn the trace into a time

Give every lookup one cycle and each miss an **extra** ten cycles. On a hit you spend one cycle. On a miss you spend eleven. The **average memory access time** in this model is `1 + miss fraction × 10` cycles. Try the formula for each access pattern in the exercise. [MIT worksheet on average memory access time](https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/e3780374f88b6201126fccda717635f7_caches_worksheet.pdf#page=1)

??? note "Check the average time"

    The scan takes `7 + 2 × 10 = 27` cycles for seven reads, or about 3.86 cycles per read. Alternating the addresses costs 11 cycles per read. Reading just address 0 four times costs `(4 + 10) / 4 = 3.50` cycles per read.

A **set-associative** cache gives a block several candidate lines in its set. That can let blocks 0 and 4 share the cache without evicting one another. Real caches also make choices about writes and replacement. Start by separating the access pattern, the time for a hit and the extra time for a miss. [Hennessy and Patterson, Chapter 2 and Appendix B](sources.md#hennessy-and-patterson)

The addresses in the trace came from load instructions. Next, compare how Arm and RISC-V write those instructions, then give several characters to GPU threads at once. [Continue to Chapter 10 · Arm, RISC-V and GPUs](isa-parallelism.md)
