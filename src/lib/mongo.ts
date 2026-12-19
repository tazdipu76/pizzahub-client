import { MongoClient } from "mongodb";

// Single MongoClient for the whole Next.js process, shared by Better Auth's
// MongoDB adapter and any direct DB access. Cached on globalThis so dev hot
// reloads never create duplicate clients. Never closed per-request — that
// (plus duplicate clients) caused `MongoTopologyClosedError` historically.
declare global {
  var __pizzahubMongoClient: MongoClient | undefined;
}

export function mongoUri(): string {
  const uri =
    process.env.MONGO_URI ||
    process.env.MONGODB_URI ||
    process.env.BETTER_AUTH_MONGO_URI;
  if (!uri) throw new Error("MONGO_URI is not configured");
  return uri;
}

export function databaseName(): string {
  // Existing Better Auth records live in "wedding-planner"; keep both apps
  // pointed at the same database (see .env.example).
  return (
    process.env.DB_NAME || process.env.MONGODB_DATABASE || "wedding-planner"
  );
}

export function getMongoClient(): MongoClient {
  if (!global.__pizzahubMongoClient) {
    global.__pizzahubMongoClient = new MongoClient(mongoUri(), {
      maxPoolSize: 15,
      minPoolSize: 1,
      serverSelectionTimeoutMS: 10000,
    });
  }
  return global.__pizzahubMongoClient;
}

declare global {
  var __pizzahubMongoConnectPromise: Promise<MongoClient> | undefined;
}

/**
 * Serverless resilience: on Vercel, a warm function's MongoClient can lose
 * its topology (freeze/thaw or a failed first connect during cold start),
 * after which every operation fails with MongoTopologyClosedError forever
 * because the cached client is never recreated. The driver nulls `topology`
 * when closed and `connect()` on the same instance reopens it, so callers
 * (auth route handler, auth Server Actions, proxy) await this first. The
 * Better Auth adapter captured this same client instance, so reopening it
 * in place also repairs the adapter — no stale references.
 */
export async function ensureMongoConnected(): Promise<MongoClient> {
  const client = getMongoClient();
  // `topology` is driver-internal (nulled when closed/never connected).
  if ((client as unknown as { topology?: unknown }).topology) return client;
  if (!global.__pizzahubMongoConnectPromise) {
    global.__pizzahubMongoConnectPromise = client
      .connect()
      .then((c) => {
        global.__pizzahubMongoConnectPromise = undefined;
        return c;
      })
      .catch((err) => {
        global.__pizzahubMongoConnectPromise = undefined;
        throw err;
      });
  }
  return global.__pizzahubMongoConnectPromise;
}
