import { MongoClient, type Db } from "mongodb";

const uri = process.env.MONGODB_URI;

if (!uri) {
  console.warn("MONGODB_URI is not set — API routes cannot reach the database.");
}

declare global {
  // eslint-disable-next-line no-var
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

function createClient(): Promise<MongoClient> {
  if (!uri) {
    return Promise.reject(new Error("MONGODB_URI is not configured"));
  }
  const client = new MongoClient(uri);
  return client.connect();
}

/** Reuse one connection across hot reloads (dev) and serverless invocations. */
export function getMongoClient(): Promise<MongoClient> {
  if (process.env.NODE_ENV === "development") {
    if (!global._mongoClientPromise) {
      global._mongoClientPromise = createClient();
    }
    return global._mongoClientPromise;
  }
  return createClient();
}

export async function getDb(name = process.env.MONGODB_DB ?? "staked"): Promise<Db> {
  const client = await getMongoClient();
  return client.db(name);
}