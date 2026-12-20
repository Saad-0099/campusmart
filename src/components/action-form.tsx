"use client"; // shows the error message and the "please wait" state of a Server Action

import { startTransition, useActionState } from "react";

// A Server Action that returns an error message, or nothing when it worked
type Action = (previous: string | null | undefined, formData: FormData) => Promise<string | null | undefined>;

// Used by every form with an error message. The fields (children) can stay Server Components.
export function ActionForm({ action, children }: { action: Action; children: React.ReactNode }) {
  const [error, submit, pending] = useActionState(action, null);

  return (
    <form
      action={submit}
      onSubmit={(event) => {
        // React empties a form after its action. Submitting it ourselves keeps the text when there is an error.
        event.preventDefault();
        const button = (event.nativeEvent as SubmitEvent).submitter;
        const data = new FormData(event.currentTarget, button);
        startTransition(() => submit(data));
      }}
    >
      {error && <p role="alert" className="mb-4 font-semibold text-danger">{error}</p>}
      <fieldset disabled={pending} className="space-y-4">{children}</fieldset>
    </form>
  );
}
