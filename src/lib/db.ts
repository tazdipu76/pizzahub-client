import { type Db, MongoClient } from "mongodb";

declare global {
  // eslint-disable-next-line no-var
  var __pizzahubMongoClientPromise: Promise<MongoClient> | undefined;
}

function createClientPromise(): Promise<MongoClient> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is not configured");
  }

  const client = new MongoClient(uri, {
    maxPoolSize: 15,
    minPoolSize: 1,
    serverSelectionTimeoutMS: 10000,
  });

  return client.connect().catch((err) => {
    global.__pizzahubMongoClientPromise = undefined;
    throw err;
  });
}

export async function getMongoClient(): Promise<MongoClient> {
  if (process.env.NODE_ENV === "development") {
    if (!global.__pizzahubMongoClientPromise) {
      global.__pizzahubMongoClientPromise = createClientPromise();
    }
    return global.__pizzahubMongoClientPromise;
  }

  if (!global.__pizzahubMongoClientPromise) {
    global.__pizzahubMongoClientPromise = createClientPromise();
  }
  return global.__pizzahubMongoClientPromise;
}

export async function getMongoDb(): Promise<Db> {
  const client = await getMongoClient();
  const dbName = process.env.MONGODB_DATABASE;
  return dbName ? client.db(dbName) : client.db();
}
