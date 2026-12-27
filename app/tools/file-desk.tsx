"use client";
import { useState } from "react";
import Assistant from "./assistant";
export default function FileDesk({ id }: { id: string }) {
  const design = id === "ebook-designer",
    pdf = id === "pdf-to-word";
  const [message, report] = useState(""),
    [busy, set] = useState(false),
    [text, write] = useState("");
  async function convert(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget),
      file = data.get("file") as File;
    set(true);
    report("Processing locally…");
    try {
      const { ebook, inspectBook, proof, toWord } = await import("./documents");
      let output: Blob, name;
      if (design) {
        output = new Blob(
          [
            new Uint8Array(
              ebook(
                String(data.get("title")),
                String(data.get("author")),
                text,
              ),
            ),
          ],
          { type: "application/epub+zip" },
        );
        name = "draft.epub";
      } else if (pdf) {
        output = await toWord(file);
        name = "text.docx";
      } else {
        const book = await inspectBook(file);
        if (id === "epub-validator") return report(book.summary);
        output = new Blob([new Uint8Array(await proof(book.text))], {
          type: "application/pdf",
        });
        name = "proof.pdf";
      }
      const a = document.createElement("a");
      a.href = URL.createObjectURL(output);
      a.download = name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 30000);
      report(
        "Prepared " + name + ". Review the downloaded file before sharing.",
      );
    } catch {
      report(
        "Could not process this file. Check its format, size and text encoding. Use an unprotected text document with a supported layout.",
      );
    } finally {
      set(false);
    }
  }
  return (
    <form className="toolForm" onSubmit={convert}>
      <p>
        Local processing only. Use your own unprotected files under 8 MB. Text
        conversions omit images and complex layouts. The PDF proof supports
        Western European characters.
      </p>
      {design ? (
        <>
          <label>
            Book title
            <input required name="title" maxLength={180} />
          </label>
          <label>
            Author
            <input required name="author" maxLength={180} />
          </label>
          <label>
            Load DOCX paragraphs (replaces current text)
            <input
              type="file"
              accept=".docx"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                set(true);
                report("");
                try {
                  write(await (await import("./documents")).wordText(f));
                } catch {
                  report("Unable to load DOCX. Paste the text below.");
                } finally {
                  set(false);
                }
              }}
            />
          </label>
          <label>
            English text. Begin chapter headings with “Chapter” or “# ”.
            <textarea
              required
              value={text}
              maxLength={500000}
              onChange={(e) => write(e.target.value)}
            />
          </label>
          <Assistant
            source={() => text}
            task="Review chapter structure and suggest heading changes. Do not rewrite the manuscript"
          />
        </>
      ) : (
        <label>
          {pdf ? "PDF" : "EPUB"} file
          <input
            type="file"
            required
            name="file"
            accept={pdf ? ".pdf" : ".epub"}
          />
        </label>
      )}
      <button className="action" disabled={busy}>
        {id === "epub-validator" ? "Inspect file" : "Prepare download"}
      </button>
      <output>{message}</output>
    </form>
  );
}
