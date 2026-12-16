/** What the new-contact form shows after a failed save, per place on screen. */
export type ContactSaveProblem =
  | { kind: "field"; field: "identifier" | "name"; message: string }
  | { kind: "form"; title: string; description: string }
  | { kind: "session-ended" };
