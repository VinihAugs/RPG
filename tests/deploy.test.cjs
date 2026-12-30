const test = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");
const { createApp } = require("../apps/backend/app");
const { spawnSync } = require("node:child_process");
const env = {
  NODE_ENV: "production",
  FRONTEND_URL: "https://demo.example.org",
  JWT_SECRET: require("node:crypto").randomBytes(32).toString("hex"),
};
test("production settings, CORS, health and rate limits behind one proxy", async () => {
  for (const bad of [
    { TRUST_PROXY_HOPS: "true" },
    { GOOGLE_CLIENT_ID: "invalid" },
    { FRONTEND_URL: "http://demo.example.org" },
    { FRONTEND_URL: "*" },
  ])
    assert.throws(() => createApp({ ...env, ...bad }));
  const api = request(createApp({ ...env, TRUST_PROXY_HOPS: "1" }));
  await api
    .get("/api/health")
    .set("Origin", env.FRONTEND_URL)
    .expect("Access-Control-Allow-Origin", env.FRONTEND_URL)
    .expect("Strict-Transport-Security", /max-age/)
    .expect(503);
  await api
    .options("/api/auth/login")
    .set("Origin", env.FRONTEND_URL)
    .set("Access-Control-Request-Method", "POST")
    .expect(204);
  await api
    .get("/api/health")
    .set("Origin", "https://other.example.org")
    .expect(403);
  const attempt = (ip) =>
    api.post("/api/auth/login").set("X-Forwarded-For", ip).send({});
  for (let n = 0; n < 12; n++) await attempt("192.0.2.1").expect(400);
  await attempt("192.0.2.1").expect(429);
  await attempt("192.0.2.2").expect(400);
});
test("startup fails closed and logs no URI or secret", () => {
  const child = spawnSync(process.execPath, ["apps/backend/server.js"], {
    env: {
      ...process.env,
      ...env,
      MONGODB_URI: "mongodb://test:fixture-private@127.0.0.1:1/isolated",
      GOOGLE_CLIENT_ID: "",
      TRUST_PROXY_HOPS: "0",
    },
    encoding: "utf8",
    timeout: 30000,
  });
  assert.equal(child.status, 1);
  const logs = child.stdout + child.stderr;
  assert.match(logs, /Falha ao iniciar/);
  assert.ok(
    !logs.includes(env.JWT_SECRET) && !/fixture-private|mongodb:/.test(logs),
  );
});

test("production startup with an isolated database", async (t) => {
  const { MongoMemoryServer } = require("mongodb-memory-server-core");
  const { spawn } = require("node:child_process");
  const { once } = require("node:events");
  const db = await MongoMemoryServer.create();
  t.after(() => db.stop());
  const child = spawn(process.execPath, ["apps/backend/server.js"], {
    env: {
      ...process.env,
      ...env,
      MONGODB_URI: db.getUri(),
      PORT: "3199",
      TRUST_PROXY_HOPS: "0",
      GOOGLE_CLIENT_ID: "",
    },
  });
  t.after(() => {
    if (child.exitCode === null) child.kill();
  });
  const log = await Promise.race([
    once(child.stdout, "data"),
    once(child, "exit").then(() => {
      throw Error("startup failed");
    }),
  ]);
  assert.match(String(log[0]), /API pronta/);
  const url = "http://127.0.0.1:3199/api/health";
  const res = await fetch(url, { headers: { Origin: env.FRONTEND_URL } });
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { ok: true });
  assert.equal(
    res.headers.get("access-control-allow-origin"),
    env.FRONTEND_URL,
  );
  const exit = once(child, "exit");
  child.kill();
  await exit;
});
