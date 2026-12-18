import type { Db } from "mongodb";
import { databaseName, getMongoClient } from "./mongo";

export async function getMongoDb(): Promise<Db> {
  const client = getMongoClient();
  return client.db(databaseName());
}

export { getMongoClient };
