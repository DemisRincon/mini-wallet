export type LoginState =
  | { status: "idle"; attempt: 0; values: { identifier: string } }
  | {
      status: "error";
      /** Increases with every answer, so the form can tell answers apart. */
      attempt: number;
      /** What was typed, so the field keeps it after React resets the form. The password never comes back. */
      values: { identifier: string };
      fieldErrors?: { identifier?: string; password?: string };
      formError?: { title: string; description: string };
    };
