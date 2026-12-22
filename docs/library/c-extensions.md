# C extensions · Files, structures, linked lists and recursion

In Chapter 8, you moved a pointer through `BANANA` until it reached the string's final zero. Here you'll read the same letters from a file. Then you'll put three of those letters in a linked list, follow the links and release each node. Finish by counting the list again with a recursive function. [Chapter 8 pointer trace](chapter-08.md#walk-within-an-array)

## Read from a named file

The 2024 I/O lecture opens a file, checks that it opened and closes it when the work is done. Here `fopen` opens the filename in `argv[1]`, the first argument after the program name. The mode `"r"` opens an existing file for reading. On success, you get a `FILE *`. This is the pointer you pass to the C library when you want to read from that stream. If opening fails, you get `NULL`. [Fall 2024 file operations, pp. 12–14](../assets/materials/f24-io-files.pdf#page=12)

Before you run it, trace the first two reads. The `B` leaves the count at 0. The first `A` makes it 1. Keep going through the remaining letters and the newline. What will the count be when the next read reports the end of the file?

Save the program as `filecount.c`. Keep the result of `fgetc` in an `int` so it can hold either a character or `EOF`. After the loop, `ferror` tells you whether a read error caused it to stop. The program closes the stream on either path. [C library character input](https://sourceware.org/glibc/manual/latest/html_node/Character-Input.html) · [End of file and errors](https://sourceware.org/glibc/manual/latest/html_node/EOF-and-Errors.html)

```c
#include <stdio.h>

int main(int argc, char *argv[])
{
    FILE *input;
    int ch;
    unsigned long count = 0;

    if (argc != 2) {
        fputs("Usage: filecount FILE\n", stderr);
        return 1;
    }

    input = fopen(argv[1], "r");
    if (input == NULL) {
        perror(argv[1]);
        return 1;
    }

    while ((ch = fgetc(input)) != EOF) {
        if (ch == 'A') {
            count += 1;
        }
    }

    if (ferror(input)) {
        fputs("Could not read the input.\n", stderr);
        fclose(input);
        return 1;
    }

    if (fclose(input) == EOF) {
        fputs("Could not close the input.\n", stderr);
        return 1;
    }
    printf("%lu\n", count);
    return 0;
}
```

Run these commands in the folder with `filecount.c`. The second command creates a file with `BANANA` and a newline. [Chapter 7 C90 build](chapter-07.md#build-and-run-it-from-a-shell)

```sh
cc -std=c90 -pedantic-errors -Wall -Wextra filecount.c -o filecount
printf 'BANANA\n' > banana.txt
./filecount banana.txt
```

It prints `3`. In Chapter 8, a zero character marked the end of the string in memory. Here the newline is another character to check. The read after it returns `EOF`, and the loop ends.

### Check an empty file and a missing file { #check-your-understanding }

Make a separate empty file and try a name that does not exist in your folder. Predict which run prints a count. If you already have a file named `missing.txt`, use a different name for the second run.

```sh
printf '' > banana-empty.txt
./filecount banana-empty.txt
./filecount missing.txt
```

??? note "Check what each run reports"

    The empty file opens successfully. Its first read returns `EOF`, so the program prints `0`. The missing file fails at `fopen`, and the program reports the problem before reading any characters.

??? note "Try the 2024 word and line examples"

    The lecture compares reading a character, a word and a line. Suppose your file holds `BANANA APPLE` followed by a newline. What would the first read give you with each approach? [Fall 2024 formatted and line input, pp. 15–21](../assets/materials/f24-io-files.pdf#page=15)

    | Read | First result |
    | --- | --- |
    | `fgetc(input)` | The letter `B`. The counting loop keeps reading the space and newline as well as the letters. |
    | `fscanf(input, "%19s", word)` with `char word[20]` | The word `BANANA`. The field width leaves room for the final zero. Check that the call returns 1 before using `word`. |
    | `fgets(line, sizeof line, input)` with `char line[80]` | The whole line for this input, including its newline and a final zero added by `fgets`. Use `line` after a successful read. |

    Try `printf 'BANANA APPLE\n' > two-words.txt` and run `./filecount two-words.txt`. This time you should get 4. [File input reading note](errata.md#file-input-examples)

## Build and release a list

For the next example, take the first three letters of `BANANA` and put them directly in the program. Give each letter its own **node**. A `struct` groups fields in one object. Our `struct Node` holds a letter and an address called `next`. Use `.` to access a field in a struct variable. If `node` points to a struct, `node->letter` means `(*node).letter`. The 2024 lecture uses the same two forms to access fields in a student record. [Fall 2024 structures, pp. 9–14](../assets/materials/f24-structs.pdf#page=9)

`head` points to the first node. Each `next` points to the following node. The last node's `next` is `NULL`. The nodes can live at different addresses, so you reach the next one by reading its link. The LC-3 list used a word in each node for that same job. [Fall 2024 list layout and traversal, pp. 2–6](../assets/materials/f24-linked-lists.pdf#page=2) · [Chapter 6 list in LC-3 memory](chapter-06.md#compare-arrays-and-linked-lists-in-memory)

### Create the nodes at the front

Start with `head = NULL`. In `push_front`, `malloc(sizeof *node)` reserves enough memory for one node. If it returns `NULL`, the function reports failure to the caller. Otherwise it sets the letter, points `next` to the old head, and makes the new node the head. [Fall 2024 allocation example, pp. 13–14](../assets/materials/f24-structs.pdf#page=13) · [C library allocation](https://sourceware.org/glibc/manual/latest/html_node/Basic-Allocation.html)

The caller passes `&head`. Because `head` is a `struct Node *`, its address has type `struct Node **`. Inside the function, assigning to `*head` updates the caller's pointer. In Chapter 8, you passed `&a` to let the swap write to `a` in the same way. [Fall 2024 passing the address of the head, pp. 9–11](../assets/materials/f24-linked-lists.pdf#page=9) · [Chapter 8 integer swap](chapter-08.md#swap-two-values-through-their-addresses)

On paper, start with an empty list and push `N`, then `A`, then `B`. Draw what `head` and each `next` point to after every push. Which letter will the traversal visit first?

??? note "Check the links after each push"

    | Letter just added | Links from `head` |
    | --- | --- |
    | `N` | `N → NULL` |
    | `A` | `A → N → NULL` |
    | `B` | `B → A → N → NULL` |

    Each new letter goes at the front, so the traversal starts at `B`.

### Follow `next` and free each node

Save this as `list.c`. Read the `for` loop first. A pointer named `current` starts at `head`. Each pass checks the letter and advances with `current = current->next`. Which node does `current` reach after `B`? Keep tracing and predict the count at `NULL`. [Fall 2024 list traversal, p. 6](../assets/materials/f24-linked-lists.pdf#page=6)

```c
#include <stdio.h>
#include <stdlib.h>

struct Node {
    char letter;
    struct Node *next;
};

static int push_front(struct Node **head, char letter)
{
    struct Node *node = malloc(sizeof *node);

    if (node == NULL) {
        return 0;
    }
    node->letter = letter;
    node->next = *head;
    *head = node;
    return 1;
}

static void clear_list(struct Node **head)
{
    while (*head != NULL) {
        struct Node *old = *head;

        *head = old->next;
        free(old);
    }
}

int main(void)
{
    struct Node *head = NULL;
    const struct Node *current;
    unsigned long count = 0;

    if (!push_front(&head, 'N') || !push_front(&head, 'A') ||
        !push_front(&head, 'B')) {
        fputs("Could not allocate a node.\n", stderr);
        clear_list(&head);
        return 1;
    }

    for (current = head; current != NULL; current = current->next) {
        printf("%c\n", current->letter);
        if (current->letter == 'A') {
            count += 1;
        }
    }
    printf("A count: %lu\n", count);

    clear_list(&head);
    return 0;
}
```

```sh
cc -std=c90 -pedantic-errors -Wall -Wextra list.c -o list
./list
```

The program prints `B`, `A` and `N` on separate lines, then `A count: 1`. The loop reaches `NULL` after reading `N`'s link. The variable `head` still points to `B` when traversal ends.

To release the list, `clear_list` first moves the caller's head to `old->next`, then frees `old`. On the first pass, the head moves from `B` to `A` while `B` is still alive. You can then give back `B`'s memory. Repeat until `head` is `NULL`. If an allocation failed during setup, this same loop releases the nodes that were already added. [Fall 2024 removal steps, pp. 14–15](../assets/materials/f24-linked-lists.pdf#page=14) · [C library on freeing a chain of nodes](https://sourceware.org/glibc/manual/latest/html_node/Freeing-after-Malloc.html)

??? note "Print the order in which the nodes are freed"

    In `clear_list`, add `printf("Free %c\n", old->letter);` just before `free(old)`. Rebuild and run. The last three lines should be `Free B`, `Free A` and `Free N`, in that order.

??? note "Try the removal in the 2024 borrowing project"

    On page 2, the node for `Computer Architecture` is between `Calculus II` and `Calculus III`. Before freeing that node, which link must the removal change? [Fall 2024 borrowing project, p. 2](../assets/materials/f24-c-project.pdf#page=2)

    `Calculus II`'s `next` should point to `Calculus III`. After that change, following links from the head skips `Computer Architecture`, and you can free the removed node.

## Follow a recursive call in both directions

The loop counted one node at a time. A **recursive** function calls itself for the rest of the list. At each node, count 1 if the letter is `A`, then add the count from `next`. When the pointer is `NULL`, there are no nodes left. That is the **base case**, where the function returns without making another call. [Chapter 6 nested calls](chapter-06.md#call-a-routine-that-calls-another-routine)

For `B → A → N → NULL`, write one row for each call. What does the call on `NULL` return? Then trace back through `N`, `A` and `B`. Each call has its own `here` value to add when the next call returns.

```c
static unsigned long count_a_recursive(const struct Node *node)
{
    unsigned long here = 0;

    if (node == NULL) {
        return 0;
    }
    if (node->letter == 'A') {
        here = 1;
    }
    return here + count_a_recursive(node->next);
}
```

To check your trace, put this function just before `main` in `list.c`. Add the line below after the print of `A count`, while the list is still available. Rebuild and run again.

```c
printf("Recursive count: %lu\n", count_a_recursive(head));
```

??? note "Check the return values"

    | Current node | Count returned |
    | --- | --- |
    | `NULL` | 0 |
    | `N` | `0 + 0 = 0` |
    | `A` | `1 + 0 = 1` |
    | `B` | `0 + 1 = 1` |

    The new line prints `Recursive count: 1`. Both versions stop at `NULL`. In the recursive version, the waiting calls add their values on the way back.

??? note "Try the archived palindrome exercise"

    The earlier recursion draft asks you to check whether a string reads the same from both ends. Use a pointer to the first character to check and a length. Start with the base case. A length of 0 or 1 passes. Otherwise, compare the first and last characters. If they match, which pointer and length should the next call receive? Try `"level"` and `"abca"`. [Earlier recursion draft, question 2](../assets/materials/f24-recursion-source.tex)

    Pass `text + 1` and `length - 2` to check the inside of the same array. For `"level"`, both pairs match and the call reaches length 1. For `"abca"`, the outside `a`s match, then the comparison of `b` and `c` fails.

## Reading order

- [Standard I/O and files in C](../assets/materials/f24-io-files.pdf) (22 pages · PDF · 148 KiB). [Download PDF](../assets/materials/f24-io-files.pdf){: download="" }. Standard I/O, file handles and formatted/unformatted reads and writes.
- [Structures and dynamic allocation](../assets/materials/f24-structs.pdf) (14 pages · PDF · 97 KiB). [Download PDF](../assets/materials/f24-structs.pdf){: download="" }. User-defined structures and dynamic allocation.
- [Linked lists in C](../assets/materials/f24-linked-lists.pdf) (16 pages · PDF · 185 KiB). [Download PDF](../assets/materials/f24-linked-lists.pdf){: download="" }. Traversal and list operations using C structures.
- [Patt and Patel](sources.md#patt-and-patel), Chapters 17–19, develops the recursion, input/output and dynamic structures used here.

## Cross-language projects

| Earlier work | Extension | What to compare |
| --- | --- | --- |
| LC-3 character I/O and loops | C file-based Caesar cipher | Character processing, input boundaries and control flow |
| LC-3 arrays and linked lists | C linked-list borrowing system | Data layout, indirection and updates |
| LC-3 calculator | C expression calculator | Representation and evaluation strategy; the two projects have different input languages |
| Subroutines and register saving | Recursion exercise | How repeated calls preserve state |

## Additional source material

- [Structure example](../assets/materials/f24-struct-example.c) (C · 1 KiB). Original structure demonstration.
- [Linked-list project starter](../assets/materials/f24-c-template.c) (C · 4 KiB). Project starter. It does not yet contain every field required by the borrowing-system specification; see the source note below.

!!! note "Starter/specification mismatch"
    The borrowing project also needs a flag for reserved books. Add that field when adapting the archived `LibRec` starter, which has fields for the title, deadline and next node.

## Archived recursion exercise { #recursion-as-a-next-topic }

The archive contains a LaTeX draft dated 2022. In question 1, an argument below 1 returns 0. For each positive argument, the function adds 1 to the next call's result. Start at 6. Subtract 1 from even arguments and 2 from odd arguments. How many calls contribute 1? Try the same trace from the draft's starting value of 20. [Recursion exercise draft](../assets/materials/f24-recursion-source.tex) · [Archive note](errata.md#assignment-and-source-caveats)

??? note "Check the counting exercise"

    Starting at 6 gives `6 → 5 → 3 → 1 → −1`. Four positive calls contribute, so the result is 4. Starting at 20 gives the initial even call and ten positive odd calls, from 19 down to 1. The result is 11.

## Practice and projects

- [HW7: C: Caesar cipher with file I/O](../assets/materials/f24-hw7.pdf) (1 pages · PDF · 70 KiB). [Download PDF](../assets/materials/f24-hw7.pdf){: download="" }. Caesar cipher with string processing and file I/O.
- [Project: library borrowing system in C](../assets/materials/f24-c-project.pdf) (2 pages · PDF · 95 KiB). [Download PDF](../assets/materials/f24-c-project.pdf){: download="" }. Start with a list of two records. Check that ordinary loans stay in due-date order and reserved books go at the end before adding removal.
- [Project: expression calculator in C](../assets/materials/f25-c-project.pdf) (6 pages · PDF · 33 KiB). [Download PDF](../assets/materials/f25-c-project.pdf){: download="" }. String-based expression calculator with precedence.
- [C calculator assignment source](../assets/materials/f25-c-project-source.md.txt) (TXT · 9 KiB). Editable assignment text, provided as a text download.

??? note "Original solutions and examples"

    Try the exercises first. These are archived teaching files; their code and answers have not all been revalidated.

    - [Caesar cipher original solution](../assets/materials/f24-caesar.c) (C · 4 KiB).
    - [Linked-list project original completed example](../assets/materials/f24-c-template-complete.c) (C · 3 KiB).


The source files retain their dates and classroom instructions. [Source notes](sources.md) · [Known corrections](errata.md)

The file counter reads one character at a time. Next, follow the reads of the in-memory `BANANA` string and see why several neighboring bytes can arrive together. [Continue to Chapter 9 · Why caches help](cache.md) · [Browse all assignments](assignments.md)
