import mongoose from "mongoose";

const uri = process.env.MONGODB_URI;

type MongooseCache = {
  connection: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
};

declare global {
  var mongooseCache: MongooseCache | undefined;
}

const cached = (global.mongooseCache ??= {
  connection: null,
  promise: null,
});

export async function connectToDatabase() {
  if (!uri) {
    throw new Error("MONGODB_URI is not configured.");
  }

  if (cached.connection) {
    return cached.connection;
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(uri, { dbName: "Ndangira" })
      .then((connection) => connection);
  }

  try {
    cached.connection = await cached.promise;
    return cached.connection;
  } catch (error) {
    cached.promise = null;
    throw error;
  }
}
