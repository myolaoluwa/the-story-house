import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import Link from "next/link";
import { database } from "@/lib/discovery";
import { rememberKey, touchList } from "@/lib/operations";
export const metadata = {
  robots: { index: false, follow: false },
  referrer: "no-referrer" as const,
};
export default async function Referral({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  if (!z.uuid().safeParse(code).success) notFound();
  async function choose(form: FormData) {
    "use server";
    const jar = await cookies();
    if (form.get("choice") === "remember") {
      const db = database(undefined, true);
      const result = await db?.rpc("record_touch", { ref: code });
      if (!result?.data) redirect("/request-a-quote?referral=unavailable");
      const touches = touchList(jar.get(rememberKey)?.value);
      if (touches.length >= 12) touches.splice(1, 1);
      jar.set(rememberKey, [...touches, result.data].join("."), {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        maxAge: 30 * 86400,
        path: "/",
      });
      redirect("/request-a-quote");
    }
    jar.delete(rememberKey);
    redirect(
      form.get("choice") === "once"
        ? "/request-a-quote?ref=" + code
        : "/request-a-quote",
    );
  }
  return (
    <div className="wrap page prose">
      <h1>Who introduced you?</h1>
      <p>
        A scout shared this link. You can include the referral with this
        enquiry, allow a referral cookie for 30 days, or continue without
        attribution. The first eligible saved referral takes priority.
        Continuing without storage clears earlier saved referrals.
      </p>
      <form className="hero-actions" action={choose}>
        <button className="action" name="choice" value="once">
          Use this time only
        </button>
        <button name="choice" value="remember">
          Remember referrals
        </button>
        <button name="choice" value="skip">
          Continue without referral
        </button>
      </form>
      <p>
        <Link href="/privacy-policy">Privacy policy</Link>
      </p>
    </div>
  );
}
