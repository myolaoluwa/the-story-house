"use client";
import { useRef, useState } from "react";
import { QRCodeCanvas } from "qrcode.react";
import {
  estimate,
  fields,
  inspectDraft,
  validISBN,
  type Tool,
} from "@/lib/tools";
import Assistant from "./assistant";
import FileDesk from "./file-desk";
const ideas: Record<string, string> = {
  "title-generator":
    "Offer six original titles in distinct registers. Explain the image behind each",
  "pen-name-generator":
    "Suggest six pen names suited to the requested genre and sound",
  "character-name-generator":
    "Suggest six character names with reasons based on the setting",
  "outline-generator":
    "Draft a six chapter outline with a decisive turn in each chapter",
  "description-generator": "Write a 100-word back-cover hook without spoilers",
  "keyword-research":
    "Suggest ten specific bookstore search queries to test, grouped by intent",
  "category-finder":
    "Propose three plausible bookshop shelves, explaining the audience for each. Do not claim retailer verification",
};
function prompts(id: string, text: string) {
  const subject = text.trim().split(/\s+/).slice(0, 6).join(" ");
  switch (id) {
    case "description-generator":
      return (
        "What changes when " +
        subject +
        "?\n\nIntroduce the person facing that change. Give them one concrete obstacle, then end on the choice they cannot avoid."
      );
    case "outline-generator":
      return [
        "Opening image: " + subject,
        "Disruption: what changes?",
        "First attempt: what fails?",
        "Discovery: what was hidden?",
        "Decision: what must be lost?",
        "Aftermath: what remains?",
      ]
        .map((s, i) => i + 1 + ". " + s)
        .join("\n");
    case "title-generator":
      return [
        subject,
        "Beyond " + subject,
        "A Map of " + subject,
        "The Last Days of " + subject,
      ].join("\n");
    case "keyword-research":
      return [
        "books about ",
        "beginner guide to ",
        "stories set in ",
        "memoirs about ",
      ]
        .map((k) => k + subject)
        .join("\n");
    case "category-finder":
      return (
        "Try these reader questions for “" +
        subject +
        "”:\nIs the main promise instruction, a true account or fiction?\nWhich two recent books share its audience? Compare their shelving at your chosen store."
      );
    default: {
      const names = [
          "Rae",
          "Rowan",
          "Cleo",
          "Ada",
          "Alex",
          "Nia",
          "Luc",
          "Sasha",
        ],
        last = [
          "Finch",
          "Hale",
          "Quinn",
          "Greene",
          "Lowe",
          "Shaw",
          "Blair",
          "Hart",
        ];
      const n = [...text].reduce((v, c) => v + c.charCodeAt(0), 0);
      return names
        .slice(0, 5)
        .map(
          (_, i) =>
            names[(i + n) % 8] + " " + last[(i * 3 + Math.floor(n / 8)) % 8],
        )
        .join("\n");
    }
  }
}
export default function Workbench({ tool }: { tool: Tool }) {
  const [id, , group] = tool;
  const [result, set] = useState(""),
    [text, write] = useState(""),
    [qr, url] = useState(""),
    [ready, display] = useState(false),
    [busy, working] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  if (group === "Files") return <FileDesk id={id} />;
  const metrics = fields[id],
    draft = group === "Draft",
    creative = group === "Ideas",
    isbn = id.startsWith("isbn-");
  async function processForm(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    set("");
    display(false);
    working(true);
    const data = new FormData(e.currentTarget);
    try {
      if (metrics)
        return set(
          estimate(
            id,
            metrics.map((k) => Number(data.get(k))),
          ),
        );
      if (draft || creative) {
        if (!text.trim()) throw Error("Please enter a sample.");
        if (creative) return set(prompts(id, text));
        const report = inspectDraft(text, Number(data.get("pace") || 240));
        const {
          words,
          characters,
          paragraphs,
          seconds,
          sentences,
          long,
          issues,
        } = report;
        let message =
          words +
          " words · " +
          characters +
          " characters · " +
          paragraphs +
          " paragraphs\nReading time: " +
          Math.floor(seconds / 60) +
          " min " +
          (seconds % 60) +
          " sec";
        if (
          id === "readability-checker" ||
          id === "manuscript-readiness-checker"
        ) {
          message +=
            "\nAverage words per sentence: " +
            (words / Math.max(1, sentences)).toFixed(1) +
            "\nSentences over 30 words: " +
            long.length +
            "\n" +
            long
              .slice(0, 4)
              .map((t) => t.slice(0, 150))
              .join("\n");
          if (id === "manuscript-readiness-checker")
            message +=
              "\n" +
              issues.join("\n") +
              "\n" +
              (long.length || issues.some((x) => !x.endsWith(": 0"))
                ? "Review the flagged passages before layout."
                : "No matching issues. Arrange a human proofread before publication.");
        }
        return set(message);
      }
      const value = String(data.get("entry") ?? "").trim();
      if (isbn) {
        const code = value.replace(/[\s-]/g, "");
        if (!validISBN(code))
          throw Error(
            "Enter a valid 13-digit ISBN, including the check digit.",
          );
        if (id === "isbn-lookup") return set(code);
        const barcode = (await import("jsbarcode")).default;
        barcode(canvas.current!, code, {
          format: "EAN13",
          width: 3,
          height: 140,
          margin: 34,
        });
      } else if (id === "qr-code-generator") {
        const link = new URL(value);
        if (
          !["http:", "https:"].includes(link.protocol) ||
          link.username ||
          link.password
        )
          throw Error("Use a public HTTP or HTTPS link.");
        url(link.href);
      } else if (id === "copyright-page") {
        if (!value) throw Error("Enter the copyright holder’s name.");
        return set(
          "© " +
            data.get("year") +
            " " +
            value +
            "\n" +
            data.get("title") +
            "\n" +
            data.get("edition") +
            "\n\nConfirm the credit and permissions with your publisher.",
        );
      } else if (id === "mockup-generator") {
        const file = data.get("cover") as File;
        if (
          !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
          file.size > 8000000
        )
          throw Error("Choose a JPEG, PNG or WebP under 8 MB.");
        const image = await createImageBitmap(file);
        const c = canvas.current!,
          g = c.getContext("2d")!;
        c.width = 1200;
        c.height = 1000;
        g.fillStyle = "#e6e4df";
        g.fillRect(0, 0, c.width, c.height);
        const scale = Math.min(800 / image.height, 760 / image.width),
          w = image.width * scale,
          h = image.height * scale;
        g.translate(600, 500);
        g.rotate(-0.11);
        g.translate(-w / 2, -h / 2);
        g.shadowColor = "#0007";
        g.shadowBlur = 46;
        g.shadowOffsetY = 24;
        g.fillStyle = "#1a1923";
        g.fillRect(-16, 0, w + 16, h + 9);
        g.shadowColor = "transparent";
        g.drawImage(image, 0, 0, w, h);
        g.fillStyle = "#0003";
        g.fillRect(8, 0, 4, h);
        image.close();
      }
      display(true);
    } catch (error) {
      set(
        error instanceof Error
          ? error.message
          : "Unable to process this input.",
      );
    } finally {
      working(false);
    }
  }
  return (
    <form
      className="toolForm"
      onSubmit={processForm}
      onChange={() => {
        display(false);
        set("");
      }}
    >
      {metrics && (
        <>
          <p>
            {id === "cover-calculator"
              ? "Use one unit throughout and verify against your printer’s template."
              : "Use one currency and your own rates. Estimates exclude tax and unlisted fees."}
          </p>
          {metrics.map((k) => (
            <label key={k}>
              {k}
              <input
                name={k}
                type="number"
                required
                min={/^(Trim|Page)/.test(k) ? 1 : 0}
                max={k.includes("%") ? 100 : 1e10}
                step={/Page count|Copies sold/.test(k) ? 1 : "any"}
              />
            </label>
          ))}
        </>
      )}
      {(draft || creative) && (
        <>
          <label>
            {creative ? "Subject, genre or premise" : "Your text"}
            <textarea
              value={text}
              maxLength={500000}
              required
              onChange={(e) => write(e.target.value)}
            />
          </label>
          {id === "reading-time" && (
            <label>
              Words per minute
              <input
                required
                name="pace"
                type="number"
                min="1"
                max="2000"
                defaultValue="240"
              />
            </label>
          )}
          {id === "manuscript-readiness-checker" && (
            <label>
              Or load a DOCX locally
              <input
                type="file"
                accept=".docx"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (f) {
                    write("");
                    try {
                      write(await (await import("./documents")).wordText(f));
                    } catch {
                      set(
                        "Could not read this document. Paste the text instead.",
                      );
                    }
                  }
                }}
              />
            </label>
          )}
        </>
      )}
      {isbn && (
        <label>
          ISBN-13
          <input required name="entry" maxLength={24} />
        </label>
      )}
      {id === "qr-code-generator" && (
        <label>
          Public URL
          <input required type="url" name="entry" maxLength={350} />
        </label>
      )}
      {id === "copyright-page" && (
        <>
          <label>
            Copyright holder
            <input name="entry" required />
          </label>
          <label>
            Year
            <input name="year" type="number" required min="1000" max="9999" />
          </label>
          <label>
            Title
            <input name="title" required />
          </label>
          <label>
            Edition
            <input name="edition" required />
          </label>
        </>
      )}
      {id === "mockup-generator" && (
        <label>
          Cover image
          <input
            type="file"
            name="cover"
            accept="image/png,image/jpeg,image/webp"
            required
          />
        </label>
      )}
      <button className="action" disabled={busy}>
        {creative
          ? "Use a writing template"
          : draft
            ? "Check text"
            : metrics
              ? "Calculate"
              : "Prepare"}
      </button>
      <output aria-live="polite">{result}</output>
      {id === "isbn-lookup" && validISBN(result) && (
        <a
          href={"https://openlibrary.org/isbn/" + result}
          rel="noreferrer"
          target="_blank"
        >
          Find this ISBN on Open Library
        </a>
      )}
      <div hidden={!ready}>
        {id === "qr-code-generator" ? (
          <QRCodeCanvas ref={canvas} value={qr} size={600} marginSize={4} />
        ) : (
          <canvas ref={canvas} />
        )}
        <button
          type="button"
          onClick={() => {
            const a = document.createElement("a");
            a.download = id + ".png";
            a.href = canvas.current!.toDataURL();
            a.click();
          }}
        >
          Save PNG
        </button>
      </div>
      {(creative || id === "manuscript-readiness-checker") && (
        <Assistant
          task={
            ideas[id] ??
            "Review this excerpt for clarity, pacing and editing priorities, citing examples"
          }
          source={() => text}
        />
      )}
    </form>
  );
}
