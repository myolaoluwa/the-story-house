"use client";
import { useState } from "react";
import { useFormStatus } from "react-dom";
import { ArrowRight, Eye, EyeOff, Mail, LockKeyhole } from "lucide-react";

export default function Credentials({
  disabled,
}: {
  mode: "team";
  disabled: boolean;
}) {
  const [show, toggle] = useState(false);
  const { pending } = useFormStatus();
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
      <div className="accessField">
        <div className="accessRow">
          <label htmlFor="accessPassword">Password</label>
        </div>
        <div className="accessInput">
          <LockKeyhole size={19} aria-hidden="true" />
          <input
            type={show ? "text" : "password"}
            id="accessPassword"
            name="password"
            autoComplete="current-password"
            placeholder="Enter your password"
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
      <button
        type="submit"
        className="accessSubmit"
        disabled={disabled || pending}
      >
        {pending ? "Please wait…" : "Sign in"}
        <ArrowRight size={19} aria-hidden="true" />
      </button>
    </>
  );
}
