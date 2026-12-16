"use client";

import { useEffect } from "react";
import { forgetTransferDraft } from "@/features/transfers/draft/transfer-draft-store";
import { reloadDocument, wasSignedIn } from "../signed-in-document";

/**
 * On the login page, makes sure nothing from the previous session stays in memory.
 *
 * With Cache Components, Next keeps the pages the person left inside React
 * `<Activity>`: after signing out, or when a session ends, the old balance and
 * movements are still in the document, hidden, and client state such as a form's
 * contact list survives into the next sign-in. If this document has shown the
 * signed-in area (`SignedInMarker`), the login page loads itself again as a new
 * document, which drops all of it (ADR-022, G7; the Next guide recommends a full load
 * for logout). It also deletes the transfer draft saved in this tab, which would
 * otherwise outlive the session. Renders nothing.
 */
export function FreshDocument() {
  useEffect(() => {
    forgetTransferDraft();
    if (wasSignedIn()) reloadDocument();
  }, []);
  return null;
}
