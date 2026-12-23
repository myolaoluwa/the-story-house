"use client";
import { useActionState, useRef, useState } from "react";
import { requestSupport } from "./actions";

export default function SupportForm({
  projects,
}: {
  projects: { id: string; title: string }[];
}) {
  const request = useRef("");
  const submitting = useRef(false);
  const [message, setMessage] = useState("");
  const [project, setProject] = useState(projects[0]?.id ?? "");
  const [state, action, pending] = useActionState<
    Parameters<typeof requestSupport>[0],
    FormData
  >(
    async (previous: Parameters<typeof requestSupport>[0], form: FormData) => {
      try {
        form.set("project", project);
        form.set("request", (request.current ||= crypto.randomUUID()));
        const result = await requestSupport(previous, form);
        if (result.status === "saved" || result.status === "changed")
          request.current = "";
        if (result.status === "saved") setMessage("");
        return result;
      } catch {
        return {
          status: "error",
          message:
            "We couldn’t confirm your request. Your message is still here. Please try again.",
        };
      } finally {
        submitting.current = false;
      }
    },
    { status: "idle", message: "" },
  );
  return (
    <form
      action={action}
      className="fields"
      onSubmit={(event) => {
        if (submitting.current) event.preventDefault();
        else submitting.current = true;
      }}
    >
      {projects.length === 1 ? (
        <input type="hidden" name="project" value={projects[0].id} />
      ) : (
        <label>
          Project
          <select
            name="project"
            required
            value={project}
            onChange={(event) => setProject(event.target.value)}
            disabled={pending}
          >
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.title}
              </option>
            ))}
          </select>
        </label>
      )}
      <label className="wide">
        How can the team help?
        <textarea
          name="message"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          required
          minLength={1}
          maxLength={4000}
          readOnly={pending}
        />
      </label>
      <button className="action" disabled={pending}>
        {pending ? "Saving request…" : "Send private request"}
      </button>
      {state.message && (
        <p role={state.status === "saved" ? "status" : "alert"}>
          {state.message}
        </p>
      )}
    </form>
  );
}
