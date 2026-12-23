import { beforeEach, expect, it, vi } from "vitest";
import { POST } from "@/app/api/projects/[id]/files/direct/route";
const adapters = vi.hoisted(() => {
  const adminRpc = vi.fn(),
    sign = vi.fn(),
    info = vi.fn(),
    projectRole = vi.fn();
  return { adminRpc, sign, info, projectRole };
});
vi.mock("@/lib/operations", () => ({
  workspace: async () => ({
    db: { rpc: adapters.projectRole },
    user: { id: "4dce8000-532c-4907-8c2b-a890434f8001" },
  }),
}));
vi.mock("@/lib/discovery", () => ({
  database: () => ({
    rpc: adapters.adminRpc,
    storage: {
      from: () => ({
        createSignedUploadUrl: adapters.sign,
        info: adapters.info,
      }),
    },
  }),
}));

const id = "4dce8000-532c-4907-8c2b-a890434f8000";
const file = "4dce8000-532c-4907-8c2b-a890434f8002";
const url = "https://house.example/api/projects/" + id + "/files/direct";
const send = (body: unknown, origin = "https://house.example") =>
  POST(
    new Request(url, {
      method: "POST",
      headers: { origin, "content-type": "application/json" },
      body: JSON.stringify(body),
    }),
    { params: Promise.resolve({ id }) },
  );
beforeEach(() => {
  vi.resetAllMocks();
  adapters.projectRole.mockResolvedValue({ data: "client" });
});
it("reserves a large manuscript without sending its bytes to the application", async () => {
  adapters.adminRpc.mockResolvedValue({ error: null });
  adapters.sign.mockResolvedValue({
    data: { signedUrl: "https://storage.example/signed" },
    error: null,
  });
  const result = await send({
    step: "reserve",
    kind: "material",
    ext: "pdf",
    bytes: 26214400,
  });
  expect(result.status).toBe(201);
  expect(result.headers.get("cache-control")).toBe("private, no-store");
  const body = await result.json();
  expect(adapters.adminRpc).toHaveBeenCalledWith(
    "begin_direct_upload",
    expect.objectContaining({ size_bytes: 26214400, file: body.file }),
  );
  expect(adapters.sign).toHaveBeenCalledWith(id + "/" + body.file, {
    upsert: false,
  });
});
it("checks project access and stored size before registration", async () => {
  adapters.adminRpc.mockResolvedValueOnce({
    data: { bytes: 100, registered: false },
  });
  adapters.info.mockResolvedValue({ data: { size: 99 } });
  expect((await send({ step: "finalize", file })).status).toBe(409);
  expect(adapters.adminRpc).toHaveBeenCalledTimes(1);
  expect(
    (await send({ step: "finalize", file }, "https://other.example")).status,
  ).toBe(403);
  adapters.projectRole.mockResolvedValue({ data: null });
  expect((await send({ step: "finalize", file })).status).toBe(403);
  expect(adapters.adminRpc).toHaveBeenCalledTimes(1);
});
