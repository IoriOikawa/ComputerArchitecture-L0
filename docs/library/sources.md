# Sources and coverage

## Attribution

The main chapter PDFs identify **Fengkai Wang (Iori Oikawa), Drew University, Fall 2025**. Many lectures and assignments in the earlier collection identify **Andy Siyuan Feng**. Original attribution and source notices remain in the files. A file's folder year and its internal year may differ; “earlier collection” refers to the `Past Material - 24` source folder.

This index does not relicense third-party teaching materials under the website code license. Preserve the individual files' authorship and notices when adapting them.

## Recommended textbooks

Both Drew syllabi name Patt and Patel's book. The Fall 2025 slide recommendations add a hardware building path and an advanced architecture text. Choose by topic and edition from the readings below. [Fall 2025 reading slides, pages 3–6](../assets/materials/f25-ch01.pdf#page=3)

### Patt and Patel

Yale N. Patt and Sanjay J. Patel, *Introduction to Computing Systems: From Bits & Gates to C/C++ & Beyond*. The web chapters use the third edition's numbering. If you have the second edition, look up the topic by name. [McGraw Hill third-edition contents](https://www.mheducation.com/highered/product/Introduction-to-Computing-Systems-From-Bits-and-Gates-to-C-C%2B%2B-and-Beyond-Patt.html)

| Start from this site | Look up in the book |
| --- | --- |
| [Chapter 0](chapter-00.md) | Chapter 1 for computing and abstraction |
| [Foundations](foundations.md) | Chapters 2–3 for data representation and logic |
| [Chapter 3](chapter-03.md) | Chapters 4–5 and Appendix A for the stored-program model and LC-3 |
| [Chapters 4](chapter-04.md) and [5](chapter-05.md) | Chapters 6–7 for programming and assembly |
| [Chapter 6](chapter-06.md) | Chapters 7–10 for assembly, data structures, input/output and a calculator |
| [Chapter 7](chapter-07.md) | Chapters 11–15 for C, control, functions and debugging |
| [Chapter 8](chapter-08.md) | Chapter 16 for pointers and arrays |
| [C extensions](c-extensions.md) | Chapters 17–19 for recursion, file I/O and dynamic structures |

### Nisan and Schocken

Noam Nisan and Shimon Schocken, *The Elements of Computing Systems*. Use Projects 1 and 3 to build gates and memory after [Foundations](foundations.md). After [Chapter 6](chapter-06.md), try Project 6 for an assembler or Project 7 for a stack-based virtual machine. The projects use the book's Hack architecture and its own instruction formats. [MIT Press second edition](https://www.penguinrandomhouse.com/books/653507/the-elements-of-computing-systems-second-edition-by-noam-nisan-and-shimon-schocken/) · [Nand to Tetris projects](https://www.nand2tetris.org/course)

### Hennessy and Patterson

John L. Hennessy and David A. Patterson, *Computer Architecture: A Quantitative Approach*, sixth edition. Chapter 1 extends the course's performance exercises. Read Chapter 2 for cache and memory, Chapter 3 for instruction scheduling, and Chapter 4 for vector, SIMD and GPU architectures. [Morgan Kaufmann sixth edition](https://shop.elsevier.com/books/computer-architecture/hennessy/978-0-12-811905-1) · [Map from L0 to L1](level-1.md)

## What is included

- All 11 Fall25 chapter PDF readings, including Chapter 5+ and the distinct Chapter 5 alternate.
- The earlier lecture PDFs and four C-topic decks available only as PPTX.
- Identified teaching assignments, classroom exercises, project briefs, original solutions and selected examples.
- A recursion assignment available only as LaTeX source, explicitly labeled as a draft.

The downloadable files are unmodified copies. The repository's `materials/catalog.json` records the original relative path and SHA-256 for each file; `materials/source-inventory.json` records teaching-source variants and their disposition.

## What still needs reconciliation

Individual Fall25 `Lecture N.key` files and other Keynote originals remain in the original course folder. This pass used the grouped chapter PDFs as the reading edition. It did not extract every Keynote slide or establish that each lecture draft is fully represented by its chapter PDF. Editable PPTX counterparts of existing PDFs are recorded as sources, without assuming that they are identical.

Other Assignment 0 and C-project exports remain recorded as alternatives. Mixed student-submission folders, grades, exams, installers and photographs are outside this import. Third-party reference excerpts in the assignment folder have not been promoted to authored course chapters.

## Using the archive

The web chapters combine the Fall 2025 and earlier lessons with worked examples and self-checks. Links beside an explanation point to the relevant PDF page. If your viewer opens the cover, use the page number in the link text. Page 1 is the cover. Each chapter's reading section links to the complete source decks and practice. Search indexes the web text. Historical deadlines and classroom platforms remain visible inside the preserved originals. Known corrections are collected on the [errata page](errata.md).

## Download inventory

| Collection | Resource | Role | Original filename |
| --- | --- | --- | --- |
| Fall25 | [Why computer architecture?](../assets/materials/f25-ch00.pdf) | lecture | `CSCI260_Fall25_Chapter0.pdf` |
| Fall25 | [History, design tradeoffs and performance](../assets/materials/f25-ch01.pdf) | lecture | `CSCI260_Fall25_Chapter1.pdf` |
| Fall25 | [Measuring computers](../assets/materials/f25-ch02.pdf) | lecture | `CSCI260_Fall25_Chapter2.pdf` |
| Fall25 | [LC-3 components and ISA](../assets/materials/f25-ch03.pdf) | lecture | `CSCI260_Fall25_Chapter3.pdf` |
| Fall25 | [Programming in LC-3](../assets/materials/f25-ch04.pdf) | lecture | `CSCI260_Fall25_Chapter4.pdf` |
| Fall25 | [Control flow and hazards](../assets/materials/f25-ch05.pdf) | lecture | `CSCI260_Fall25_Chapter5.pdf` |
| Fall25 | [Assembly, subroutines and abstract data structures](../assets/materials/f25-ch06.pdf) | lecture | `CSCI260_Fall25_Chapter6.pdf` |
| Fall25 | [Introduction to high-level languages](../assets/materials/f25-ch07.pdf) | lecture | `Chapter 7.pdf` |
| Fall25 | [C programming, indirection and pointers](../assets/materials/f25-ch08.pdf) | lecture | `Chapter 8.pdf` |
| Fall25 | [Chapter 5+: From machine code to assembly](../assets/materials/f25-ch05-assembly.pdf) | lecture | `CSCI260_Fall25_Chapter5Plus.pdf` |
| Fall25 | [Chapter 5 alternate: worked example and pipeline hazards](../assets/materials/f25-ch05-hazards.pdf) | lecture | `CSCI260_Fall25_Chapter5拷貝.pdf` |
| Earlier collection | [Data representation I: binary and signed values](../assets/materials/f24-representation-1.pdf) | lecture | `Representation1.pdf` |
| Earlier collection | [Data representation II: operations, overflow and floating point](../assets/materials/f24-representation-2.pdf) | lecture | `Representation2.pdf` |
| Earlier collection | [Data representation III: ASCII and hexadecimal](../assets/materials/f24-representation-3.pdf) | lecture | `Representation3.pdf` |
| Earlier collection | [Digital logic I: gates, circuits and registers](../assets/materials/f24-digital-logic-1.pdf) | lecture | `Digital_Logic1.pdf` |
| Earlier collection | [Digital logic II: memory and state machines](../assets/materials/f24-digital-logic-2.pdf) | lecture | `Digital_Logic2.pdf` |
| Earlier collection | [The von Neumann model and instruction cycle](../assets/materials/f24-von-neumann.pdf) | lecture | `vonNeumannModel.pdf` |
| Earlier collection | [LC-3 instruction and addressing examples](../assets/materials/f24-lc3-instructions.pdf) | lecture | `LC3_Ins.pdf` |
| Earlier collection | [LC-3 programming and debugging](../assets/materials/f24-lc3-programming.pdf) | lecture | `LC3_Programming.pdf` |
| Earlier collection | [Assembly format and symbol tables](../assets/materials/f24-assembly.pdf) | lecture | `Assembly_Programming.pdf` |
| Earlier collection | [Linux command-line lecture](../assets/materials/f24-linux.pdf) | lecture | `LinuxCommands.pdf` |
| Earlier collection | [Linux command reference sheet](../assets/materials/f24-linux-sheet.pdf) | lecture | `CSCI260_LinuxCommands.pdf` |
| Earlier collection | [Earlier C warm-up exercise variant](../assets/materials/f24-c-warmup-legacy.pdf) | practice | `CSCI260_InClass6_C_Warmup.pdf` |
| Earlier collection | [Standard I/O and files in C](../assets/materials/f24-io-files.pdf) | lecture | `IO_File.pdf` |
| Earlier collection | [Pointers I: addresses and function arguments](../assets/materials/f24-pointers-1.pdf) | lecture | `Pointers1.pdf` |
| Earlier collection | [Pointers II: arrays and lifetime](../assets/materials/f24-pointers-2.pdf) | lecture | `Pointers2.pdf` |
| Earlier collection | [Structures and dynamic allocation](../assets/materials/f24-structs.pdf) | lecture | `Struct_Datatype.pdf` |
| Earlier collection | [Linked lists in C](../assets/materials/f24-linked-lists.pdf) | lecture | `LinkedList.pdf` |
| Earlier collection | [C basics](../assets/materials/f24-c-basics.pptx) | lecture | `C Basics.pptx` |
| Earlier collection | [Control structures in C](../assets/materials/f24-c-controls.pptx) | lecture | `C Controls.pptx` |
| Earlier collection | [C functions and runtime stack](../assets/materials/f24-c-functions.pptx) | lecture | `C Functions.pptx` |
| Earlier collection | [IDE and debugging](../assets/materials/f24-c-debugging.pptx) | lecture | `IDE_Debugging.pptx` |
| Fall25 | [Assignment 0: LC-3 Survival Kit](../assets/materials/f25-a0.pdf) | assignment | `Assignment0_Survival_Kit.pdf` |
| Fall25 | [Assignment 1: Fibonacci](../assets/materials/f25-a1.pdf) | assignment | `Assignment1.pdf` |
| Fall25 | [Assignment 2: arrays and linked lists in LC-3](../assets/materials/f25-a2.pdf) | assignment | `Assignment2.pdf` |
| Fall25 | [Project: stack-based LC-3 calculator](../assets/materials/f25-lc3-project.pdf) | assignment | `AssemblyProject_Calculator.pdf` |
| Fall25 | [Project: expression calculator in C](../assets/materials/f25-c-project.pdf) | assignment | `CProject_Calculator.pdf` |
| Fall25 | [C calculator assignment source](../assets/materials/f25-c-project-source.md.txt) | assignment-source | `CProject.md` |
| Earlier collection | [HW1: Data representation](../assets/materials/f24-hw1.pdf) | assignment | `CSCI260_HW1_Fall24.pdf` |
| Earlier collection | [HW1: original solution](../assets/materials/f24-hw1-solution.pdf) | solution | `CSCI260_HW1_Fall24Sol.pdf` |
| Earlier collection | [HW2: Digital logic](../assets/materials/f24-hw2.pdf) | assignment | `CSCI260_HW2_Fall24.pdf` |
| Earlier collection | [HW2: original solution](../assets/materials/f24-hw2-solution.pdf) | solution | `CSCI260_HW2_Fall24Sol.pdf` |
| Earlier collection | [HW3: von Neumann model and LC-3](../assets/materials/f24-hw3.pdf) | assignment | `CSCI260_HW3_Fall24.pdf` |
| Earlier collection | [HW3: original solution](../assets/materials/f24-hw3-solution.pdf) | solution | `CSCI260_HW3_Fall24Sol.pdf` |
| Earlier collection | [HW4: LC-3 assembly: bit counting and tracing](../assets/materials/f24-hw4.pdf) | assignment | `CSCI260_HW4_Fall24.pdf` |
| Earlier collection | [HW4: original solution](../assets/materials/f24-hw4-solution.pdf) | solution | `CSCI260_HW4_Fall24Sol.pdf` |
| Earlier collection | [HW5: LC-3 assembly: division and GCD](../assets/materials/f24-hw5.pdf) | assignment | `CSCI260_HW5_Fall24.pdf` |
| Earlier collection | [HW5: original solution](../assets/materials/f24-hw5-solution.pdf) | solution | `CSCI260_HW5_Fall24Sol.pdf` |
| Earlier collection | [HW6: C: decimal to two’s complement](../assets/materials/f24-hw6.pdf) | assignment | `CSCI260_HW6_Fall24.pdf` |
| Earlier collection | [HW7: C: Caesar cipher with file I/O](../assets/materials/f24-hw7.pdf) | assignment | `CSCI260_HW7_Fall24.pdf` |
| Earlier collection | [Data representation classroom exercises](../assets/materials/f24-practice1.pdf) | practice | `CSCI260_InClass1_DataRep_F24.pdf` |
| Earlier collection | [Data representation original solutions](../assets/materials/f24-practice1-solution.pdf) | solution | `CSCI260_InClass1_DataRep_F24Sol.pdf` |
| Earlier collection | [Digital logic classroom exercises](../assets/materials/f24-practice2.pdf) | practice | `CSCI260_InClass2_DigiLogic_F24.pdf` |
| Earlier collection | [Digital logic original solutions](../assets/materials/f24-practice2-solution.pdf) | solution | `CSCI260_InClass2_DigiLogic_F24Sol.pdf` |
| Earlier collection | [LC-3 bit operations classroom exercises](../assets/materials/f24-practice3.pdf) | practice | `CSCI260_InClass3_LC3_F24.pdf` |
| Earlier collection | [C warm-up classroom exercises](../assets/materials/f24-practice4.pdf) | practice | `CSCI260_InClass4_C_Warmup_F24.pdf` |
| Earlier collection | [C pointers classroom exercises](../assets/materials/f24-practice5.pdf) | practice | `CSCI260_InClass5_Pointers_Fall24.pdf` |
| Earlier collection | [C pointers original solutions](../assets/materials/f24-practice5-solution.pdf) | solution | `CSCI260_InClass5_Pointers_Fall24Sol.pdf` |
| Earlier collection | [Project: Caesar cipher in LC-3](../assets/materials/f24-lc3-project.pdf) | assignment | `CSCI260_LC3Project_Fall24.pdf` |
| Earlier collection | [Project: library borrowing system in C](../assets/materials/f24-c-project.pdf) | assignment | `CSCI260_CProject_Fall24.pdf` |
| Earlier collection | [Linked-list project starter](../assets/materials/f24-c-template.c) | example | `LL_Template.c` |
| Earlier collection | [Linked-list project original completed example](../assets/materials/f24-c-template-complete.c) | solution | `LL_Template_complete.c` |
| Earlier collection | [Two’s-complement converter original solution](../assets/materials/f24-twos-complement.c) | solution | `TwosComp_Sol.c` |
| Earlier collection | [Caesar cipher original solution](../assets/materials/f24-caesar.c) | solution | `Caesar_Sol.c` |
| Earlier collection | [Bit rotation original example](../assets/materials/f24-rotate.txt) | solution | `RightRotation.txt` |
| Earlier collection | [Bit reversal original example](../assets/materials/f24-reverse.txt) | solution | `ReverseString.txt` |
| Earlier collection | [Character-counting example](../assets/materials/f24-count-occurrences.txt) | example | `CountOccurrences.txt` |
| Earlier collection | [Character-counting input data](../assets/materials/f24-count-input.txt) | example | `InputFile.txt` |
| Earlier collection | [Structure example](../assets/materials/f24-struct-example.c) | example | `struct_datatype.c` |
| Earlier collection | [Original character arithmetic example](../assets/materials/f24-c-bitwise.c) | example | `bitwise.c` |
| Earlier collection | [Original division and conversion example](../assets/materials/f24-c-divs.c) | example | `divs.c` |
| Earlier collection | [Original data-type experiment](../assets/materials/f24-c-test.c) | example | `test.c` |
| Earlier collection | [Recursion and palindrome exercise (LaTeX source)](../assets/materials/f24-recursion-source.tex) | assignment-source | `main.tex` |
