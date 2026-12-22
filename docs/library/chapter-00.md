# Chapter 0 · Why computer architecture?

Computer architecture helps you explain what a program asks a machine to do and why the same task can run differently on different machines. This course starts from programs you already know how to read.

**Before you begin** Know what variables, loops and functions do in any language. By the end of this chapter, you can describe what a machine needs to execute a small loop.

## Find the hardware and software boundary

The course diagram puts the instruction set architecture (ISA) between software and the machine that runs it. Applications and operating systems use instructions, and compilers translate source programs for a target. Below the boundary, the datapath moves and computes values while the control logic chooses what it does at each step. [Fall 2025 slides, pp. 10–12](../assets/materials/f25-ch00.pdf#page=10)

The lecture illustrates the boundary with an addition that reads two registers and writes their sum into a third. The **opcode** says which operation to perform. The **operands** identify the values or locations involved. In Chapter 3 you will use actual LC-3 bit fields to decode one of these additions. [Fall 2025 slide, p. 12](../assets/materials/f25-ch00.pdf#page=12)

The next diagram shows the C version of Hello World translated to x86 assembly. The instruction names in that output belong to the compiler's target. Chapter 7 lets you generate assembly and inspect it yourself. [Fall 2025 slides, pp. 15–18](../assets/materials/f25-ch00.pdf#page=15)

## Follow one loop down to the machine

Suppose you want to count the letter A in BANANA. A program could express the idea like this.

```text
count = 0
for each character in "BANANA":
    if the character is 'A':
        count = count + 1
```

The loop gives you three questions to ask about the machine. Where is the current character stored? Where is the count kept? What tells the processor to repeat the loop or move on?

| Level | What you look at |
| --- | --- |
| Source program | The loop, comparison and variable called `count` |
| Instruction set architecture (ISA) | The operations software can ask for, such as loading a value, adding and branching |
| Processor implementation | The registers, control logic and other hardware that carry out those operations |

An **ISA** specifies the instructions and their effect on the machine state visible to a program. For example, the Little Computer 3 (LC-3) specifies what `ADD` does to its destination register. Assembly names the operations and registers. Machine code encodes those choices as bits for the processor.

## Decide which question you are answering

For a **correctness** question, work out the intended state after a step. After processing B, A and N, the count should be 1. If a program gives 2 at that point, find the first step where its state disagrees with your prediction.

The lecture starts with programming under constraints. For a **performance** question, name the task and its constraint. Counting a short message is a different workload from scanning a large file. You might care about the time to finish one file, or how many files you can process per minute. [Fall 2025 slides, pp. 2–5](../assets/materials/f25-ch00.pdf#page=2)

This course returns to the same problem at several levels. You will trace it in LC-3, a small teaching computer, and then write it in C. By the time you reach pointers, you will be able to explain how both versions find the next character.

## Check your understanding

1. After the loop sees B, A, N and A, what is the count? When does it next change?
2. Two processors implement the same ISA. Can they run the same compatible machine instructions at different speeds?
3. The opening quiz asks about an instruction cache. Why might it help when the processor returns to the top of this loop?

??? note "Answers"

    1. The count is 2. The next N leaves it at 2 and the final A raises it to 3.
    2. Yes. The ISA fixes what instructions do. The implementations can spend different amounts of time carrying them out. A complete binary also needs a compatible execution environment.
    3. An instruction cache keeps copies of instructions close to the processor. A repeated loop can fetch its instructions from the cache while those copies are still there. [Fall 2025 slides, pp. 23–24](../assets/materials/f25-ch00.pdf#page=23)

## Reading order

- [Why computer architecture?](../assets/materials/f25-ch00.pdf) (24 pages · PDF · 402 KiB). [Download PDF](../assets/materials/f25-ch00.pdf){: download="" }. Read pages 1–5 for motivation, 8–18 for the hardware and software interface, and 23–24 for the technical questions in the opening quiz.
- [Patt and Patel](sources.md#patt-and-patel), Chapter 1, is a second introduction to levels of abstraction. The 2024 course develops the same idea through its [stored-program machine lecture](../assets/materials/f24-von-neumann.pdf#page=4), which we revisit in Chapter 3.

Original files retain historical dates and course instructions. Use them as archived learning materials; see [source notes](sources.md) and [known corrections](errata.md).

**Continue:** [Chapter 1: history and performance](chapter-01.md)
