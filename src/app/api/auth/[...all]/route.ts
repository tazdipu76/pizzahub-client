import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/lib/auth";
import { ensureMongoConnected } from "@/lib/mongo";

const handlers = toNextJsHandler(auth);

// On serverless, a warm instance's MongoClient topology may be closed
// (freeze/thaw or a failed cold-start connect) — reopen it before handling
// so one bad cold start does not poison every later request. Connection
// failures are swallowed here: Better Auth surfaces its own error response.
function withDb(handler: (req: Request) => Promise<Response>) {
  return async (req: Request) => {
    await ensureMongoConnected().catch(() => undefined);
    return handler(req);
  };
}

export const GET = withDb(handlers.GET);
export const POST = withDb(handlers.POST);
