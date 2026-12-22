# Chapter 3 · LC-3 components and ISA

Learn to predict what one LC-3 instruction reads, what it changes, and where execution goes next. Use the 2024 stored-program model and the Fall 2025 instruction examples together.

**Before you begin** Review hexadecimal and sign extension in [the foundations bridge](foundations.md).

## Identify the machine state

In a stored-program machine, memory holds both instructions and data. The **program counter (PC)** gives the address of the instruction to fetch next. The **instruction register (IR)** holds the fetched word while the control unit decodes it. The arithmetic logic unit (ALU) computes results, and the datapath moves values among these parts.

| LC-3 component | What you track |
| --- | --- |
| Memory | Up to 65,536 addressable locations. Each address selects one 16-bit word. The machine reserves some addresses for system and device functions. |
| General-purpose registers | Eight 16-bit places for values and addresses, named `R0` to `R7`. |
| PC | The address to fetch. Fetch advances it by one word before a PC-relative instruction uses it. |
| Condition codes | One of `N` (negative), `Z` (zero), or `P` (positive), set by instructions such as `ADD`, `AND`, `NOT`, and the data loads `LD`, `LDI` and `LDR`. |

### Follow the datapath during a fetch

On the lecture's datapath diagram, find the PC, the memory address register (MAR), the memory data register (MDR), and the IR. The MAR tells memory which location to read. The MDR holds the word read from that location. The same connections also support writes. [Fall 2025 datapath, p. 10](../assets/materials/f25-ch03.pdf#page=10) · [2024 collection, von Neumann model, pp. 6–11](../assets/materials/f24-von-neumann.pdf#page=6)

| During a fetch | Where the value goes |
| --- | --- |
| Select the instruction address | Copy the address in the PC to the MAR. Advance the PC so it points to the following word. |
| Read that address | Memory supplies the instruction word to the MDR. |
| Make the word available to decode | Copy it to the IR. The control unit can now examine its opcode and other fields. |

The lecture traces six parts of the cycle, from fetching and decoding the instruction to calculating addresses, getting operands, executing and saving the result. A register-to-register `ADD` gets its operands from registers. A load calculates an address and reads data from memory. [Fall 2025 instruction cycle, p. 16](../assets/materials/f25-ch03.pdf#page=16) · [2024 collection, fetch through result, pp. 14–21](../assets/materials/f24-von-neumann.pdf#page=14)

## Find the instruction's operands

An **opcode** selects the operation. The other fields specify registers, small constants or offsets. An **effective address** is the memory address an instruction calculates from its operands. The table uses `M[a]` for the word at address `a` and `PC′` for the PC after fetch.

| Form | Where the value comes from |
| --- | --- |
| `ADD R1, R1, #-1` | The source register `R1` and the sign-extended 5-bit immediate −1. |
| `LD R1, label` | `M[PC′ + signed offset9]`. |
| `LDR R1, R3, #0` | `M[R3 + signed offset6]`. |
| `LDI R1, label` | `M[M[PC′ + signed offset9]]`. The nearby word holds another address. |
| `LEA R1, label` | The calculated address `PC′ + signed offset9` itself. |

The signed immediate range in `ADD` is −16 through 15. For a larger constant, store it in memory and load it. The 9-bit PC-relative offset covers −256 through 255 words from `PC′`. The 6-bit base offset covers −32 through 31 words from the base register.

Stores read a source register and write memory. `ST`, `STR` and `STI` use the same three address calculations as `LD`, `LDR` and `LDI`. A branch tests the condition codes already in the machine. `BRz` takes its target if `Z` is set. `JMP` takes its target from a register.

The instruction chart groups operations like `ADD` and `AND` together, puts loads and stores under data movement, and puts branches and service calls under control. A service call such as `TRAP x25` uses `x25` to select an entry in a table of service addresses. The handler itself starts at the address stored in the entry. `xF025` is the instruction word that requests the halt service. [Fall 2025 instruction chart, pp. 15–18](../assets/materials/f25-ch03.pdf#page=15) · [TRAP example, p. 39](../assets/materials/f25-ch03.pdf#page=39)

The Fall 2025 slides compare reduced instruction set computers (RISC) with complex instruction set computers (CISC). An instruction set can expose regular instructions that each do a little work, or instructions that combine more work. That choice can affect how many instructions a program uses and how a processor implements them. Measure the entire workload to decide which design finishes it sooner. [Fall 2025 slides, pp. 44–47](../assets/materials/f25-ch03.pdf#page=44)

## Decode and trace three instructions

Suppose the PC starts at `x3000` and `M[x3005] = x0001`. Two possible stops sit at `x3003` and `x3004`.

| Address | Word | What changes |
| --- | --- | --- |
| `x3000` | `x2204` | `LD R1, #4` loads `M[x3001 + 4]`. Now `R1 = x0001`, `P` is set, and the PC is `x3001`. |
| `x3001` | `x127F` | `ADD R1, R1, #-1` produces `x0000` and sets `Z`. The PC is `x3002`. |
| `x3002` | `x0401` | `BRz #1` sees `Z` and sets the PC to `x3003 + 1 = x3004`. |

Decode `x127F` as `0001 001 001 1 11111`. The fields select `ADD`, destination `R1`, source `R1`, immediate mode, and the five-bit two's-complement value −1. At the branch, use the already advanced PC to compute the target. This is the same rule you used for the load.

### Read the lecture's own instruction words

Use the same field and address rules to read these examples from the slides.

| From the slides | Decode or trace it |
| --- | --- |
| [ADD, pp. 28–29](../assets/materials/f25-ch03.pdf#page=28) | `x14C4` is `0001 010 011 000 100`. Bit 5 is 0, so the last three bits select register `R4`. The operation is `ADD R2, R3, R4`. |
| [AND, p. 33](../assets/materials/f25-ch03.pdf#page=33) | The fields `0101 110 000 1 11100` encode `AND R6, R0, #-4` as `x5C3C`. The immediate `11100` sign-extends to `xFFFC`, so the mask clears the low two bits. |
| [LD, p. 35](../assets/materials/f25-ch03.pdf#page=35) | `x2203` loads `R1` from three words beyond the PC after fetch. With `PC′ = x3017`, it reads `M[x301A]`. |
| [BR, p. 38](../assets/materials/f25-ch03.pdf#page=38) | `x0BFE` branches on `N` or `P`. Its signed offset is −2, so the same `PC′ = x3017` gives target `x3015` if the branch is taken. |

See the [instruction encoding notes](errata.md#lc-3-instruction-encodings) for the AND example's printed hexadecimal and the difference between a trap vector and its handler address.

## Check your understanding

1. Rerun the trace with `M[x3005] = x0002`. Where does the PC go after the branch?
2. Suppose the assembler puts a label at `x3010` and `M[x3010] = x4010`. What does `LEA` give you for that label? What does `LD` give you?
3. If `R0 = x00B7`, what does the lecture's corrected `AND R6, R0, #-4` put in `R6`?

??? note "Answers"

    1. The addition leaves 1 in `R1` and sets `P`. The branch falls through to `x3003`.
    2. `LEA` produces `x3010`. `LD` reads the word at `x3010` and produces `x4010`.
    3. It produces `x00B4`. The mask `xFFFC` keeps the upper fourteen bits and clears the two lowest.

## Reading order

- [The von Neumann model and instruction cycle](../assets/materials/f24-von-neumann.pdf#page=4) (24 pages · PDF · 694 KiB). [Download PDF](../assets/materials/f24-von-neumann.pdf){: download="" }. Read pages 4–20 for the machine components and instruction cycle.
- [LC-3 components and ISA](../assets/materials/f25-ch03.pdf) (50 pages · PDF · 9.1 MiB). [Download PDF](../assets/materials/f25-ch03.pdf){: download="" }. Main lecture. Pages 7–20 introduce LC-3; 23–40 develop instruction examples. Pages 43–50 are architecture comparisons.
- [LC-3 instruction and addressing examples](../assets/materials/f24-lc3-instructions.pdf) (30 pages · PDF · 666 KiB). [Download PDF](../assets/materials/f24-lc3-instructions.pdf){: download="" }. Use as a second explanation of load/store addressing, NOT, branches and jumps; revisit specific instructions as needed.
- [Patt and Patel](sources.md#patt-and-patel), Chapters 4–5 and Appendix A, connects the instruction cycle to the LC-3 instruction formats. Use Appendix A as you fill out the Survival Kit.

## Learning connection

The same 16-bit memory contents can be interpreted as data, an address or an instruction. Connect each operation to the registers or memory locations it reads and writes. Carry that habit into the programming examples.

## Practice and projects

- [HW3: von Neumann model and LC-3](../assets/materials/f24-hw3.pdf) (2 pages · PDF · 85 KiB). [Download PDF](../assets/materials/f24-hw3.pdf){: download="" }. Instruction fields, memory interpretation and LC-3 concepts.
- [Assignment 0: LC-3 Survival Kit](../assets/materials/f25-a0.pdf) (2 pages · PDF · 5 KiB). [Download PDF](../assets/materials/f25-a0.pdf){: download="" }. Build the Survival Kit as a reference while progressing through Chapters 3–6.

??? note "Original solutions and examples"

    Try the exercises first. These are archived teaching files; their code and answers have not all been revalidated.

    - [HW3: original solution](../assets/materials/f24-hw3-solution.pdf) (2 pages · PDF · 104 KiB). [Download PDF](../assets/materials/f24-hw3-solution.pdf){: download="" }.


Original files retain historical dates and course instructions. Use them as archived learning materials; see [source notes](sources.md) and [known corrections](errata.md).

**Continue:** [Chapter 4: programming in LC-3](chapter-04.md)
