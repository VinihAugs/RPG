const test = require("node:test");
const assert = require("node:assert/strict");
const { MongoMemoryServer } = require("mongodb-memory-server-core");
const mongoose = require("mongoose");
const request = require("supertest");
const jwt = require("jsonwebtoken");
const { createApp } = require("../apps/backend/app");
const secret = require("crypto").randomBytes(32).toString("hex");
const config = {
  JWT_SECRET: secret,
  FRONTEND_URL: "http://localhost:8080",
  GOOGLE_CLIENT_ID: "123-local.apps.googleusercontent.com",
};
test("configuração obrigatória", () => {
  assert.throws(() => createApp({ ...config, JWT_SECRET: "" }));
  assert.throws(() => createApp({ ...config, NODE_ENV: "production" }));
});
test("API com MongoDB temporário", async (t) => {
  const mongo = await MongoMemoryServer.create();
  t.after(async () => {
    await mongoose.disconnect();
    await mongo.stop();
  });
  await mongoose.connect(mongo.getUri());
  const api = request(createApp(config));
  const credentials = { email: "a@example.org", password: "Fictional!123" };
  const register = (email) =>
    api
      .post("/api/auth/register")
      .send({ ...credentials, name: "Mira", email });
  const a = (await register(credentials.email).expect(201)).body;
  assert.ok(!JSON.stringify(a).includes("password"));
  const b = (await register("b@example.org").expect(201)).body;
  await register("A@example.org").expect(409);
  await api
    .post("/api/auth/login")
    .send({ ...credentials, password: "wrong" })
    .expect(401);
  await api
    .post("/api/auth/login")
    .send({ ...credentials, email: { $ne: null } })
    .expect(400);
  await api
    .post("/api/auth/login")
    .send({ ...credentials, password: "é".repeat(37) })
    .expect(400);
  await api.post("/api/auth/login").send(credentials).expect(200);
  const expired = jwt.sign({ ver: 0 }, secret, {
    issuer: "arcane",
    audience: "arcane-web",
    subject: a.user.id,
    expiresIn: -1,
  });
  const auth = (req, who = a) =>
    req.set("Authorization", "Bearer " + who.token);
  const url = "/api/characters";
  await auth(api.get(url), { token: expired }).expect(401);
  await api.get(url).set("Origin", "https://other.example").expect(403);
  await api.get(url).expect(401);
  await api.get("/api/health").expect(200);
  await api.get("/api/classes/1a").expect(400);
  await api.get("/api/classes").expect(200);
  await auth(api.get("/api/auth/me")).expect(200);
  await auth(api.post(url))
    .type("json")
    .send('{"__proto__":{"admin":true}}')
    .expect(400);
  await auth(api.post(url))
    .send({ name: "x".repeat(140000) })
    .expect(413);
  await auth(api.post(url)).type("form").send({ name: "x" }).expect(415);
  const data = { name: "Mira", class: "Bárbaro", race: "Elfo" };
  const { character } = (await auth(api.post(url)).send(data).expect(201)).body;
  assert.equal(character.combat.currentHp, 12);
  assert.equal(character.modifiers.charisma, 0);
  const id = url + "/" + character._id;
  for (const req of [
    api.get(id),
    api.put(id).send({ name: "X" }),
    api.delete(id),
    api.post(id + "/heal").send({ amount: 1 }),
    api.post(id + "/damage").send({ amount: 1 }),
  ])
    await auth(req, b).expect(404);
  assert.equal((await auth(api.get(url), b)).body.count, 0);
  await auth(api.get(url + "/bad")).expect(400);
  for (const bad of [
    { userId: b.user.id },
    { level: 0 },
    { attributes: { strength: 31 } },
    { attributes: { constructor: "x" } },
    { notes: { $gt: "" } },
    { equipment: [{ name: "x", quantity: -1 }] },
    { spells: [{ name: "x", level: 10 }] },
    { combat: { currentHp: 13 } },
  ])
    await auth(api.put(id)).send(bad).expect(400);
  await auth(api.post(url))
    .send({ ...data, userId: b.user.id })
    .expect(400);
  await auth(api.post(id + "/damage"))
    .send({ amount: 12 })
    .expect(200);
  await auth(api.put(id)).send({ version: 0, name: "Stale" }).expect(409);
  await auth(api.put(id))
    .send({
      notes: "nota",
      level: 5,
      equipment: [{ name: "Cajado", quantity: 1 }],
    })
    .expect(200);
  const saved = (await auth(api.get(id))).body.character;
  assert.equal(saved.equipment[0].quantity, 1);
  assert.equal(saved.notes, "nota");
  assert.equal(saved.combat.currentHp, 0);
  await auth(api.put(id))
    .send({ attributes: { dexterity: 15 } })
    .expect(200);
  const healed = (
    await auth(api.post(id + "/heal"))
      .send({ amount: 999 })
      .expect(200)
  ).body.character;
  assert.equal(healed.combat.currentHp, 12);
  assert.equal(healed.combat.armorClass, 12);
  await auth(api.delete(id)).expect(200);
  await auth(api.get(id)).expect(404);
  await t.test(
    "Google: assinatura local e distribuição de chaves simulada",
    async (t) => {
      const { generateKeyPairSync } = require("node:crypto");
      const keys = () => generateKeyPairSync("rsa", { modulusLength: 2048 });
      const pair = keys();
      const { OAuth2Client } = require("google-auth-library");
      t.mock.method(
        OAuth2Client.prototype,
        "getFederatedSignonCertsAsync",
        async () => ({
          certs: {
            fixture: pair.publicKey.export({ type: "spki", format: "pem" }),
          },
        }),
      );
      const google = request(createApp(config));
      const claims = {
        sub: "test-identity",
        iss: "https://accounts.google.com",
        email: "demo@example.org",
        name: "ユナ",
        email_verified: true,
        aud: config.GOOGLE_CLIENT_ID,
        exp: Math.floor(Date.now() / 1000) + 300,
      };
      function sign(changes, key = pair.privateKey) {
        return jwt.sign({ ...claims, ...changes }, key, {
          algorithm: "RS256",
          keyid: "fixture",
        });
      }
      const login = (credential) =>
        google.post("/api/auth/google").send({ credential });
      for (const invalid of [
        { aud: "other" },
        { iss: "https://example.org" },
        { exp: 1 },
        { exp: Math.floor(Date.now() / 1000) - 1 },
        { email_verified: false },
        { sub: "" },
        { email: credentials.email },
      ])
        await login(sign(invalid)).expect(401);
      await login(sign({}, keys().privateKey)).expect(401);
      await login("broken").expect(401);
      await google
        .post("/api/auth/google")
        .send({ credential: sign({}), email: credentials.email })
        .expect(400);
      const first = (await login(sign({})).expect(200)).body;
      assert.equal(first.user.name, "ユナ");
      assert.ok(!("googleId" in first.user));
      const second = (
        await login(sign({ email: "new@example.org" })).expect(200)
      ).body;
      assert.equal(second.user.id, first.user.id);
      await login(sign({ sub: "different" })).expect(401);
      await auth(google.get("/api/auth/me"), first).expect(200);
      await request(createApp({ ...config, GOOGLE_CLIENT_ID: "" }))
        .post("/api/auth/google")
        .send({ credential: "mock" })
        .expect(503);
    },
  );
  await auth(api.post("/api/auth/change-password"))
    .send({ currentPassword: credentials.password, newPassword: "Another1234" })
    .expect(200);
  await auth(api.get(url)).expect(401);
});
