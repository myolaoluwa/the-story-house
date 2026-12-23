import { it, expect } from "vitest";
import { mkdtemp, rm, writeFile, mkdir, copyFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createEnquiry } from "@/lib/store";

it("preserves local records across retries, concurrent submissions and a reopen", async () => {
  const dir = await mkdtemp(join(tmpdir(), "house-fixture-"));
  const input = {
    name: "Fixture",
    email: "test@example.test",
    brief: "A sample manuscript",
    stage: "Draft",
    service: "editing",
    idempotencyKey: "fixture-only",
  };
  try {
    await writeFile(join(dir, "enquiries.json"), "invalid");
    await expect(createEnquiry(input, dir)).rejects.toThrow();
    await writeFile(join(dir, "enquiries.json"), "[]");
    const results = await Promise.all(
      Array.from({ length: 12 }, (_, i) =>
        createEnquiry({ ...input, idempotencyKey: "key-" + (i % 6) }, dir),
      ),
    );
    expect(results.filter((x) => !x.duplicate)).toHaveLength(6);
    expect(new Set(results.map((x) => x.enquiry.reference)).size).toBe(6);
    expect(
      (
        await createEnquiry(
          { ...input, idempotencyKey: "key-1", brief: "revised" },
          dir,
        )
      ).conflict,
    ).toBe(true);
    const restore = join(dir, "restore");
    await mkdir(restore);
    await copyFile(
      join(dir, "enquiries.sqlite"),
      join(restore, "enquiries.sqlite"),
    );
    for (let i = 0; i < 6; i++) {
      const recovered = await createEnquiry(
        { ...input, idempotencyKey: "key-" + i },
        restore,
      );
      expect(recovered.duplicate).toBe(true);
      expect(recovered.enquiry.reference).toBe(results[i].enquiry.reference);
    }
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
