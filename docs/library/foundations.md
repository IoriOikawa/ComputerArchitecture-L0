# Foundations · Bits, logic and machine state

The character counter in Chapter 2 asks whether each character is `A`. How does a machine check for a match and keep the count for the next turn of the loop? You'll write the bits for `A`, compare them with another letter and trace the count in a register. A pencil and paper are enough for the exercises. [Chapter 2 character-count comparison](chapter-02.md#design-a-fair-benchmark)

## Store a letter as bits { #read-one-pattern-in-several-ways }

A **bit** has two possible values, `0` and `1`. An **encoding** gives a bit pattern a meaning. The ASCII character encoding assigns uppercase `A` the number 65. ASCII uses seven bits. When you put `A` in an eight-bit **byte**, add a `0` on the left to get `0100 0001`. The space just makes the bits easier to read. [Fall 2024 character codes, pp. 4–7](../assets/materials/f24-representation-3.pdf#page=4) · [ASCII standard](https://www.rfc-editor.org/rfc/rfc20.html)

In binary, the place values double as you move left from the `1` column. Add the place values of the bits that are `1`. For `A`, those are `64` and `1`, so the byte represents 65 when you read it as a number. [Fall 2024 binary place values, pp. 16–18](../assets/materials/f24-representation-1.pdf#page=16)

```text
Place value  128  64  32  16   8   4   2   1
Bits for A     0   1   0   0   0   0   0   1
```

One **hexadecimal** digit can show any group of four bits. The left group `0100` gives `4`, and the right group `0001` gives `1`. So the same byte is `0x41` in hex notation. When you're working with text, the ASCII table tells you to read that value as `A`. [Fall 2024 hexadecimal and the ASCII table, pp. 5–7](../assets/materials/f24-representation-3.pdf#page=5)

Try the same steps for `B`. Its ASCII value is 66. Write the eight bits, then group them to get two hex digits. For an example from the 2024 homework, split `0x434F` into the bytes `0x43` and `0x4F` in that order. What two letters do they give you? [Fall 2024 ASCII table, p. 7](../assets/materials/f24-representation-3.pdf#page=7) · [Fall 2024 homework 1, question 3](../assets/materials/f24-hw1.pdf#page=1)

??? note "Check the byte and the two letters"

    `B` uses `64 + 2`, so its byte is `0100 0010`, or `0x42`. The table gives `C` for `0x43` and `O` for `0x4F`. The two bytes spell `CO`.

Now that each letter has a pattern, the counter can compare two patterns one bit at a time.

## Compare two letters with logic gates { #compute-a-bit-and-remember-it }

A **logic gate** takes one or more bits and produces a bit. `AND` gives `1` when both inputs are `1`. `OR` gives `1` when at least one input is `1`. `NOT` flips a single bit. You can combine these to make **exclusive OR (XOR)**. Its output is `1` when the two input bits differ. [Fall 2024 logic gates, pp. 7–11](../assets/materials/f24-digital-logic-1.pdf#page=7) · [Fall 2025 opening quiz, pp. 23–24](../assets/materials/f25-ch00.pdf#page=23)

The 2024 homework asks you to build XOR out of `AND`, `OR` and `NOT`. Use its expression below. Work out each `AND` first, then apply `OR` to their outputs. Fill in the last column. [Fall 2024 homework 2, question 1(b)](../assets/materials/f24-hw2.pdf#page=1)

```text
(p AND NOT q) OR (NOT p AND q)
```

| Input `p` | Input `q` | XOR output |
| --- | --- | --- |
| 0 | 0 | 0 |
| 0 | 1 | ? |
| 1 | 0 | ? |
| 1 | 1 | ? |

??? note "Check the XOR truth table"

    The outputs from top to bottom are `0, 1, 1, 0`. For `p = 1` and `q = 0`, the first `AND` gives `1` and the second gives `0`. The `OR` then gives `1`.

Apply XOR to the corresponding bits of two bytes. The result marks every position that differs. Combine those eight bits with `OR` and flip the result with `NOT`. That gives a match signal of `1` when all eight bits are `0`. Try `A` against `B` (`0100 0010`), then try `A` against itself. [Fall 2024 bitwise XOR, p. 16](../assets/materials/f24-representation-2.pdf#page=16)

??? note "Check the letter comparison"

    `0100 0001 XOR 0100 0010` gives `0000 0011`. The last two bits differ, so the match signal is `0`. Comparing `A` with itself gives `0000 0000` and a match signal of `1`.

The comparison is **combinational logic**. Its output depends on the current input bits. When the next letter arrives, the circuit can give a new answer. The count needs to survive that change.

### Try the bit comparison

Pick `B` or `A`. Find which positions differ, then check the XOR row. The counter can add one when that row is all zeros.

<div data-course-lab="bits">
  <p>Paper check: A is 01000001 and B is 01000010. Their XOR is 00000011. Comparing A with A gives 00000000.</p>
</div>

## Add one and keep the result

Binary addition works from right to left. In one column, `1 + 1` gives binary `10`. Write `0` in that column and carry `1` to the next. A **half adder** uses XOR for the sum bit and AND for the carry. A **full adder** also takes a carry from the previous column. Start with a count of `0011` and add `0001`. Follow the carries and check that the result is `0100`. [Fall 2024 full adders, pp. 16–18](../assets/materials/f24-digital-logic-1.pdf#page=16)

A **multiplexer (MUX)** chooses which input passes to its output. In our counter, the match signal makes that choice. A `0` selects the old count. A `1` selects the old count plus one. [Fall 2024 multiplexer, pp. 14–15](../assets/materials/f24-digital-logic-1.pdf#page=14)

A **register** holds a group of bits for the next turn of the loop. The 2024 diagram shows one storage circuit per bit. A shared **write enable** lets all of them take a new value. When writing is disabled, the register keeps its old bits. A circuit that uses a stored value from a previous step is an example of **sequential logic**. [Fall 2024 latch and register diagrams, pp. 27–28](../assets/materials/f24-digital-logic-1.pdf#page=27) · [Fall 2024 sequential logic, pp. 10–11](../assets/materials/f24-digital-logic-2.pdf#page=10)

<figure class="course-diagram">
  <ol class="course-flow">
    <li>Compare the letter with A</li>
    <li>Use the match bit to select the old count or the count plus one</li>
    <li>Store the selected count if writing is enabled</li>
  </ol>
  <figcaption>The stored count feeds back to the MUX for the next letter.</figcaption>
</figure>

### Trace the first four letters of `BANANA` { #check-your-understanding }

Start the four-bit count at `0000`. At the end of each step, the register saves the MUX output if write enable is on. For the last `A` in the table, turn it off. Work out what the MUX selects and what the register holds after each step. This trace adapts the classroom question about choosing between a new input and a stored value. [Fall 2024 classroom exercise 2, question 3](../assets/materials/f24-practice2.pdf#page=2)

| Letter | Match? | Write enable | Selected bits | Stored bits |
| --- | --- | --- | --- | --- |
| `B` | No | On | `0000` | `0000` |
| `A` | Yes | On | ? | ? |
| `N` | No | On | ? | ? |
| `A` | Yes | Off | ? | ? |

??? note "Check what changes and what stays stored"

    The first `A` selects `0001`, and the register saves it. For `N`, the MUX selects the old count, `0001`. At the last `A`, the MUX selects `0010`. The register still holds `0001` because the write is disabled. With writing enabled on that step, it would hold `0010`, as in the original loop.

### Try a register write

Recreate the first four rows. Before each clock edge, predict both the value the MUX selects and the value the register will keep. Turn off **Write enable** before the second `A`. Then turn writing back on and apply another edge with the same input.

<div data-course-lab="register">
  <p>Paper check: after B, A, N, the count is 0001. With the next A selected, the MUX outputs 0010. The register holds 0001 with writing disabled and takes 0010 on the next edge with writing enabled.</p>
</div>

## From memory to a register { #how-the-two-collections-fit }

An **address** is the number of a location in memory. The older memory diagram has two address bits, giving four choices. Each location holds three bits, so the diagram stores `4 × 3 = 12` bits in all. For the same idea at another size, try homework 2, question 3(a). How many bits can memory hold if an address has four bits and each location holds five bytes? [Fall 2024 memory diagrams, pp. 4–7](../assets/materials/f24-digital-logic-2.pdf#page=4) · [Fall 2024 homework 2, question 3](../assets/materials/f24-hw2.pdf#page=1)

??? note "Check the memory size"

    Four address bits give `2⁴ = 16` locations. Each holds `5 × 8 = 40` bits, so the total is `16 × 40 = 640` bits.

In the Little Computer 3 (LC-3), each memory address selects one 16-bit **word**. Its working registers also hold 16 bits. In our LC-3 character-counting examples, each letter takes one word. With eight more zeros on the left, `0100 0001` becomes `0000 0000 0100 0001`, written `x0041` in LC-3 notation. [Fall 2025 LC-3 registers and memory, pp. 10–14](../assets/materials/f25-ch03.pdf#page=10)

Try a first read using the letter we've been following. Suppose address `x4000` holds `x0041`. A **load** from that address into register `R1` copies the word `x0041` into `R1`. A different register might hold `x4000` to tell the processor where to read next. In Chapter 3, you'll see how an instruction tells the processor which address to use and which register to write. [Fall 2024 machine model, pp. 6–8](../assets/materials/f24-von-neumann.pdf#page=6) · [Chapter 3 load and operands](chapter-03.md#find-the-instructions-operands)

### Keep track of width and signed values

A count uses nonnegative values. LC-3 instructions can also contain signed numbers, such as `−1` to decrease a count. With four bits, the place values for **two's complement** are `−8, 4, 2, 1`. For `1110`, add `−8 + 4 + 2` to get `−2`. If you read those bits as an unsigned number, the leftmost place has value 8 and the number is 14. [Fall 2024 two's complement, pp. 24–29](../assets/materials/f24-representation-1.pdf#page=24)

To widen a two's-complement value, copy its leftmost bit into the extra positions. This is **sign extension**. Widen `1110` to eight bits and read the result as hex. Then try reading `1110000110` from the classroom sheet as unsigned and as ten-bit two's complement. [Fall 2024 sign extension, p. 5](../assets/materials/f24-representation-2.pdf#page=5) · [Fall 2024 classroom exercise 1, question 1(b)](../assets/materials/f24-practice1.pdf#page=1)

??? note "Check the signed values"

    Widening `1110` gives `1111 1110`, or `0xFE`. Its two's-complement value is still `−2`. The ten-bit pattern on the sheet is 902 as unsigned. Its leftmost bit weighs `−512` in two's complement, so its signed value is `902 − 1024 = −122`.

??? note "Try a mask and a small overflow"

    A **mask** uses AND to select which bits to keep. Try the lecture example `11000101 AND 00001111`. In each position where the mask has a `1`, the result copies the data bit. The result is `00000101`. [Fall 2024 bitwise AND example, p. 14](../assets/materials/f24-representation-2.pdf#page=14)

    For four-bit two's complement, the largest value is `0111`, or 7. Add `0001`. The four bits you get are `1000`, which represent `−8` in this format. The correct sum 8 is outside the range. That is **signed overflow**, even though this addition has no carry out of the leftmost bit. [Fall 2024 overflow, pp. 6–7](../assets/materials/f24-representation-2.pdf#page=6)

## Reading order

- **Read bits as numbers.** Use pages 14–19 for binary and 24–29 for two's complement. [Fall 2024 data representation I](../assets/materials/f24-representation-1.pdf#page=14) · [Download PDF](../assets/materials/f24-representation-1.pdf){: download="" }
- **Work with fixed widths.** Use pages 4–7 for signed operations and pages 13–16 for operations on individual bits. [Fall 2024 data representation II](../assets/materials/f24-representation-2.pdf#page=4) · [Download PDF](../assets/materials/f24-representation-2.pdf){: download="" }
- **Look up a letter.** Use pages 4–7 for ASCII and hexadecimal. [Fall 2024 data representation III](../assets/materials/f24-representation-3.pdf#page=4) · [Download PDF](../assets/materials/f24-representation-3.pdf){: download="" }
- **Follow a circuit.** Use pages 7–18 for gates, selection and addition, then pages 27–28 for registers. [Fall 2024 digital logic I](../assets/materials/f24-digital-logic-1.pdf#page=7) · [Download PDF](../assets/materials/f24-digital-logic-1.pdf){: download="" }
- **Follow the stored bits.** Use pages 4–7 for addresses and pages 10–11 for sequential circuits. [Fall 2024 digital logic II](../assets/materials/f24-digital-logic-2.pdf#page=4) · [Download PDF](../assets/materials/f24-digital-logic-2.pdf){: download="" }
- **Textbooks.** Chapters 2–3 of [Patt and Patel](sources.md#patt-and-patel) cover data and logic. [Nisan and Schocken](sources.md#nisan-and-schocken) have projects on gates and memory.

## Practice and projects

- **Read the same bits in several ways.** Try questions 1 and 3 in the [data representation classroom exercises](../assets/materials/f24-practice1.pdf). [Download PDF](../assets/materials/f24-practice1.pdf){: download="" }
- **Decode the full text.** Finish question 3 from the [data representation homework](../assets/materials/f24-hw1.pdf). [Download PDF](../assets/materials/f24-hw1.pdf){: download="" }
- **Trace a circuit that holds a value.** Try question 3 in the [digital logic classroom exercises](../assets/materials/f24-practice2.pdf#page=2). [Download PDF](../assets/materials/f24-practice2.pdf){: download="" }
- **Work out another memory size.** Try question 3(b) in the [digital logic homework](../assets/materials/f24-hw2.pdf). [Download PDF](../assets/materials/f24-hw2.pdf){: download="" }

??? note "Original solutions"

    - [Data representation classroom solutions](../assets/materials/f24-practice1-solution.pdf). [Download PDF](../assets/materials/f24-practice1-solution.pdf){: download="" }
    - [Data representation homework solutions](../assets/materials/f24-hw1-solution.pdf). [Download PDF](../assets/materials/f24-hw1-solution.pdf){: download="" }
    - [Digital logic classroom solutions](../assets/materials/f24-practice2-solution.pdf). [Download PDF](../assets/materials/f24-practice2-solution.pdf){: download="" }
    - [Digital logic homework solutions](../assets/materials/f24-hw2-solution.pdf). [Download PDF](../assets/materials/f24-hw2-solution.pdf){: download="" }

**Continue with [Chapter 3 · LC-3 components and ISA](chapter-03.md).**
