import hashlib
import json
import os
import re
import sys
from pathlib import Path

import fitz  # pymupdf
import openpyxl
from docx import Document

ROOT = Path("/Users/efertello/Documents/Default Project")
SRC = ROOT / "documentosCliente"
OUT = ROOT / ".analysis"
TEXT = OUT / "text"
TEXT.mkdir(parents=True, exist_ok=True)


def slug(name: str) -> str:
    base = Path(name).stem
    base = re.sub(r"[^\w\-]+", "-", base, flags=re.UNICODE).strip("-")
    return base[:110] or "documento"


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def extract_pdf(path: Path):
    doc = fitz.open(path)
    pages = []
    empty = []
    for i, page in enumerate(doc, start=1):
        try:
            txt = page.get_text("text")
        except Exception as exc:  # noqa: BLE001
            txt = f"[ERROR DE EXTRACCIÓN: {exc}]"
        if len(txt.strip()) < 30:
            empty.append(i)
        pages.append(f"\n\n===== PÁGINA {i} =====\n{txt}")
    meta = {"pages": doc.page_count, "empty_pages": empty}
    doc.close()
    return "".join(pages), meta


def extract_docx(path: Path):
    doc = Document(path)
    parts = []
    for p in doc.paragraphs:
        if p.text.strip():
            style = f"[{p.style.name}] " if p.style and p.style.name else ""
            parts.append(style + p.text)
    for ti, table in enumerate(doc.tables, start=1):
        parts.append(f"\n===== TABLA {ti} =====")
        for row in table.rows:
            cells = [c.text.replace("\n", " ").strip() for c in row.cells]
            parts.append(" | ".join(cells))
    return "\n".join(parts), {"tables": len(doc.tables)}


def extract_xlsx(path: Path):
    wb = openpyxl.load_workbook(path, data_only=True, read_only=True)
    parts = []
    sheets_info = []
    for ws in wb.worksheets:
        parts.append(f"\n\n===== HOJA: {ws.title} =====")
        rows = 0
        cells = 0
        for row in ws.iter_rows():
            values = []
            for cell in row:
                if cell.value is None:
                    continue
                v = str(cell.value).replace("\n", " ").strip()
                if v:
                    values.append(f"{cell.coordinate}={v}")
                    cells += 1
            if values:
                parts.append(" | ".join(values))
                rows += 1
        sheets_info.append({"sheet": ws.title, "rows_with_data": rows, "cells": cells})
    wb.close()
    return "\n".join(parts), {"sheets": sheets_info}


def main():
    files = sorted([p for p in SRC.iterdir() if p.is_file() and not p.name.startswith(".")])
    manifest = []
    for path in files:
        ext = path.suffix.lower()
        text, meta = "", {}
        try:
            if ext == ".pdf":
                text, meta = extract_pdf(path)
            elif ext == ".docx":
                text, meta = extract_docx(path)
            elif ext == ".xlsx":
                text, meta = extract_xlsx(path)
            else:
                text = "[FORMATO NO SOPORTADO]"
        except Exception as exc:  # noqa: BLE001
            text = f"[ERROR: {exc}]"

        digest = sha256(path)
        out = TEXT / f"{slug(path.name)}.txt"
        out.write_text(text, encoding="utf-8")

        words = len(re.findall(r"\w+", text))
        manifest.append(
            {
                "file": path.name,
                "ext": ext,
                "bytes": path.stat().st_size,
                "sha256": digest,
                "text_file": str(out.relative_to(ROOT)),
                "chars": len(text),
                "words": words,
                "pages": meta.get("pages"),
                "empty_pages": meta.get("empty_pages", []),
                "sheets": meta.get("sheets"),
                "tables": meta.get("tables"),
            }
        )

    (OUT / "manifest.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8"
    )

    seen = {}
    for m in manifest:
        seen.setdefault(m["sha256"], []).append(m["file"])

    total_words = sum(m["words"] for m in manifest)
    total_pages = sum(m["pages"] or 0 for m in manifest)
    total_chars = sum(m["chars"] for m in manifest)
    scanned = [m["file"] for m in manifest if m["pages"] and len(m["empty_pages"]) > 0]
    duplicates = {k: v for k, v in seen.items() if len(v) > 1}

    print(f"Archivos: {len(manifest)}")
    print(f"Páginas PDF: {total_pages}")
    print(f"Palabras: {total_words:,}")
    print(f"Caracteres: {total_chars:,}")
    print(f"PDFs con páginas sin texto: {len(scanned)}")
    for s in scanned:
        m = next(x for x in manifest if x["file"] == s)
        print(f"  - {s}: {len(m['empty_pages'])} páginas vacías de {m['pages']}")
    print(f"Duplicados exactos: {len(duplicates)}")
    for files_ in duplicates.values():
        print("  - " + " == ".join(files_))

    print("\nMayores por palabras:")
    for m in sorted(manifest, key=lambda x: x["words"], reverse=True)[:15]:
        print(f"  {m['words']:>7,} palabras | {str(m['pages'] or '-'):>4} pág | {m['file']}")


if __name__ == "__main__":
    main()
