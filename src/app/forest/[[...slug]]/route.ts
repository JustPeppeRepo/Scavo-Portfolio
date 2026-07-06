import type { NextRequest } from "next/server";
import { ensureForestAgentStarted } from "@/lib/forest/agent";
import { handleForestRequest } from "@/lib/forest/handle-request";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

async function forestHandler(request: NextRequest) {
  const app = await ensureForestAgentStarted();
  return handleForestRequest(request, app);
}

export const GET = forestHandler;
export const POST = forestHandler;
export const PUT = forestHandler;
export const PATCH = forestHandler;
export const DELETE = forestHandler;
export const OPTIONS = forestHandler;
