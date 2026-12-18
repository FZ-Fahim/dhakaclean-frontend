import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI || "mongodb://localhost:27017/dhakaclean";

declare global {
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

const client = new MongoClient(uri);

export const mongoClientPromise: Promise<MongoClient> =
  global._mongoClientPromise || (global._mongoClientPromise = client.connect());

export async function getMongoDb() {
  const connectedClient = await mongoClientPromise;
  return connectedClient.db();
}
