const express = require("express");
const mongoose = require("mongoose");
const { rateLimit } = require("express-rate-limit");
const { ZodError } = require("zod");
/** @param {NodeJS.ProcessEnv} env Runtime configuration, also supplied by isolated tests. */
function createApp(env) {
  const {
    JWT_SECRET: secret,
    FRONTEND_URL: origin,
    GOOGLE_CLIENT_ID: googleId,
  } = env;
  if (
    !secret ||
    secret.length > 1024 ||
    Buffer.byteLength(secret.trim()) < 32 ||
    !origin ||
    new URL(origin).origin !== origin ||
    !/^https?:/.test(origin) ||
    (env.NODE_ENV === "production" && !origin.startsWith("https://"))
  )
    throw Error("Configuração inválida");
  if (
    googleId &&
    !/^\d+-[A-Za-z0-9_-]+\.apps\.googleusercontent\.com$/.test(googleId)
  )
    throw Error("Google client ID inválido");
  const hops = env.TRUST_PROXY_HOPS || "0";
  if (!/^[0-3]$/.test(hops)) throw Error("Proxy inválido");
  const app = express();
  if (hops !== "0") app.set("trust proxy", Number(hops));

  Object.assign(app.locals, { secret, googleId });
  app.use(require("helmet")());
  app.use((req, res, next) => {
    res.set("Cache-Control", "no-store");
    if (req.headers.origin && req.headers.origin !== origin)
      return res.status(403).json({ message: "Origem inválida" });
    next();
  });
  app.use(require("cors")({ origin }));
  const limit = (limit, skipSuccessfulRequests = false) =>
    rateLimit({
      windowMs: 60000,
      skipSuccessfulRequests,
      limit,
      message: { message: "Aguarde antes de tentar novamente" },
    });
  app.get("/api/health", (req, res) => {
    const ok = mongoose.connection.readyState === 1;
    res.status(ok ? 200 : 503).json({ ok });
  });
  app.use(limit(150));
  app.use(
    [
      "/api/auth/login",
      "/api/auth/register",
      "/api/auth/google",
      "/api/auth/change-password",
    ],
    limit(12, true),
  );
  app.use((req, res, next) => {
    if (["POST", "PUT"].includes(req.method) && !req.is("application/json"))
      return res.status(415).json({ message: "Envie JSON" });
    next();
  });
  app.use(
    express.json({
      limit: "128kb",
      reviver(key, value) {
        if (
          key.startsWith("$") ||
          key.includes(".") ||
          ["__proto__", "prototype", "constructor"].includes(key)
        )
          throw SyntaxError();
        return value;
      },
    }),
  );

  for (const route of [
    "auth",
    "characters",
    "users",
    "classes",
    "races",
    "characterIcons",
  ])
    app.use(
      "/api/" + (route === "characterIcons" ? "character-icons" : route),
      require("./routes/" + route),
    );
  app.use((req, res) =>
    res.status(404).json({ message: "Recurso não encontrado" }),
  );
  app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    const code =
      err.code === 11000 || err.name === "VersionError"
        ? 409
        : err instanceof ZodError ||
            ["ValidationError", "CastError"].includes(err.name)
          ? 400
          : [400, 413, 415].includes(err.status)
            ? err.status
            : 500;
    res.status(code).json({
      message:
        {
          400: "Dados inválidos",
          409: "Conflito de dados",
          413: "Corpo muito grande",
          415: "Formato inválido",
        }[code] || "Erro interno",
    });
  });
  return app;
}
module.exports = { createApp };
