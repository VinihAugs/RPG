require("dotenv").config();
const mongoose = require("mongoose");
const { createApp } = require("./app");
async function start() {
  const app = createApp(process.env);
  const port = Number(process.env.PORT || 3001);
  if (
    !process.env.MONGODB_URI ||
    !Number.isInteger(port) ||
    port < 1 ||
    port > 65535
  )
    throw Error();
  await mongoose.connect(process.env.MONGODB_URI, {
    serverSelectionTimeoutMS: 10000,
  });
  await Promise.all(
    Object.values(mongoose.models).map((model) => model.init()),
  );
  const server = app.listen(port, () => console.log("API pronta"));
  function stop() {
    const deadline = setTimeout(() => process.exit(1), 10000).unref();
    server.close(async () => {
      await mongoose.disconnect();
      clearTimeout(deadline);
    });
  }
  server.once("error", () => {
    process.exitCode = 1;
    stop();
  });
  process.once("SIGTERM", stop);
  process.once("SIGINT", stop);
}
start().catch(async () => {
  console.error("Falha ao iniciar. Verifique ambiente e MongoDB.");
  process.exitCode = 1;
  await mongoose.disconnect();
});
