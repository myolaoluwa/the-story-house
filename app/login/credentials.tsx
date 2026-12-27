"use client";
import { useState } from "react";
import { useFormStatus } from "react-dom";
import Link from "next/link";
import { ArrowRight, Eye, EyeOff, Mail, LockKeyhole } from "lucide-react";

type Mode = "client" | "team" | "recovery" | "signup";
export default function Credentials({
  mode,
  disabled,
}: {
  mode: Mode;
  disabled: boolean;
}) {
  const [show, toggle] = useState(false);
  const { pending } = useFormStatus();
  const signup = mode === "signup";
  const label = signup
    ? "Create account"
    : mode === "recovery"
      ? "Request reset"
      : "Sign in";
  return (
    <>
      <div className="accessField">
        <label htmlFor="accessEmail">Email address</label>
        <div className="accessInput">
          <Mail size={19} aria-hidden="true" />
          <input
            type="email"
            id="accessEmail"
            name="email"
            autoComplete="email"
            placeholder="you@example.com"
            disabled={disabled || pending}
            required
          />
        </div>
      </div>
      {mode !== "recovery" && (
        <div className="accessField">
          <div className="accessRow">
            <label htmlFor="accessPassword">Password</label>
            {mode === "client" && (
              <Link href="/client/register?mode=recovery">
                Forgot password?
              </Link>
            )}
          </div>
          <div className="accessInput">
            <LockKeyhole size={19} aria-hidden="true" />
            <input
              type={show ? "text" : "password"}
              id="accessPassword"
              name="password"
              autoComplete={signup ? "new-password" : "current-password"}
              minLength={signup ? 12 : undefined}
              placeholder={
                signup ? "At least 12 characters" : "Enter your password"
              }
              disabled={disabled || pending}
              required
            />
            <button
              type="button"
              aria-label={show ? "Hide password" : "Show password"}
              disabled={disabled || pending}
              onClick={() => toggle(!show)}
            >
              {show ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
          </div>
        </div>
      )}
      <button
        type="submit"
        className="accessSubmit"
        disabled={disabled || pending}
      >
        {pending ? "Please wait…" : label}
        <ArrowRight size={19} aria-hidden="true" />
      </button>
    </>
  );
}
