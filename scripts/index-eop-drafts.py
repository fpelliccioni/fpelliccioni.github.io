"""Associate draft names with printed pages in the official authors' edition.

Usage: python scripts/index-eop-drafts.py path/to/eop.pdf
Requires pypdf, as does build-eop-text-index.py.
"""

import json
import re
import sys
from pathlib import Path

from pypdf import PdfReader


ROOT = Path(__file__).resolve().parents[1]
CHAPTER_STARTS = (1, 15, 29, 47, 63, 87, 113, 131, 147, 167, 189, 207, 225)
TYPE = r"(?:[A-Za-z_]\w*(?:::\w+)*(?:\([^()\n]*\)|<[^<>\n]*>)?[&*]?)"


def associate(algorithm, text):
    chapters = sorted({version["chapter"] for version in algorithm["versions"]})
    first = CHAPTER_STARTS[chapters[0] - 1]
    name = re.escape(algorithm["name"])
    call = rf"(?<!\w){name}\s*\("
    # In the printed listings, a C++ declaration starts with a return type,
    # followed by a typeset code space and the exact name.
    declaration = re.compile(
        rf"^[ \t]*(?!(?:return|if|while|for|else)\b){TYPE}"
        rf"(?:[ \t]+(?:const|int|long|short|double|unsigned|signed|[&*]))*"
        rf"[ \t]+{call}",
        re.MULTILINE,
    )
    pages = {
        page: "reference"
        for page in algorithm["pages"]
    }
    for chapter in chapters:
        start, stop = CHAPTER_STARTS[chapter - 1:chapter + 1]
        for page in range(start, stop):
            if page not in pages and declaration.search(text[page]):
                pages[page] = "listing"
    if not pages:
        for chapter in chapters:
            start, stop = CHAPTER_STARTS[chapter - 1:chapter + 1]
            for page in range(start, stop):
                if re.search(call, text[page]):
                    pages[page] = "mention"
                    break
            if pages:
                break
    if not pages:
        pages[first] = "chapter"
    return [{"page": page, "match": pages[page]} for page in sorted(pages)]


def main(path):
    reader = PdfReader(path)
    if len(reader.pages) != 279 or reader.page_labels[14] != "1":
        raise ValueError("Expected the 279-page authors' edition")
    text = {
        page: reader.pages[page + 13].extract_text(extraction_mode="layout")
        for page in range(1, CHAPTER_STARTS[-1])
    }
    source = ROOT / "review/eop/inventory.json"
    algorithms = json.loads(source.read_text())["algorithms"]
    index = {algorithm["name"]: associate(algorithm, text) for algorithm in algorithms}
    output = ROOT / "src/lab/eop-drafts.json"
    candidates = ROOT / "review/eop/candidates"
    # Keep reviewed exercise solutions that have no listing in the official header.
    if output.exists():
        for name, pages in json.loads(output.read_text()).items():
            if (
                name not in index
                and (candidates / f"{name}.cpp").is_file()
                and (candidates / f"{name}__run.cpp").is_file()
            ):
                index[name] = pages
    lines = [f"  {json.dumps(name)}: {json.dumps(pages)}" for name, pages in sorted(index.items())]
    output.write_text("{\n" + ",\n".join(lines) + "\n}\n")


if __name__ == "__main__":
    main(sys.argv[1])
