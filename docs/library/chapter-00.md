# Chapter 0 · Why computer architecture?

Computer architecture helps you explain what a program asks a machine to do and why the same task can run differently on different machines. This course starts from programs you already know how to read.

**Before you begin** Know what variables, loops and functions do in any language. By the end of this chapter, you can describe what a machine needs to execute a small loop.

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

An **ISA** specifies the instructions and their effect on the machine state visible to a program. For example, LC-3 specifies what `ADD` does to its destination register. An implementation may use a different design to carry out that instruction as long as it produces the specified result. Assembly names the operations and registers. Machine code encodes those choices as bits for the processor.

## Decide which question you are answering

For a **correctness** question, work out the intended state after a step. After processing B, A and N, the count should be 1. If a program gives 2 at that point, find the first step where its state disagrees with your prediction.

For a **performance** question, name the task and the constraint. Counting a short message is a different workload from scanning a large file. You might care about the time to finish one file, or how many files you can process per minute.

This course returns to the same problem at several levels. You will trace it in LC-3, a small teaching computer, and then write it in C. By the time you reach pointers, you will be able to explain how both versions find the next character.

## Check your understanding

1. After the loop sees B, A, N and A, what is the count? When does it next change?
2. Two processors implement the same ISA. Can they run the same compatible machine instructions at different speeds?

??? note "Answers"

    1. The count is 2. The next N leaves it at 2 and the final A raises it to 3.
    2. Yes. The ISA fixes what instructions do. The implementations can spend different amounts of time carrying them out. A complete binary also needs a compatible execution environment.

## Reading order

- [Why computer architecture?](../assets/materials/f25-ch00.pdf) (24 pages · PDF · 402 KiB). [Download PDF](../assets/materials/f25-ch00.pdf){: download="" }. Read pages 1–5 for motivation, 8–18 for scope and the hardware/software interface. Pages 6–7 and 19–24 contain historical course arrangements and assessment material.
- [Patt and Patel](sources.md#patt-and-patel), Chapter 1, is a second introduction to levels of abstraction. The 2024 course develops the same idea through its [stored-program machine lecture](../assets/materials/f24-von-neumann.pdf#page=4), which we revisit in Chapter 3.

Original files retain historical dates and course instructions. Use them as archived learning materials; see [source notes](sources.md) and [known corrections](errata.md).

**Continue:** [Chapter 1: history and performance](chapter-01.md)
