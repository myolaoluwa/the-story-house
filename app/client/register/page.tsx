import { Access, AccessMessage } from "@/app/login/access";
import Credentials from "@/app/login/credentials";
import Link from "next/link";
import { database } from "@/lib/discovery";
import { redirect } from "next/navigation";
import { z } from "zod";
export const metadata = { title: "Client account", robots: { index: false } };
export default async function Register({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string; result?: string }>;
}) {
  const { mode, result } = await searchParams;
  const recovering = mode === "recovery";
  const path = "/client/register?mode=" + (recovering ? "recovery" : "signup");
  async function submit(form: FormData) {
    "use server";
    const db = database();
    const email = String(form.get("email")).trim();
    if (
      !db ||
      process.env.CLIENT_AUTH_EMAIL !== "enabled" ||
      !z.email().safeParse(email).success
    )
      redirect(path + "&result=error");
    if (recovering) {
      if ((await db.auth.resetPasswordForEmail(email)).error)
        redirect(path + "&result=error");
    } else {
      const password = String(form.get("password"));
      if (
        password.length < 12 ||
        (await db.auth.signUp({ email, password })).error
      )
        redirect(path + "&result=error");
    }
    redirect(path + "&result=requested");
  }

  const enabled =
    Boolean(database()) && process.env.CLIENT_AUTH_EMAIL === "enabled";
  return (
    <Access
      key={path}
      heading={recovering ? "Reset password" : "Create a client account"}
      description={
        recovering
          ? "Enter your account email to request a password reset."
          : "Use the email address from your enquiry. Verify it before signing in."
      }
    >
      {result === "requested" && enabled ? (
        <AccessMessage>
          Check your email for the next step. If you already have an account,
          sign in or reset your password.
        </AccessMessage>
      ) : (
        <>
          {!enabled ? (
            <AccessMessage>
              {recovering ? "Password reset" : "Registration"} is currently
              unavailable. <Link href="/contact/general">Contact the team</Link>{" "}
              for help.
            </AccessMessage>
          ) : result === "error" ? (
            <AccessMessage error>
              Unable to complete this request. Check your details or try later.
            </AccessMessage>
          ) : null}
          <form action={submit}>
            <Credentials
              mode={recovering ? "recovery" : "signup"}
              disabled={!enabled}
            />
          </form>
        </>
      )}
      <p className="accessSwitch">
        <Link href="/login?area=client">Back to client sign-in</Link>
      </p>
    </Access>
  );
}
