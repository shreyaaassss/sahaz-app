import mongoose from "mongoose";

export async function connectDB(uri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/sahaz") {
  if (mongoose.connection.readyState === 1) return mongoose.connection;
  mongoose.set("strictQuery", true);
  await mongoose.connect(uri);
  return mongoose.connection;
}

export async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}
