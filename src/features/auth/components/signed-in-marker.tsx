"use client";

import { useEffect } from "react";
import { markSignedIn } from "../signed-in-document";

/** In the wallet layout: records that this document shows private data. Renders nothing. */
export function SignedInMarker() {
  useEffect(() => {
    markSignedIn();
  }, []);
  return null;
}
