# C extensions · Files, structures, linked lists and recursion

Use C pointers to work with files, build and release linked lists, and trace what each call needs in a recursive function. The 2024 lectures and exercises extend the Fall 2025 sequence here.

**Before you begin** Build the [Chapter 8 pointer example](chapter-08.md#follow-a-pointer-to-its-object) and review [what a call saves](chapter-06.md#call-a-routine-that-calls-another-routine).

## Read from a named file

In Chapter 7, the shell picked which file fed standard input. In C, you can open a file yourself with `fopen`. It returns a `FILE *`, a handle that the C library uses to track the stream. The mode `"r"` opens the file for text reading. Check the result before attempting to read.

The earlier lecture compares the modes `"r"`, `"w"` and `"a"`. Use `"r"` for an existing input file. Opening with `"w"` creates an empty file or clears the existing contents. Opening with `"a"` writes at the end. A relative filename is resolved from the program's working directory. [2024 collection, file modes, pp. 12–14](../assets/materials/f24-io-files.pdf#page=12)

Save the program as `filecount.c` and [build it as C90](chapter-07.md#build-and-run-it-from-a-shell) with output name `filecount`. Use `./filecount sample.txt` on the Chapter 7 sample. Expect 3. The shell provides the filename through `argv[1]`, so the program first checks that the argument is present.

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

Store each read in an `int` so you can distinguish a byte value from `EOF`. Check `ferror` while the stream is open, then close it when you finish. Try an empty file and a name that does not exist to see how the program distinguishes zero matches from an open failure. [GNU C Library on end-of-file and errors](https://sourceware.org/glibc/manual/latest/html_node/EOF-and-Errors.html)

The same lecture reads text at three levels. Pick the one that matches what you want to do. [2024 collection, formatted and unformatted input, pp. 15–22](../assets/materials/f24-io-files.pdf#page=15)

| Unit of input | How to use it |
| --- | --- |
| Character | `fgetc(input)` returns the next character or `EOF`. Spaces and newlines count as characters. |
| Word or field | For `char word[20]`, `fscanf(input, "%19s", word)` reads up to 19 non-whitespace characters and adds a terminator. Check for one successful assignment. |
| Line or part of a line | With `char line[80]`, `fgets(line, sizeof line, input)` reads at most 79 characters. It keeps the newline when it fits and appends a terminator. Check for a null result and handle long lines if the full line is needed. |

For formatted input, the stream is a `FILE *` and each conversion needs a suitable destination. See the [2024 I/O reading note](errata.md#file-input-examples).

## Build and release a list

A `struct` groups related fields in a single object. Here, each `struct Node` contains an integer and a pointer to the next node. This is the same layout idea as [the LC-3 list in Chapter 6](chapter-06.md#compare-arrays-and-linked-lists-in-memory). C uses the declared field types to find their locations. Access a field with `node->value` when `node` is a pointer.

The earlier structure lecture groups a student's name, ID and graduation flag. Apply `.` to a record and `->` to a pointer to the record. If `p` points to a record, `p->id` means `(*p).id`. A `char *` member holds an address. An array member such as `char name[50]` would hold 50 characters inside the record itself. Use `sizeof` on the whole structure when allocating one, since its layout can include padding. [2024 collection, Structures, pp. 3–13](../assets/materials/f24-structs.pdf#page=3)

The list starts with a null head. To insert at the front, allocate a node, connect it to the old head, then update the head. The caller passes `&head` so the function can change the pointer variable itself.

```c
#include <stdio.h>
#include <stdlib.h>

struct Node {
    int value;
    struct Node *next;
};

static int push_front(struct Node **head, int value)
{
    struct Node *node = malloc(sizeof *node);

    if (node == NULL) {
        return 0;
    }
    node->value = value;
    node->next = *head;
    *head = node;
    return 1;
}

static void clear(struct Node **head)
{
    while (*head != NULL) {
        struct Node *node = *head;

        *head = node->next;
        free(node);
    }
}

int main(void)
{
    struct Node *head = NULL;
    const struct Node *current;

    if (!push_front(&head, 4) || !push_front(&head, 9)) {
        clear(&head);
        return 1;
    }
    for (current = head; current != NULL; current = current->next) {
        printf("%d\n", current->value);
    }
    clear(&head);
    return 0;
}
```

Save this as `list.c`. Build it the same way with output name `list`. Running `./list` prints 9 and then 4 on separate lines. During cleanup, save the next address while the current node is still alive. Every successfully allocated node is released once. This also works when an allocation fails partway through building the list. [GNU C Library on allocation](https://sourceware.org/glibc/manual/latest/html_node/Basic-Allocation.html)

The 2024 list slides use `&head` for an append. With an empty list, assign the new node to `*head`. With an existing list, walk to the last node and set its `next`. For removal, find the outgoing node, reconnect the chain around it, and then release it. If the first node is removed, update `*head`. [2024 collection, Linked lists, pp. 8–15](../assets/materials/f24-linked-lists.pdf#page=8)

## Follow a recursive call in both directions

A function is **recursive** when it calls itself. Give it a base case that returns immediately and a recursive step that moves closer to that case. For small positive inputs, this function adds the integers from 1 through `n`.

```c
int sum_to(int n)
{
    if (n <= 0) {
        return 0;
    }
    return n + sum_to(n - 1);
}
```

For `sum_to(3)`, the calls descend from 3 to 2 to 1 to 0. The base case returns 0. The waiting calls then return 1, 3 and 6, in that order. Each call needs its own `n` after its child returns. This extends the [nested call in Chapter 6](chapter-06.md#call-a-routine-that-calls-another-routine).

In the HW8 counting draft, a positive even argument decreases by 1, and a positive odd argument decreases by 2. Each positive call returns one plus the next call's result. Starting at 6 gives `6 → 5 → 3 → 1 → −1`. The last call returns zero, so the result is 4. Use the same trace to try the original input of 20. [Earlier HW8 draft](../assets/materials/f24-recursion-source.tex)

## Check your understanding

1. Why can a successful run print 0 for an empty file while a missing file reports an error?
2. After pushing 4 and then 9 to the front of the list, where does the head point? Why does cleanup read `node->next` before calling `free`?
3. Adapt the 2024 palindrome task. When the string has length 0 or 1, return true. Otherwise compare the two ends. How can you ask the next call to check the inside without copying the string?

??? note "Answers"

    1. An empty file opens successfully and reaches the end without a match. A missing file fails at `fopen`, before the program can attempt a read.
    2. The head points to the node containing 9, which links to the node containing 4. After freeing 9's node, its fields are no longer available to read.
    3. After matching the ends, pass `text + 1` and `length - 2` to the next call. Because the base case comes first, both end positions are valid when you compare them. Try `""`, `"a"`, `"level"` and `"abca"`.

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
    The borrowing-system specification includes a reserved flag. The archived `LibRec` starter and completed example contain title, deadline and next fields, so they are useful starting points rather than complete implementations of that specification.

## Archived recursion exercise { #recursion-as-a-next-topic }

- [Recursion and palindrome exercise (LaTeX source)](../assets/materials/f24-recursion-source.tex) (TEX · 3 KiB). The archive preserves the HW8 draft as found, with its internal HW6 heading and a duplicate opening brace. Try the web self-check first, then trace the draft's counting problem by writing one row per call.

## Practice and projects

- [HW7: C: Caesar cipher with file I/O](../assets/materials/f24-hw7.pdf) (1 pages · PDF · 70 KiB). [Download PDF](../assets/materials/f24-hw7.pdf){: download="" }. Caesar cipher with string processing and file I/O.
- [Project: library borrowing system in C](../assets/materials/f24-c-project.pdf) (2 pages · PDF · 95 KiB). [Download PDF](../assets/materials/f24-c-project.pdf){: download="" }. Start with a list of two records. Check that ordinary loans stay in due-date order and reserved books go at the end before adding removal.
- [Project: expression calculator in C](../assets/materials/f25-c-project.pdf) (6 pages · PDF · 33 KiB). [Download PDF](../assets/materials/f25-c-project.pdf){: download="" }. String-based expression calculator with precedence.
- [C calculator assignment source](../assets/materials/f25-c-project-source.md.txt) (TXT · 9 KiB). Editable assignment text, provided as a text download.

??? note "Original solutions and examples"

    Try the exercises first. These are archived teaching files; their code and answers have not all been revalidated.

    - [Caesar cipher original solution](../assets/materials/f24-caesar.c) (C · 4 KiB).
    - [Linked-list project original completed example](../assets/materials/f24-c-template-complete.c) (C · 3 KiB).


Original files retain historical dates and course instructions. Use them as archived learning materials; see [source notes](sources.md) and [known corrections](errata.md).

**Continue:** [Browse all assignments](assignments.md)
