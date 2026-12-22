# Chapter 9 · Why caches help

When the C counter scans `BANANA`, it reads one byte at a time. A cache can bring in several bytes at once, so even a byte you read for the first time can hit. Predict the hits on paper, replay the same reads on two caches, then work out how long each run takes. [Chapter 8 pointer walk](chapter-08.md#walk-within-an-array)

## Keep useful blocks close to the processor

A small cache close to the processor can return data faster than main memory. The processor checks its first-level cache (L1) and looks farther down the memory hierarchy on a miss. L1 often has separate caches for instructions and data. Here you'll follow one data cache and let each read finish before the next one starts. [MIT Computation Structures on memory hierarchies and locality](https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c14/c14s1/)

<figure class="course-diagram">
  <ol class="course-flow">
    <li>CPU requests a byte</li>
    <li>L1 looks for the block that contains the byte</li>
    <li><strong>Hit.</strong> Return the byte. <br><strong>Miss.</strong> Fetch the block and return the byte.</li>
  </ol>
  <figcaption>On a miss, the fetched block stays in L1 so nearby bytes can hit on later reads.</figcaption>
</figure>

- **Temporal locality.** A program may soon use the same address again. The counter fetches the same loop instructions on each turn. [Chapter 0 instruction cache](chapter-00.md#decide-which-question-you-are-answering)
- **Spatial locality.** A program may soon use nearby addresses. After reading the first `B`, the counter reads the `A` in the next byte.

## Tell a hit from a miss

A **block** is a group of consecutive bytes. A **cache line** is a place that can hold a copy of one block. A read **hits** if the cache already holds the block. On a **miss**, this cache fetches the whole block and saves a copy in a line. [MIT cache lookup and fills](https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c14/c14s1/)

Here a block holds four bytes. Block 0 holds addresses 0–3, block 1 holds 4–7, and block 4 holds 16–19. Put `B A N A N A \0` at addresses 0–6. These are toy byte addresses for the C string. In Chapter 5, the LC-3 counter used one word per character.

Start with an empty cache. Reading byte 0 misses and brings in all of block 0. Reading byte 1 then hits because it came in with byte 0. The same idea applies when the counter moves to block 1.

### Find where a block can go

A **set** is the group of lines the cache checks for a block. Each line in a set is called a **way**. Both caches in this lesson have four lines and hold up to 16 bytes of data. The number of ways tells you how those lines are grouped.

| Cache | Sets | Ways per set |
| --- | --- | --- |
| Direct-mapped | 4 | 1 |
| Two-way set-associative | 2 | 2 |

Divide the byte address by 4 and keep the whole-number part to get the block number. Then divide the block number by the number of sets. The remainder is the set number, and the whole-number part is the **tag**. Inside that set, the tag identifies which block a line holds. [MIT cache placement and associativity](https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c14/c14s1/)

| Address | Block | Direct-mapped | Two-way |
| --- | --- | --- | --- |
| 0 | 0 | Set 0, tag 0 | Set 0, tag 0 |
| 4 | 1 | Set 1, tag 0 | Set 1, tag 0 |
| 16 | 4 | Set 0, tag 1 | Set 0, tag 2 |

Addresses 0 and 16 both send you to set 0. In the direct-mapped cache, a new block takes that set's only line, even if other sets are empty. In the two-way cache, look for an empty way in the chosen set first. If both ways are full, this model replaces the block in that set whose last read was longest ago. This rule is called **least recently used (LRU)**. [MIT cache replacement policies](https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c14/c14s1/)

## Predict the hits on paper

Start both caches empty for each table. On every read, find the set and check the tag against the blocks you have put there. Record a hit or miss, then update your sketch of the cache.

### Scan the string

Fill in the remaining rows. Include the terminating zero because the loop reads it before stopping.

| Byte address | Value | Direct-mapped | Two-way |
| --- | --- | --- | --- |
| 0 | B | Miss | Miss |
| 1 | A | Hit | Hit |
| 2 | N | ? | ? |
| 3 | A | ? | ? |
| 4 | N | ? | ? |
| 5 | A | ? | ? |
| 6 | `\0` | ? | ? |

### Alternate between 0 and 16

Clear both caches. For each read, write the result and the block or blocks in set 0 afterward. Pay special attention to read 3, when you ask for byte 0 again.

| Read | Address | Direct-mapped result and set 0 | Two-way result and set 0 |
| --- | --- | --- | --- |
| 1 | 0 | Miss, block 0 | Miss, block 0 |
| 2 | 16 | ? | ? |
| 3 | 0 | ? | ? |
| 4 | 16 | ? | ? |
| 5 | 0 | ? | ? |
| 6 | 16 | ? | ? |

## Step through the cache

Choose **Scan BANANA and its final zero**, then use **Read next byte** to send each address to both caches. Compare the results with your paper trace. Switch to **Alternate addresses 0 and 16** to start fresh. Pause after the second and third reads. Which block gets evicted, and which cache can still find it?

<div data-course-lab="cache">
  <noscript><p>Use the two paper traces above. Open the answers below after working through each read.</p></noscript>
</div>

??? note "Check the two traces"

    | Trace | Direct-mapped | Two-way |
    | --- | --- | --- |
    | Scan 0 through 6 | M H H H M H H | M H H H M H H |
    | Alternate 0 and 16 | M M M M M M | M M H H H H |

    In the scan, bytes 0 and 4 each bring in a block. The other reads use bytes that arrived with those blocks.

    In the alternating trace, both caches miss on the first read of each block. On the third read, the direct-mapped cache misses again because block 4 took block 0's only line. That's a **conflict miss**. The cache has room for four blocks in all, but each of these blocks maps to the same line. In the two-way cache, both blocks stay in set 0, one in each way.

## Turn the trace into a time

Give both caches the same cost for each lookup. A hit takes 1 cycle. A miss takes that cycle plus 10 more to fetch the block, for 11 cycles in all. [MIT worksheet on average memory access time](https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/e3780374f88b6201126fccda717635f7_caches_worksheet.pdf#page=1)

1. **Count the hits and misses.** Use one completed trace for one cache.
2. **Find the hit rate.** Divide hits by total reads. Multiply by 100 to get a percentage.
3. **Find the average access time.** Add one cycle per read and ten extra cycles per miss. Divide that total by the number of reads. The same calculation is `1 + 10 × (misses ÷ reads)`.

For each paper trace, calculate both numbers for each cache before opening the answer. Which trace benefits from the second way? For another check, run **Read address 0 four times** and do the same math.

??? note "Check your calculations"

    | Trace | Cache | Hit rate | Average cycles per read |
    | --- | --- | --- | --- |
    | Scan the string | Both | 5 ÷ 7 ≈ 71.4% | (7 + 2 × 10) ÷ 7 ≈ 3.86 |
    | Alternate 0 and 16 | Direct-mapped | 0 ÷ 6 = 0% | (6 + 6 × 10) ÷ 6 = 11 |
    | Alternate 0 and 16 | Two-way | 4 ÷ 6 ≈ 66.7% | (6 + 2 × 10) ÷ 6 ≈ 4.33 |
    | Read only 0 | Both | 3 ÷ 4 = 75% | (4 + 1 × 10) ÷ 4 = 3.50 |

The second way helps the alternating trace because it keeps both blocks available. For the string scan, each block already has its own set. Real caches can take different amounts of time to check for a hit. Use both the lookup time and the miss rate when you compare them. [Hennessy and Patterson, Chapter 2 and Appendix B](sources.md#hennessy-and-patterson)

??? note "Try a third block in set 0"

    [Return to the exercise](#step-through-the-cache) and choose **Read 0, 16, 0, 32, 16**. Address 32 uses block 8 and also goes to set 0. After the second read of 0, predict which block the two-way cache will evict when address 32 arrives. Then check what happens on the final read of 16.

The addresses in the trace came from load instructions. Next, compare how Arm and RISC-V write those instructions, then give several characters to GPU threads at once. [Continue to Chapter 10 · Arm, RISC-V and GPUs](isa-parallelism.md)
