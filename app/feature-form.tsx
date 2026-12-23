"use client";
import { useActionState, startTransition } from "react";
export default function Form({
  action,
  available,
  children,
}: {
  action: (prev: string, data: FormData) => Promise<string>;
  available: boolean;
  children: React.ReactNode;
}) {
  const [error, send, pending] = useActionState(action, "");

  return (
    <form
      method="post"
      className="form"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        startTransition(() => send(data));
      }}
    >
      {!available && (
        <p className="notice">
          Applications are temporarily unavailable. This preview cannot save
          your details.
        </p>
      )}
      <fieldset disabled={!available || pending}>
        {children}
        <button className="button">
          {pending ? "Submitting…" : "Submit for review"}
        </button>
      </fieldset>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
    </form>
  );
}
