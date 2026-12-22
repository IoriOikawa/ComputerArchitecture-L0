# Computer Architecture L0

A computer architecture course for self-learners who know a little programming. Its web chapters follow the Fall 2025 sequence and draw on the earlier lectures, exercises and projects.

<p align="center">
  <a href="docs/assets/images/course-cover.png">
    <img src="docs/assets/images/course-cover.png" alt="CSCI 260 Computer Architecture course archive cover, Fall 2025" width="320">
  </a>
</p>

## Preview locally

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/mkdocs serve
```

Open the local address printed by MkDocs. Build the static website with:

```sh
.venv/bin/mkdocs build --strict
```

The tested top-level dependencies are pinned in `requirements.txt`; transitive dependencies are not fully locked. The initial library was built with Python 3.14.3. Generated `site/` output and the virtual environment are ignored by Git.

## Content

- [Reading map](docs/library/index.md): Chapters 0–8, a foundations bridge and C extensions, with worked examples and self-checks.
- [Assignment index](docs/library/assignments.md): practice and projects connected to their prerequisites.
- [Known corrections](docs/library/errata.md): notes accompanying unchanged historical files.
- [Sources and recommended textbooks](docs/library/sources.md): attribution, reading by topic and the download inventory.
- [Maintainer record](materials/README.md): source selection, provenance and import boundaries.

Original downloads live in `docs/assets/materials/`. The library currently includes about 107 MiB of teaching documents. `materials/catalog.json` maps each downloaded file to its original relative path and SHA-256. Keep those records current when replacing files.

Site search covers the web chapters and their examples. The source PDFs retain the historical classroom dates and logistics. Self-study instructions are on the web pages.

## Publishing

The [Pages workflow](.github/workflows/deploy-pages.yml) runs a strict build and publishes pushes to `master`. Use the local preview to review chapter edits before publishing them. [Published course site](https://iorioikawa.github.io/ComputerArchitecture-L0/)

The repository's MIT license does not override authorship or notices in imported teaching documents. See the individual source files and the source-coverage page.
