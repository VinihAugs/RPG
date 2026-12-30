const { MongoMemoryServer } = require("mongodb-memory-server-core");
const { randomBytes } = require("crypto");
const mongoose = require("mongoose");
const { createApp } = require("../apps/backend/app");
async function run() {
  const mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  const app = createApp({
    JWT_SECRET: randomBytes(32).toString("hex"),
    FRONTEND_URL: "http://127.0.0.1:4180",
  });
  const server = app.listen(3180, "127.0.0.1");
  async function stop() {
    server.close();
    await mongoose.disconnect();
    await mongo.stop();
  }
  process.once("SIGTERM", stop);
  process.once("SIGINT", stop);
}
run().catch(() => {
  console.error("Test startup failed");
  process.exit(1);
});
