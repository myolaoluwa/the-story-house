"""Summarize page openings for local editorial selection."""
import json
import pathlib
import pymupdf

root = pathlib.Path(__file__).resolve().parents[1]
manifest = json.loads((root / "data/book-matches.json").read_text(encoding="utf-8"))
out = []
for item in manifest["items"]:
    if "manuscriptId" not in item:
        continue
    path = root / "data/source-files" / (item["manuscriptId"] + ".pdf")
    if not path.exists():
        continue
    doc = pymupdf.open(path)
    pages = []
    for index in range(min(len(doc), 25)):
        lines = [line.strip() for line in doc[index].get_text().splitlines() if line.strip()]
        pages.append({"page": index + 1, "characters": sum(map(len, lines)), "opening": " ".join(lines[:4])[:160]})
    out.append({"title": item["title"], "pages_total": len(doc), "pages": pages})
(root / "data/pdf-page-inventory.json").write_text(json.dumps(out, ensure_ascii=False, indent=2), encoding="utf-8")
print(f"Inspected {len(out)} PDFs")
