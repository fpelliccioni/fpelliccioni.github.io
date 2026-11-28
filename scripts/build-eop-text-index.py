"""Index the official authors' edition for page-level text searches.

Run with pypdf installed: python scripts/build-eop-text-index.py path/to/eop.pdf
Use the PDF at https://elementsofprogramming.com/eop.pdf.
"""
import re
import struct
import sys
import unicodedata
from pathlib import Path

from pypdf import PdfReader


def word_hash(word: str) -> int:
    value = 0x811C9DC5
    for byte in word.encode("ascii"):
        value = ((value ^ byte) * 0x01000193) & 0xFFFFFFFF
    return value


reader = PdfReader(sys.argv[1])
if len(reader.pages) != 279 or reader.page_labels[14] != "1":
    raise ValueError("Expected the 279-page authors' edition")

offsets = [0]
hashes = []
for page in reader.pages:
    text = re.sub(r"([a-z])-\s*\n\s*([a-z])", r"\1\2", page.extract_text())
    text = unicodedata.normalize("NFKD", text).lower()
    text = "".join(c for c in text if not unicodedata.category(c).startswith("M"))
    hashes.extend(map(word_hash, re.findall(r"[a-z0-9]+", text)))
    offsets.append(len(hashes))

# Little-endian uint32 offsets into the token hashes, one boundary per PDF page plus the end.
index = Path(__file__).resolve().parents[1] / "public/assets/books/eop-text-index.bin"
index.write_bytes(struct.pack(f"<{len(offsets) + len(hashes)}I", *offsets, *hashes))
