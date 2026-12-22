# Foundations · Bits, logic and machine state

Learn to read a fixed-width bit pattern and explain how a circuit can compute and keep a value. These are the 2024 data representation and digital logic lessons that sit between the Fall 2025 performance and LC-3 chapters.

**Before you begin** The last slides of [Chapter 2](chapter-02.md) introduce binary data. If you have worked with binary and logic before, start with the self-check.

## Read one pattern in several ways

A bit has two values, 0 and 1. A group of four bits can be written as one hexadecimal digit. For example, `0100 0001` becomes `41` in hexadecimal, written `x41` in LC-3 notation or `0x41` in C.

| Interpretation of `0100 0001` | Meaning |
| --- | --- |
| Unsigned binary integer | `64 + 1 = 65` |
| Eight-bit signed two's complement | `65`, because the highest bit is 0 |
| ASCII character code | The letter A |

The same pattern can carry different meanings. The operation and the context tell you which interpretation to use. ASCII uses seven bits. Our LC-3 examples place one character in the low bits of a 16-bit word. The zero word `x0000` can mark the end of a string. [2024 collection, Data representation III, pp. 4–7](../assets/materials/f24-representation-3.pdf#page=4)

## Keep track of width and signed values

With four bits, unsigned values run from 0 to 15. In **two's complement**, the high bit has weight −8 and the other bits have weights 4, 2 and 1. The same four bits then represent values from −8 to 7. So `1101` represents 13 as unsigned or `−8 + 4 + 1 = −3` as signed.

To encode −3, start from `0011` and flip the bits to `1100`. Add 1 to get `1101`. To keep its value when widening it to eight bits, copy the sign bit into the extra positions, giving `11111101`. This is **sign extension**.

The lecture widens both 4 and −4. The four-bit pattern `0100` becomes `00000100`, while `1100` becomes `11111100`. In both cases the extra bits copy the sign bit and the signed value stays the same. [2024 collection, Data representation I, pp. 22–29](../assets/materials/f24-representation-1.pdf#page=22) · [Data representation II, pp. 4–7](../assets/materials/f24-representation-2.pdf#page=4)

Four-bit addition keeps the low four bits. For `0111 + 0001`, the result is `1000`. This represents 8 as unsigned. As signed numbers, 7 + 1 exceeds the largest representable value, so the operation has signed overflow. The carry out of the high bit is a separate fact.

The lecture uses the mask `00001111` to keep the low four bits of `11000101`. The result of AND is `00000101`. This gives you a way to test bits without interpreting the whole word as a number. The same idea appears in the [LC-3 bit-counting assignment](../assets/materials/f24-hw4.pdf). [2024 collection, Data representation II, pp. 13–16](../assets/materials/f24-representation-2.pdf#page=13)

## Compute a bit and remember it

**Combinational logic** computes an output from the current inputs. For example, exclusive OR (XOR) returns 1 when its two bits differ. A half adder uses XOR for the sum and AND for the carry.

| A | B | Sum (XOR) | Carry (AND) |
| --- | --- | --- | --- |
| 0 | 0 | 0 | 0 |
| 0 | 1 | 1 | 0 |
| 1 | 0 | 1 | 0 |
| 1 | 1 | 0 | 1 |

A **full adder** also accepts a carry from the column to its right. With input bits 1 and 0 and a carry-in of 1, it produces sum bit 0 and carry-out 1 because `1 + 0 + 1 = 10` in binary. The opening Fall 2025 quiz builds XOR out of AND, OR and NOT. Express the sum bit as `(A AND NOT B) OR (NOT A AND B)`. [2024 collection, Digital logic I, pp. 16–18](../assets/materials/f24-digital-logic-1.pdf#page=16) · [Fall 2025 opening quiz, pp. 23–24](../assets/materials/f25-ch00.pdf#page=23)

A **multiplexer (MUX)** uses a select signal to choose one of several inputs. A processor can use one to pick a register value or an immediate value encoded in the instruction. A **register** holds a word across clock cycles. Its write control determines when it takes a new value. Registers and combinational logic can implement a **state machine**, where the current state and inputs determine the next state. [2024 collection, Digital logic I, pp. 13–15](../assets/materials/f24-digital-logic-1.pdf#page=13) · [Registers and write control, pp. 27–29](../assets/materials/f24-digital-logic-1.pdf#page=27)

Main memory extends this idea to numbered locations. In the lecture's memory diagram, two address bits give the decoder four rows to select. Each row has three bits, so the illustrated memory holds 12 bits. A design with four address bits and eight bits per row would hold 16 eight-bit bytes. This is the difference between address width and the width of a stored word. [2024 collection, Digital logic II, pp. 4–7](../assets/materials/f24-digital-logic-2.pdf#page=4)

## Check your understanding

1. Read `1110` as an unsigned four-bit value and as a signed four-bit value. Sign-extend it to eight bits.
2. A select signal is 1. A two-input multiplexer passes the second input in that case. If its inputs are 0 and 1, what does it output? What happens to a register connected to that output if its write control is off?

??? note "Answers"

    1. The values are 14 and −2. Sign extension repeats the 1 on the left to produce `11111110`.
    2. The multiplexer outputs 1. The register retains its previous value until it takes a new input on a write.

## Reading order

- [Data representation I: binary and signed values](../assets/materials/f24-representation-1.pdf#page=14) (41 pages · PDF · 738 KiB). [Download PDF](../assets/materials/f24-representation-1.pdf){: download="" }. Start at page 14 for binary integers; continue through signed representations and two’s complement. The opening pages overlap with the course introduction.
- [Data representation II: operations, overflow and floating point](../assets/materials/f24-representation-2.pdf) (24 pages · PDF · 329 KiB). [Download PDF](../assets/materials/f24-representation-2.pdf){: download="" }. Read operations, sign extension, overflow and bitwise logic first. Fixed/floating-point material on pages 19–23 is an extension.
- [Data representation III: ASCII and hexadecimal](../assets/materials/f24-representation-3.pdf) (14 pages · PDF · 545 KiB). [Download PDF](../assets/materials/f24-representation-3.pdf){: download="" }. Use pages 2–10 for characters and hexadecimal. Pages 11–13 describe historical course software.
- [Digital logic I: gates, circuits and registers](../assets/materials/f24-digital-logic-1.pdf) (30 pages · PDF · 1.6 MiB). [Download PDF](../assets/materials/f24-digital-logic-1.pdf){: download="" }. Read gates, combinational circuits, latches and registers in that order.
- [Digital logic II: memory and state machines](../assets/materials/f24-digital-logic-2.pdf) (17 pages · PDF · 1.1 MiB). [Download PDF](../assets/materials/f24-digital-logic-2.pdf){: download="" }. Continue from registers to memory and state machines. This prepares the LC-3 datapath discussion.
- [Patt and Patel](sources.md#patt-and-patel), Chapters 2–3, provides more practice on bit patterns and gates. [Nisan and Schocken](sources.md#nisan-and-schocken) offers a hands-on route into Boolean logic and memory.

## How the two collections fit

Fall25 supplies the motivation and performance context. These older lectures supply the representation and logic details. Then [the von Neumann reading in Chapter 3](chapter-03.md) connects those components into a machine that fetches and executes instructions.

## Practice and projects

- [Data representation classroom exercises](../assets/materials/f24-practice1.pdf) (2 pages · PDF · 64 KiB). [Download PDF](../assets/materials/f24-practice1.pdf){: download="" }. Check representations, conversions, bitwise operations and overflow.
- [HW1: Data representation](../assets/materials/f24-hw1.pdf) (1 pages · PDF · 61 KiB). [Download PDF](../assets/materials/f24-hw1.pdf){: download="" }. Follow with the longer data-representation assignment.
- [Digital logic classroom exercises](../assets/materials/f24-practice2.pdf) (3 pages · PDF · 121 KiB). [Download PDF](../assets/materials/f24-practice2.pdf){: download="" }. Practice truth tables, gates, latches and multiplexers.
- [HW2: Digital logic](../assets/materials/f24-hw2.pdf) (1 pages · PDF · 83 KiB). [Download PDF](../assets/materials/f24-hw2.pdf){: download="" }. Apply digital logic and memory-size reasoning.

??? note "Original solutions and examples"

    Try the exercises first. These are archived teaching files; their code and answers have not all been revalidated.

    - [Data representation original solutions](../assets/materials/f24-practice1-solution.pdf) (2 pages · PDF · 81 KiB). [Download PDF](../assets/materials/f24-practice1-solution.pdf){: download="" }.
    - [HW1: original solution](../assets/materials/f24-hw1-solution.pdf) (2 pages · PDF · 74 KiB). [Download PDF](../assets/materials/f24-hw1-solution.pdf){: download="" }.
    - [Digital logic original solutions](../assets/materials/f24-practice2-solution.pdf) (4 pages · PDF · 6.8 MiB). [Download PDF](../assets/materials/f24-practice2-solution.pdf){: download="" }.
    - [HW2: original solution](../assets/materials/f24-hw2-solution.pdf) (3 pages · PDF · 219 KiB). [Download PDF](../assets/materials/f24-hw2-solution.pdf){: download="" }.


Original files retain historical dates and course instructions. Use them as archived learning materials; see [source notes](sources.md) and [known corrections](errata.md).

**Continue:** [Chapter 3: LC-3 components and ISA](chapter-03.md)
