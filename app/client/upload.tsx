"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

function sendFile(
  url: string,
  file: File,
  onProgress: (value: number) => void,
) {
  return new Promise<void>((resolve, reject) => {
    const payload = new FormData();
    payload.append("cacheControl", "0");
    payload.append("", file);
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url);
    xhr.setRequestHeader("x-upsert", "false");
    xhr.timeout = 120000;
    xhr.upload.onprogress = ({ lengthComputable, loaded, total }) => {
      if (lengthComputable && total > 0)
        onProgress(Math.floor((100 * loaded) / total));
    };
    xhr.onload = () =>
      xhr.status >= 200 && xhr.status < 300
        ? resolve()
        : reject(new Error("Upload not confirmed"));
    xhr.onerror =
      xhr.ontimeout =
      xhr.onabort =
        () => reject(new Error("Upload interrupted"));
    xhr.send(payload);
  });
}
export default function Upload({
  id,
  client,
  active,
}: {
  id: string;
  client: boolean;
  active: boolean;
}) {
  const [status, setStatus] = useState("");
  const [progress, setProgress] = useState<number | null>(null);
  const [pending, setPending] = useState(false);
  const busy = useRef(false);
  const reservation = useRef<{
    file: File;
    kind: string;
    id: string;
    url: string;
  } | null>(null);
  const router = useRouter();
  async function upload(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const file = data.get("file");
    const kind = String(data.get("kind"));
    if (!(file instanceof File)) return;
    const ext =
      file.name.split(".").pop()?.toLowerCase().replace(/^jpg$/, "jpeg") ?? "";
    const max = (["png", "jpeg", "webp"].includes(ext) ? 15 : 25) * 1024 * 1024;
    if (
      !file.size ||
      file.size > max ||
      !["pdf", "txt", "docx", "epub", "png", "jpeg", "webp"].includes(ext)
    ) {
      setStatus("Check the file type and size.");
      return;
    }
    busy.current = true;
    setPending(true);
    setProgress(null);
    setStatus("Authorizing private upload…");
    const submit = (body: object) =>
      fetch("/api/projects/" + id + "/files/direct", {
        method: "POST",
        headers: { "content-type": "application/json" },
        redirect: "error",
        body: JSON.stringify(body),
      });
    const finish = async (uploadId: string) => {
      setStatus("Confirming receipt and queuing the scan…");
      const result = await submit({ step: "finalize", file: uploadId });
      if (result.ok) {
        reservation.current = null;
        setStatus(
          "Saved in quarantine. The file remains locked until scanning finishes.",
        );
        form.reset();
        router.refresh();
        return true;
      }
      if (result.status === 409) return false;
      if ([403, 404].includes(result.status)) reservation.current = null;
      throw new Error(
        "Could not confirm the upload. Check project access and try again.",
      );
    };
    try {
      let record = reservation.current;
      if (record?.file === file && record.kind === kind) {
        if (await finish(record.id)) return;
      } else {
        reservation.current = null;
        const start = await submit({
          step: "reserve",
          kind,
          ext,
          bytes: file.size,
        });
        if (start.status === 429)
          throw new Error(
            "Too many uploads are waiting. Wait for them to finish or expire before trying again.",
          );
        if (!start.ok)
          throw new Error(
            "The upload could not be authorized. Check project access and file type.",
          );
        const result = await start.json();
        if (typeof result.file !== "string" || typeof result.url !== "string")
          throw new Error("The upload could not be authorized.");
        record = { file, kind, id: result.file, url: result.url };
        reservation.current = record;
      }
      setStatus("Uploading privately…");
      // The storage response can be lost after a successful upload.
      await sendFile(record.url, file, setProgress).catch(() => {});
      if (!(await finish(record.id))) {
        setStatus(
          "Could not confirm the upload. Try again with the same file.",
        );
      }
    } catch (error) {
      setStatus(
        error instanceof Error && !(error instanceof TypeError)
          ? error.message
          : "Upload interrupted. Try again with the same file.",
      );
    } finally {
      busy.current = false;
      setPending(false);
      setProgress(null);
    }
  }
  return (
    <form onSubmit={upload}>
      <h3>Upload privately</h3>
      <p>
        PDF, DOCX, EPUB or UTF-8 text up to 25 MiB. PNG, JPEG or WebP up to 15
        MiB. Files remain locked until scanned.
      </p>
      <label>
        Purpose
        <select name="kind" disabled={pending}>
          {active && <option value="material">Project material</option>}
          {client ? (
            <option value="receipt">Receipt for review only</option>
          ) : (
            <option value="deliverable">New deliverable version</option>
          )}
        </select>
      </label>
      <label>
        Choose file
        <input
          required
          name="file"
          type="file"
          disabled={pending}
          accept=".pdf,.docx,.txt,.epub,.png,.jpg,.jpeg,.webp"
        />
      </label>
      <button disabled={pending}>Upload</button>
      {pending && (
        <progress
          aria-label="File upload progress"
          max={100}
          value={progress ?? undefined}
        />
      )}
      <p role="status">{status}</p>
    </form>
  );
}
