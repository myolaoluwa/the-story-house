import { customerIndex } from "@/lib/customer-index";
export async function GET() {
  return Response.json(await customerIndex(), {
    headers: {
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
