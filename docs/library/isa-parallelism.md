# Chapter 10 · Arm, RISC-V and GPUs

In Chapter 9, you read `BANANA` one byte at a time and watched which reads hit the cache. Here you'll follow the instructions that ask for those bytes. Compare the AArch64 and RISC-V loops on paper, then step through their registers in the browser. Finally, give the same six letters to GPU threads and predict which ones work together. [Chapter 9 byte trace](cache.md#step-through-the-cache)

## Read the same loop on two instruction sets

An **instruction set architecture (ISA)** defines the instructions, registers and effects that machine code can rely on. A **calling convention** tells callers and functions which registers carry arguments and results. The examples here use 64-bit Arm (AArch64, with A64 instructions) and the base 64-bit integer RISC-V instruction set (RV64I).

Both routines take the address of a string that ends with a zero byte. They read a byte, stop if it's zero, add one to the count if it's `A`, and move to the next byte. That's the same loop you traced in C. [Chapter 8 C pointer loop](chapter-08.md#run-the-pointer-version-in-c) · [Arm A64 instruction guide](https://support.arm.com/documentation/102374/latest) · [RISC-V base instruction set](https://docs.riscv.org/reference/isa/v20240411/unpriv/rv64.html)

### Arm AArch64

The input starts in `x0` and the return value goes back in `x0`. The loop uses `x1` for the count and `w2`, the low 32 bits of register `x2`, for the loaded byte. `ldrb` reads one byte and fills the upper bits of its result with zeros. [Arm procedure call standard](https://github.com/ARM-software/abi-aa/blob/main/aapcs64/aapcs64.rst#general-purpose-registers) · [Arm byte loads, p. 23](https://developer.arm.com/-/media/Arm%20Developer%20Community/PDF/Learn%20the%20Architecture/Armv8-A%20Instruction%20Set%20Architecture.pdf?revision=af73a2a4-620d-4f86-86b0-2987dc04e154#page=23)

```asm
        .text
        .globl count_a
count_a:
        mov     x1, #0
.Lloop:
        ldrb    w2, [x0]
        cbz     w2, .Ldone
        cmp     w2, #65
        b.ne    .Ladvance
        add     x1, x1, #1
.Ladvance:
        add     x0, x0, #1
        b       .Lloop
.Ldone:
        mov     x0, x1
        ret
```

`cbz` tests the byte register directly for zero. For the next test, `cmp` compares `w2` with ASCII 65, the code for `A`. It leaves the **Z flag** at 1 for a match and at 0 for a mismatch. `b.ne` reads Z and jumps to `.Ladvance` when Z is 0. [Arm branches and comparisons, pp. 27–29](https://developer.arm.com/-/media/Arm%20Developer%20Community/PDF/Learn%20the%20Architecture/Armv8-A%20Instruction%20Set%20Architecture.pdf?revision=af73a2a4-620d-4f86-86b0-2987dc04e154#page=27)

### RISC-V RV64I

The input starts in `a0` and the result returns in `a0`. `a1` holds the count. The temporary registers `t0` and `t1` hold the current byte and ASCII 65. The register named `zero` always reads as zero. [RISC-V calling convention](https://github.com/riscv-non-isa/riscv-elf-psabi-doc/blob/master/riscv-cc.adoc) · [RISC-V loads and conditional branches](https://docs.riscv.org/reference/isa/v20240411/unpriv/rv32.html)

```asm
        .text
        .globl count_a
count_a:
        addi    a1, zero, 0
        addi    t1, zero, 65
.Lloop:
        lbu     t0, 0(a0)
        beq     t0, zero, .Ldone
        bne     t0, t1, .Ladvance
        addi    a1, a1, 1
.Ladvance:
        addi    a0, a0, 1
        jal     zero, .Lloop
.Ldone:
        addi    a0, a1, 0
        jalr    zero, 0(ra)
```

`lbu` reads one byte and fills the upper bits with zeros. `beq` jumps when its two registers are equal. `bne` jumps when they differ. Each branch makes its own comparison. `jal zero, .Lloop` jumps back and discards its link because the destination register is `zero`. The final `jalr` returns to the address in `ra`. It is the instruction behind the assembler shorthand `ret`. [RISC-V assembly manual](https://github.com/riscv-non-isa/riscv-asm-manual)

Both routines can return with the incoming return address because they make no calls. On Arm, `bl` saves a return address in `x30`. In the usual RISC-V convention, a call saves it in `ra`. A function that makes another call must preserve its own return address if it still needs it, just as the LC-3 routine saved `R7`. [Chapter 6 nested calls](chapter-06.md#call-a-routine-that-calls-another-routine)

## Predict the registers and branches on paper

Put `B A N A N A \0` at byte addresses 0–6, as in Chapter 9. Start `x0` and `a0` at byte 0 and run the setup instructions. The count starts at 0 and RISC-V's `t1` holds 65.

| What the loop needs to do | AArch64 | RISC-V |
| --- | --- | --- |
| Load the byte at the current address | `ldrb w2, [x0]` | `lbu t0, 0(a0)` |
| Jump to `.Ldone` when the byte is zero | `cbz w2, .Ldone` | `beq t0, zero, .Ldone` |
| Skip the increment when the byte differs from 65 | `cmp w2, #65` then `b.ne .Ladvance` | `bne t0, t1, .Ladvance` |
| Move to the next byte | `add x0, x0, #1` | `addi a0, a0, 1` |
| Jump back to `.Lloop` | `b .Lloop` | `jal zero, .Lloop` |

Trace the reads in order. The first row uses ASCII 66 for `B`. Fill in the remaining rows using 65 for `A` and 78 for `N`. When a branch is **taken**, the next instruction is at its target label. Otherwise execution continues with the following instruction.

| Byte read | Value in `w2` and `t0` | Arm Z after `cmp` | Next action after the tests | Count afterward |
| --- | --- | --- | --- | --- |
| 0 · B | 66 | 0 | Jump to `.Ladvance` | 0 |
| 1 · A | ? | ? | ? | ? |
| 2 · N | ? | ? | ? | ? |
| 3 · A | ? | ? | ? | ? |
| 4 · N | ? | ? | ? | ? |
| 5 · A | ? | ? | ? | ? |
| 6 · `\0` | ? | Compare skipped | ? | ? |

On byte 6, which instruction jumps to `.Ldone` in each version? Before that jump, the pointer holds the address of byte 6. When does that same register start holding the result?

## Trace the same loop

Start with **Arm AArch64** and **BANANA**. Use **Execute instruction** to check the first byte against your paper trace. Watch `w2` and Z after `cmp`, then read the next instruction after `b.ne`. Switch to **RISC-V RV64I** and check the same byte using `t0` and `t1`. Changing the instruction set or input starts a fresh trace.

Step through the first `A` in both versions. Finish one run to see the pointer reach byte 6 and the count move into the return register. Then choose **Empty string** if you want a shorter way to check the stop branch.

<div data-course-lab="isa">
  <noscript><p>Use the paper trace above, then check it against the answers below.</p></noscript>
</div>

??? note "Check the register trace"

    | Byte read | Value in `w2` and `t0` | Arm Z after `cmp` | Next action after the tests | Count afterward |
    | --- | --- | --- | --- | --- |
    | 1 · A | 65 | 1 | Continue to the increment | 1 |
    | 2 · N | 78 | 0 | Jump to `.Ladvance` | 1 |
    | 3 · A | 65 | 1 | Continue to the increment | 2 |
    | 4 · N | 78 | 0 | Jump to `.Ladvance` | 2 |
    | 5 · A | 65 | 1 | Continue to the increment | 3 |
    | 6 · `\0` | 0 | Compare skipped | Jump to `.Ldone` | 3 |

    Arm's `cbz` and RISC-V's `beq` both jump to `.Ldone` for the zero byte. Arm's Z still holds 1 from the last `A`. The stop test reads `w2` itself. At `.Ldone`, `mov x0, x1` and `addi a0, a1, 0` copy the count into the register that held the address. For an empty string, that count is 0.

??? note "Assemble the two routines with Clang"

    Put the AArch64 listing in `count-arm.s` and the RV64I listing in `count-rv.s`. Check that `clang --print-targets` includes `aarch64` and `riscv64`. Then assemble the listings into separate object files and use `file` to compare their target architectures. [Clang cross-compilation guide](https://clang.llvm.org/docs/CrossCompilation.html)

    ```sh
    clang --target=aarch64-linux-gnu -c count-arm.s -o count-arm.o
    clang --target=riscv64-linux-gnu -march=rv64i -mabi=lp64 -c count-rv.s -o count-rv.o
    file count-arm.o count-rv.o
    ```

    These are functions in object files. To call either on a matching Linux system, link its object file with a C program that declares `unsigned long count_a(const char *text);`. The browser trace works without either target machine. [Chapter 7 object files and linking](chapter-07.md#see-what-each-build-stage-produces)

## From a single thread to many lanes

On Chapter 5's single-thread CPU, the pipeline can fetch one instruction while another reads memory. The branch still needs the byte from the load to decide where to go. With more CPU cores, separate threads can count letters in different chunks and add their totals afterward. [Chapter 5 pipeline timing](chapter-05.md#explain-why-a-pipeline-might-wait) · [Chapter 1 splitting up a scan](chapter-01.md#connection-to-the-rest-of-the-course)

To compare several bytes together, a CPU can use **SIMD** (single instruction, multiple data). A graphics processing unit (**GPU**) can give each byte to a separate thread. On NVIDIA GPUs, threads run in groups of 32 called **warps**. With **SIMT** (single instruction, multiple threads), threads in a group can follow different branches. A **lane** is one position in the group, so you can refer to a thread by its lane number. [NVIDIA CUDA programming model](https://docs.nvidia.com/cuda/cuda-programming-guide/01-introduction/programming-model.html#warps-and-simt) · [Hennessy and Patterson, Chapter 4](sources.md#hennessy-and-patterson)

The CPU loop updates one running count. In the GPU example, give one letter to each lane. Each lane writes its own 1 for a match or 0 for any other letter. Then add those results. Give the threads the length (six letters here) so each knows whether it has a byte to read.

<figure class="course-diagram">
  <ol class="course-flow">
    <li>Give each lane a byte</li>
    <li>Compare each byte with A</li>
    <li>Add the 0 and 1 results</li>
  </ol>
  <figcaption>Each lane can compare its letter and write its own result. Adding the separate results into one count is a reduction.</figcaption>
</figure>

### Predict which lanes work together

Use two groups of three lanes to make the trace fit on paper. Compare the letters of `BANANA` in their original order with the same letters rearranged. In each group, lanes 0, 1 and 2 read from left to right.

Assume the code has one branch path that writes 1 and another that writes 0. A group runs a path if at least one lane needs it. Lanes on the other path stay idle during that step.

| Layout | Group | Letters in lanes 0, 1, 2 | Lanes that write 1 | Lanes that write 0 |
| --- | --- | --- | --- | --- |
| A's together | 1 | A A A | 0, 1, 2 | None |
| A's together | 2 | B N N | ? | ? |
| Mixed letters | 1 | B A N | ? | ? |
| Mixed letters | 2 | A N A | ? | ? |

For each layout, count one path for every nonempty result column in each group. If both groups need the same path, count it once for each group. Predict the sum of the six results too.

### See what happens when lanes take different paths

Choose **Grouped matches**, then press **Run next path**. Check which lanes are active and what they write. Switch to **Mixed matches** and replay the same six letters. Compare the number of paths the groups need and the final count.

<div data-course-lab="gpu">
  <noscript><p>Complete the lane table above, then compare it with the answers below.</p></noscript>
</div>

??? note "Check the active lanes and totals"

    | Layout | Group | Lanes that write 1 | Lanes that write 0 |
    | --- | --- | --- | --- |
    | A's together | 1 | 0, 1, 2 | None |
    | A's together | 2 | None | 0, 1, 2 |
    | Mixed letters | 1 | 1 | 0, 2 |
    | Mixed letters | 2 | 0, 2 | 1 |

    The grouped layout runs two paths, one per group. In the mixed layout, each group has a match and a mismatch, so each group runs both paths, for four in all. When lanes in one group need different paths, that's **branch divergence**. Both layouts add up to 3.

Those path counts describe the work within each group. Real GPUs can schedule work from multiple warps, and a compiler can sometimes turn a comparison into 0 or 1 without a branch. To compare how long a CPU and a GPU take, include moving the data and adding the partial results. [Chapter 2 whole-job speedup](chapter-02.md#estimate-the-whole-job-speedup)

The GPU example split one comparison across letters. Back on a single CPU thread, look for different instructions that can overlap. Can a multiply start while an add waits for a load? [From L0 to L1](level-1.md)
