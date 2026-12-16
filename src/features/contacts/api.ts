import { requestJson } from "@/shared/api/client";
import { contactDto } from "./contracts";

/** POST /api/contacts: the server finds the account and checks duplicates. */
export function saveContact(input: { identifier: string; name?: string }) {
  return requestJson("/api/contacts", contactDto, { method: "POST", body: input });
}
