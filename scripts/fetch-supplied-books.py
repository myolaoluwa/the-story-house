"""Download the user-linked source files to an ignored local review directory."""
import json
import pathlib
import urllib.request

root = pathlib.Path(__file__).resolve().parents[1]
items = json.loads((root / "data/source-inventory.json").read_text(encoding="utf-8"))["files"]
destination = root / "data/source-files"
destination.mkdir(parents=True, exist_ok=True)
for item in items:
    suffix = pathlib.Path(item["name"]).suffix.lower()
    if suffix == ".jfif":
        suffix = ".jpg"
    path = destination / (item["id"] + suffix)
    if path.exists():
        continue
    url = "https://drive.google.com/uc?export=download&id=" + item["id"]
    with urllib.request.urlopen(url, timeout=60) as response:
        data = response.read()
        content_type = response.headers.get("Content-Type", "")
    if not (content_type.startswith("image/") or data.startswith(b"%PDF")):
        raise ValueError(f"Unexpected content type for {item['name']}: {content_type}")
    path.write_bytes(data)
    print(item["name"], len(data))
