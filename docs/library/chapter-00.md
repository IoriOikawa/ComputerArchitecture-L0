# Chapter 0 · Why computer architecture?

A few lines can print `Hello World!` or count the A's in `BANANA`. What does the processor actually do when you run them? In this chapter, you will read one machine instruction, trace a loop by hand and explain why repeating the loop can be faster when its instructions are close at hand.

If you have used variables, `if` statements and loops, you can start here. A pencil and paper are enough to work through the examples. For the coding exercise, use any language you know.

## Follow Hello World to the processor { #find-the-hardware-and-software-boundary }

Page 16 of the lecture shows two ways to print a greeting, in Java and in C. The C line asks a library function called `printf` to print the text and start a new line. [Fall 2025 Hello World programs, p. 16](../assets/materials/f25-ch00.pdf#page=16)

```c
printf("Hello World!\n");
```

On the next slide, a **compiler** translates the C program into x86 **assembly**, a text form that names the processor's instructions. Find `call printf` and the `.string` line with the greeting. Which line represents an instruction, and which one supplies data? [Fall 2025 compiler example, p. 17](../assets/materials/f25-ch00.pdf#page=17)

??? note "Check the two lines"

    `call printf` asks the processor to start running the code for `printf`. The line with the greeting supplies the characters that the function will print.

An **assembler** encodes the instructions as **machine code**. Each instruction becomes a pattern of bits, each either 0 or 1. The **instruction set architecture (ISA)** defines those patterns and what each instruction does. The diagram on page 11 puts the ISA between the software that uses it and the hardware that carries it out. [Fall 2025 hardware and software diagram, p. 11](../assets/materials/f25-ch00.pdf#page=11)

You can call `printf` as soon as you know what it does and what to pass it. Leaving its internal steps out of the picture lets you focus on your own code. The 2024 introduction calls this way of working **abstraction**. When you need to know what the processor does, you can look one level down. [Fall 2024 introduction, p. 4](../assets/materials/f24-representation-1.pdf#page=4)

## Read one addition

The lecture uses an addition to show what an instruction needs to say. It puts the sum of `r2` and `r3` into `r1`. Each of these names refers to a **register**, a small storage location inside the processor. [Fall 2025 addition example, p. 12](../assets/materials/f25-ch00.pdf#page=12)

The slide sketches the instruction as `001 001 010 011`. In this made-up encoding, the first group is the **opcode**, which means “add.” The other groups specify the **operands**. They name the register to write (`r1`) and the two registers to read (`r2` and `r3`).

Try it with `r1 = 0`, `r2 = 4` and `r3 = 5`. Write down all three values after the instruction runs.

??? note "Check the register values"

    `r1` becomes 9. Reading `r2` and `r3` leaves their values at 4 and 5.

How does the processor turn those bits into a sum? In the **stored-program model** from the 2024 lecture, memory holds both the instructions and the data. The processor fetches an instruction and decodes it to find out what to do. For this addition, it then reads the two registers, adds their values and writes the result. This sequence is an example of the **instruction cycle**. [Fall 2024 stored-program model, pp. 4–5](../assets/materials/f24-von-neumann.pdf#page=4) · [Instruction cycle, pp. 14–21](../assets/materials/f24-von-neumann.pdf#page=14)

The hardware that moves and adds the values is part of the **datapath**. The **control logic** directs it to read the two source registers and write to the right destination. That is what the two labels below the ISA refer to in the earlier diagram. [Fall 2025 hardware and software diagram, p. 11](../assets/materials/f25-ch00.pdf#page=11)

One addition changes a register once. In a loop, the processor can run the same addition many times. Let's see what tells it when to add.

## Trace a loop that counts letters { #follow-one-loop-down-to-the-machine }

The 2024 assembly lecture counts how often a character appears in a file. Chapter 4 of the 2025 slides revisits the same task. Start with a short input you can trace by hand. Count how many times uppercase `A` appears in `BANANA`. [Fall 2024 character-count exercise, p. 16](../assets/materials/f24-assembly.pdf#page=16) · [Fall 2025 counting loop, p. 58](../assets/materials/f25-ch04.pdf#page=58)

```text
count = 0
for each character in "BANANA":
    if character == 'A':
        count = count + 1
```

Write down `count` after each character. `B` leaves it at zero. The first `A` raises it to one. Continue from there, recording the count even when it stays the same.

| Step | Character | Count after this step |
| --- | --- | --- |
| 1 | `B` | 0 |
| 2 | `A` | 1 |
| 3 | `N` | ? |
| 4 | `A` | ? |
| 5 | `N` | ? |
| 6 | `A` | ? |

??? note "Check the trace"

    The last four counts are 1, 2, 2 and 3. If your final count differs, find the first row where your value differs from this trace.

The flowchart keeps the count in register `R2` and the address of the current character in `R3`. An **address** names a location in memory. One decision checks whether the input is finished. The next asks whether the current character matches the target. [Fall 2025 character-count flowchart, p. 58](../assets/materials/f25-ch04.pdf#page=58)

The program adds one to `R2` when it finds a match. Either way, it then advances `R3` to the next character. A **branch** is an instruction that can change which instruction runs next. The program uses branches to skip the addition on a mismatch and to return to the top of the loop.

### Change the input and check your result { #check-your-understanding }

1. **Trace the registers.** The loop handles the fourth letter of `BANANA` and advances to the next one. What is the count in `R2`? Which letter is at the address now in `R3`?
2. **Trace a different input.** Count uppercase `A` in `ANANAS`. What is the count after three characters? What is the final count?
3. **Write and run the loop.** Use a language you know. Try `BANANA`, `ANANAS` and the empty string `""`. Predict what happens with empty input before you run it.

??? note "Check your results and see a Python solution"

    1. `R2` holds 2, and `R3` holds the address of the fifth character, `N`.
    2. After the first three characters of `ANANAS`, the count is 2. It finishes at 3.
    3. With empty input, the loop runs zero times, so the count stays at 0.

    ```python
    def count_matches(text, target):
        count = 0
        for character in text:
            if character == target:
                count += 1
        return count


    print(count_matches("BANANA", "A"))  # 3
    print(count_matches("ANANAS", "A"))  # 3
    print(count_matches("", "A"))       # 0
    ```

For more practice, try the triangle exercise. Start with `n = 4`. Predict how many stars the inner loop prints on each row, then write the program and check its output. [Fall 2024 C warm-up, question 1](../assets/materials/f24-practice4.pdf#page=1)

## Explain what the loop can reuse { #decide-which-question-you-are-answering }

Your trace gives you a way to check the answer. When you scan a large file, you may also care how long the count takes. The opening slides call attention to these kinds of constraints. To compare two runs, use the same file and target letter, check that the counts agree, then compare how long each run takes. [Fall 2025 programming with constraints, pp. 3–5](../assets/materials/f25-ch00.pdf#page=3)

The opening quiz asks about an **instruction cache**, a small, fast store for copies of machine instructions. Suppose the instructions for reading and comparing a character are still in the cache when the loop repeats. What work can the processor save, and what work does it still have to do? [Fall 2025 opening quiz, p. 23](../assets/materials/f25-ch00.pdf#page=23)

??? note "Check what the cache can reuse"

    The cache can save time fetching those instructions. The letters themselves are data. The processor still runs the instructions to read the next letter and compare it with `A`. [Fall 2025 quiz answers, p. 24](../assets/materials/f25-ch00.pdf#page=24)

Chapter 9 returns to this example and follows the cache that holds the letters. [Why caches help](cache.md)

Two processors can follow the same instruction rules and take different amounts of time. For example, one might need to fetch the loop's instructions from slower memory more often. Chapter 1 looks at why different processor designs can run the same work at different speeds.

## Reading order

- **Main lecture.** Revisit pages 11–12 and 16–18 for the instruction set diagram, the addition and Hello World. The quiz begins on page 22. The circuit questions return in [Foundations](foundations.md#compute-a-bit-and-remember-it). [Fall 2025 Chapter 0 slides](../assets/materials/f25-ch00.pdf) · [Download the Chapter 0 PDF](../assets/materials/f25-ch00.pdf){: download="" }
- **Textbook.** For a longer introduction to abstraction and how a problem becomes a program, read Chapter 1 of [Patt and Patel](sources.md#patt-and-patel).
- **The same loop later.** In Chapter 5, trace the count as instructions on the Little Computer 3 (LC-3) teaching machine. In Chapter 7, write the loop as a C function. In the C extensions, let the program open the input file. [LC-3 trace](chapter-05.md#trace-a-character-count) · [C function](chapter-07.md#write-the-loop-in-c) · [File input](c-extensions.md#read-from-a-named-file)

The slides and exercises retain their original course dates and classroom instructions. [Source notes](sources.md) · [Known corrections](errata.md)

**Continue with [Chapter 1 · History, design tradeoffs and performance](chapter-01.md).**
