# Chapter 10 · Arm, RISC-V and GPUs

The LC-3 counter reads a character, checks for zero, then increments its count when the character is `A`. Arm and RISC-V can run the same loop. Trace both versions here, then ask which parts could run in parallel. [Chapter 5 LC-3 trace](chapter-05.md#trace-a-character-count) · [Chapter 8 C pointer loop](chapter-08.md#run-the-pointer-version-in-c)

## Read the same loop on two instruction sets

An **instruction set architecture (ISA)** defines the instructions, registers and effects that machine code can rely on. A **calling convention** tells callers and functions which registers carry arguments and results. The examples here use 64-bit Arm (AArch64, with A64 instructions) and the base 64-bit integer RISC-V instruction set (RV64I).

Both routines take the address of a zero-terminated ASCII string and return the number of uppercase `A` bytes. Each cursor advance moves one byte. The LC-3 example advanced one word because its string stored a character per word. [Arm A64 instruction guide](https://support.arm.com/documentation/102374/latest) · [RISC-V base instruction set](https://docs.riscv.org/reference/isa/v20240411/unpriv/rv64.html)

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

`cbz` checks the register for zero. The next test uses two instructions. `cmp` sets condition flags by comparing with ASCII 65, and `b.ne` reads those flags to skip the increment on a mismatch.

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

`lbu` reads one byte and fills the upper bits with zeros. `beq` and `bne` compare their register operands directly. `jal zero, .Lloop` jumps without keeping a return address. The final `jalr` jumps to the address in `ra`. It is the instruction behind the assembler shorthand `ret`. [RISC-V assembly manual](https://github.com/riscv-non-isa/riscv-asm-manual)

Both routines can return with the incoming return address because they make no calls. On Arm, `bl` saves a return address in `x30`. In the usual RISC-V convention, a call saves it in `ra`. A function that makes another call must preserve its own return address if it still needs it, just as the LC-3 routine saved `R7`. [Chapter 6 nested calls](chapter-06.md#call-a-routine-that-calls-another-routine)

## Trace the same loop

Switch between the two ISAs and step until the first `A` increases the count. Look at the branch that skips the increment on `B`. Then try the empty string. Predict which instruction sets the return register and what it puts there.

<div data-course-lab="isa">
  <p>Paper check: the first B skips the increment. The first A brings the count to 1. BANANA returns 3 and the empty string returns 0.</p>
</div>

??? note "Assemble the two routines with Clang"

    Put the AArch64 listing in `count-arm.s` and the RV64I listing in `count-rv.s`. Check that `clang --print-targets` includes `aarch64` and `riscv64`. Then assemble the listings into separate object files and use `file` to compare their target architectures. [Clang cross-compilation guide](https://clang.llvm.org/docs/CrossCompilation.html)

    ```sh
    clang --target=aarch64-linux-gnu -c count-arm.s -o count-arm.o
    clang --target=riscv64-linux-gnu -march=rv64i -mabi=lp64 -c count-rv.s -o count-rv.o
    file count-arm.o count-rv.o
    ```

    These are functions in object files. To call either on a matching Linux system, link its object file with a C program that declares `unsigned long count_a(const char *text);`. The browser trace works without either target machine. [Chapter 7 object files and linking](chapter-07.md#see-what-each-build-stage-produces)

## From a single thread to many lanes

Chapter 5's pipeline overlaps different stages of instructions from one thread. A wider CPU may also start more than one instruction from that thread in a cycle. With several CPU cores, you can give chunks of a file to separate threads. Each computes a partial count, and you add the results at the end. [Chapter 5 pipeline timing](chapter-05.md#explain-why-a-pipeline-might-wait) · [Chapter 1 splitting up a scan](chapter-01.md#connection-to-the-rest-of-the-course)

Another kind of parallelism gives the same operation to several data items. A CPU can do this with **SIMD**, meaning single instruction, multiple data. A GPU runs many threads on its execution units. In NVIDIA's **SIMT** model, short for single instruction, multiple threads, groups of 32 threads called **warps** execute instructions across lanes. If the threads take different branches, the group can spend time on each path while lanes for the other path are inactive. A scheduler can also use another ready warp while one is waiting. This helps keep the hardware busy. [NVIDIA CUDA programming model](https://docs.nvidia.com/cuda/cuda-programming-guide/01-introduction/programming-model.html#warps-and-simt) · [Hennessy and Patterson, Chapter 4](sources.md#hennessy-and-patterson)

| Where work overlaps | What could happen together in the counter |
| --- | --- |
| Pipeline in one CPU thread | Start fetching the next instruction while an older instruction reads memory. |
| Several CPU threads | Scan separate chunks and combine the partial counts. |
| CPU SIMD or a GPU warp | Compare multiple bytes with `A` at the same time. The GPU can keep many such groups of threads in flight. |

<figure class="course-diagram">
  <ol class="course-flow">
    <li>Give each lane a byte</li>
    <li>Compare each byte with A</li>
    <li>Add the 0 and 1 results</li>
  </ol>
  <figcaption>The last step is a reduction. Each comparison can use its own byte before the results are added together.</figcaption>
</figure>

### See what happens when lanes take different paths

The exercise uses two groups of four lanes so you can see them all. Assume the match path writes 1, the other path writes 0, and both have instructions to execute. Run one path at a time. Watch for the result next to each letter. Both layouts have four matches. Predict how many paths the groups execute in each layout.

<div data-course-lab="gpu">
  <p>Paper check: AAAA | BNNN has two paths across the groups. ABAN | ANAN has four because each group has matches and mismatches. Both give four matches.</p>
</div>

The exercise counts branch paths. With simple code a compiler may compute 0 or 1 for every lane without branching. Large jobs also pay for moving data and adding the partial results. Use Chapter 2's whole-job timing when comparing a CPU and a GPU. [Chapter 2 whole-job speedup](chapter-02.md#estimate-the-whole-job-speedup)

Continue with the choices a CPU makes within one thread. Find out how many instructions can start, which ones are ready, and when their results become visible. [From L0 to L1](level-1.md)
