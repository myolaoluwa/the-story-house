import { unzipSync, zipSync, strToU8, strFromU8 } from "fflate";
const limit = 8 * 1024 * 1024;
async function bytes(file: File) {
  if (file.size > limit) throw Error("Choose a file under 8 MB.");
  return new Uint8Array(await file.arrayBuffer());
}
function xml(text: string) {
  if (/<!ENTITY/i.test(text))
    throw Error("External declarations are unsupported.");
  const doc = new DOMParser().parseFromString(text, "application/xml");
  if (doc.querySelector("parsererror"))
    throw Error("Invalid document structure.");
  return doc;
}
function nodes(root: Document | Element, tag: string) {
  return Array.from(root.getElementsByTagNameNS("*", tag));
}
async function archive(file: File, docx = false) {
  let total = 0;
  const parts = unzipSync(await bytes(file), {
    filter(f) {
      if (
        docx
          ? f.name !== "word/document.xml"
          : !(/\.(x?html?|opf|xml)$/i.test(f.name) || f.name === "mimetype")
      )
        return false;
      total += f.originalSize;
      if (
        total > limit * 3 ||
        f.originalSize > limit ||
        f.name.includes("..") ||
        f.name.startsWith("/")
      )
        throw Error("Unsupported archive.");
      return true;
    },
  });
  return (key: string) => {
    if (!Object.hasOwn(parts, key))
      throw Error("Missing required document file.");
    return strFromU8(parts[key]);
  };
}
export async function wordText(file: File) {
  const read = await archive(file, true),
    doc = xml(read("word/document.xml"));
  const value = nodes(doc, "p")
    .map((p) =>
      nodes(p, "t")
        .map((t) => t.textContent)
        .join(""),
    )
    .join("\n")
    .trim();
  if (!value || value.length > 500000)
    throw Error("Use 1–500,000 characters of plain text.");
  return value;
}
export async function inspectBook(file: File) {
  const read = await archive(file);
  if (read("mimetype") !== "application/epub+zip")
    throw Error("Missing EPUB media type.");
  const path = nodes(
    xml(read("META-INF/container.xml")),
    "rootfile",
  )[0]?.getAttribute("full-path");
  if (!path) throw Error("No package found.");
  const doc = xml(read(path)),
    manifest = new Map(
      nodes(doc, "item").map((item) => [
        item.getAttribute("id"),
        item.getAttribute("href"),
      ]),
    );
  const spine = nodes(doc, "itemref");
  if (!spine.length) throw Error("Missing reading order.");
  const chapters = spine.map((item) => {
    const href = manifest.get(item.getAttribute("idref"));
    if (!href) throw Error("Missing chapter reference.");
    const key = new URL(href, "https://book.invalid/" + path);
    if (key.origin !== "https://book.invalid")
      throw Error("External resources are unsupported.");
    const chapter = xml(read(decodeURIComponent(key.pathname.slice(1))));
    return nodes(chapter, "body")
      .map((x) => x.textContent)
      .join("\n");
  });
  const missing = ["title", "language", "identifier"].filter(
    (tag) => !nodes(doc, tag)[0]?.textContent?.trim(),
  );
  return {
    text: chapters.join("\n\n"),
    summary:
      spine.length +
      " reading-order files opened. " +
      (missing.length
        ? "Missing: " + missing.join(", ")
        : "Title, language and identifier present.") +
      " Run EPUBCheck before distribution.",
  };
}
const esc = (x: string) =>
  x.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
export function ebook(title: string, author: string, text: string) {
  const sections = text.trim().split(/\n(?=(?:chapter\s+\S+|#\s+)[^\n]*$)/gim);
  if (
    !text.trim() ||
    text.length > 500000 ||
    sections.length > 300 ||
    !title.trim() ||
    !author.trim()
  )
    throw Error("Enter a title, author and text with up to 300 chapters.");
  const id = crypto.randomUUID(),
    date = new Date().toISOString().split(".")[0] + "Z";
  const entries: Record<string, Uint8Array> = {};
  entries["META-INF/container.xml"] = strToU8(
    '<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="book.opf" media-type="application/oebps-package+xml"/></rootfiles></container>',
  );
  const page = (heading: string, body: string) =>
    strToU8(
      '<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="en"><head><title>' +
        esc(heading) +
        "</title></head><body><h1>" +
        esc(heading) +
        "</h1>\n" +
        body +
        "</body></html>",
    );
  let manifest = "",
    spine = "",
    links = "";
  sections.forEach((section, i) => {
    const lines = section.trim().split(/\r?\n/),
      heading = /^(chapter\s+|#\s+)/i.test(lines[0])
        ? lines.shift()!.replace(/^#\s+/, "")
        : title;
    entries["c" + i + ".xhtml"] = page(
      heading,
      lines.map((line) => "<p>" + esc(line) + "</p>").join("\n"),
    );
    manifest +=
      '<item id="c' +
      i +
      '" href="c' +
      i +
      '.xhtml" media-type="application/xhtml+xml"/>';
    spine += '<itemref idref="c' + i + '"/>';
    links += '<li><a href="c' + i + '.xhtml">' + esc(heading) + "</a></li>";
  });
  entries["nav.xhtml"] = page(
    "Contents",
    '<nav epub:type="toc"><ol>' + links + "</ol></nav>",
  );
  entries["book.opf"] = strToU8(
    '<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="uid"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="uid">urn:uuid:' +
      id +
      "</dc:identifier><dc:title>" +
      esc(title) +
      "</dc:title><dc:creator>" +
      esc(author) +
      '</dc:creator><dc:language>en</dc:language><meta property="dcterms:modified">' +
      date +
      '</meta></metadata><manifest><item properties="nav" id="nav" href="nav.xhtml" media-type="application/xhtml+xml"/>' +
      manifest +
      "</manifest><spine>" +
      spine +
      "</spine></package>",
  );
  return zipSync({
    mimetype: [strToU8("application/epub+zip"), { level: 0 }],
    ...entries,
  });
}
export async function toWord(file: File) {
  const pdf = await import("pdfjs-dist");
  pdf.GlobalWorkerOptions.workerSrc = new URL(
    "pdfjs-dist/build/pdf.worker.min.mjs",
    import.meta.url,
  ).toString();
  const task = pdf.getDocument({ data: await bytes(file) });
  try {
    const doc = await task.promise;
    if (doc.numPages > 200) throw Error("Use a sample under 200 pages.");
    const { Document, Packer, Paragraph } = await import("docx");
    const paragraphs = [];
    for (let i = 1; i <= doc.numPages; i++) {
      const content = await (await doc.getPage(i)).getTextContent();
      const text = content.items
        .map((x) => ("str" in x ? x.str : ""))
        .join(" ")
        .trim();
      if (text) paragraphs.push(new Paragraph(text));
    }
    if (!paragraphs.length)
      throw Error("No selectable text. Scanned pages require OCR.");
    return Packer.toBlob(
      new Document({ sections: [{ children: paragraphs }] }),
    );
  } finally {
    await task.destroy();
  }
}
export async function proof(text: string) {
  const { PDFDocument, StandardFonts } = await import("pdf-lib");
  if (!text.trim() || text.length > 500000)
    throw Error("Use a text book up to 500,000 characters.");
  const pdf = await PDFDocument.create(),
    font = await pdf.embedFont(StandardFonts.TimesRoman);
  let page = pdf.addPage(),
    y = 780;
  for (const p of text.split(/\n/)) {
    let line = "";
    for (const w of p.match(/\S{1,32}/g) ?? []) {
      if (font.widthOfTextAtSize(line + w, 12) > 480) {
        page.drawText(line, { font, x: 52, y, size: 12 });
        line = "";
        y -= 17;
      }
      if (y < 52) {
        page = pdf.addPage();
        y = 780;
      }
      line += w + " ";
    }
    if (y < 52) {
      page = pdf.addPage();
      y = 780;
    }
    page.drawText(line, { font, x: 52, y, size: 12 });
    y -= 22;
  }
  return pdf.save();
}
