import type { NextRequest } from "next/server";
import type { UserId } from "@/domain/shared/ids.types";

export type RequestContext<P> = { request: NextRequest; requestId: string; params: Promise<P> };

export type AuthedContext<P> = RequestContext<P> & { userId: UserId };

export type Step<C> = (context: C) => Promise<Response>;
