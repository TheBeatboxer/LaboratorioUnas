import json
import re
from pathlib import Path

import fitz

ROOT = Path("/Users/efertello/Documents/Default Project")
OUT = ROOT / ".analysis" / "ocr" / "pages"
OUT.mkdir(parents=True, exist_ok=True)

manifest = json.loads((ROOT / ".analysis" / "manifest.json").read_text())
SRC = ROOT / "documentosCliente"


def slug(name: str) -> str:
    base = Path(name).stem
    base = re.sub(r"[^\w\-]+", "-", base, flags=re.UNICODE).strip("-")
    return base[:110] or "documento"


jobs = []
for m in manifest:
    if not m["pages"] or not m.get("empty_pages"):
        continue
    path = SRC / m["file"]
    doc = fitz.open(path)
    for page_no in m["empty_pages"]:
        page = doc[page_no - 1]
        pix = page.get_pixmap(dpi=220, colorspace=fitz.csRGB)
        out = OUT / f"{slug(m['file'])}-p{page_no:03d}.png"
        pix.save(out)
        jobs.append({"file": m["file"], "page": page_no, "png": str(out), "text_file": m["text_file"]})
    doc.close()

(ROOT / ".analysis" / "ocr" / "jobs.json").write_text(json.dumps(jobs, ensure_ascii=False, indent=2))
print(f"Páginas renderizadas: {len(jobs)}")
