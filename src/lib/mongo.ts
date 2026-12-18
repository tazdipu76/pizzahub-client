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
