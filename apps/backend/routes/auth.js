const router = require("express").Router();
const { z } = require("zod");
const bcrypt = require("bcryptjs");
const { OAuth2Client } = require("google-auth-library");
const User = require("../models/User");
const { authenticateToken, issue } = require("../middleware/auth");
const email = z.string().trim().max(254).email().toLowerCase();
const name = z.string().trim().min(1).max(100);
const password = z
  .string()
  .min(1)
  .max(72)
  .refine((v) => Buffer.byteLength(v) <= 72);
const strong = password.refine((v) => v.trim().length >= 10);
const dummy = bcrypt.hashSync(require("crypto").randomUUID(), 12);
const deny = (res) =>
  res.status(401).json({ message: "Credenciais inválidas" });
function profile({ id, email, name, avatar, lastLogin, createdAt }) {
  return { id, email, name, avatar, lastLogin, createdAt };
}
async function session(res, user, status = 200) {
  if (!user.isActive) return deny(res);
  user.lastLogin = new Date();
  await User.updateOne(
    { _id: user.id },
    { $set: { lastLogin: user.lastLogin } },
  );
  res.status(status).json({
    message: "Autenticado",
    user: profile(user),
    token: issue(user, res.app.locals.secret),
  });
}
router.post("/register", async (req, res) => {
  const data = z
    .object({ name, email, password: strong })
    .strict()
    .parse(req.body);
  return session(res, await User.create(data), 201);
});
router.post("/login", async (req, res) => {
  const data = z.object({ email, password }).strict().parse(req.body);
  const user = await User.findOne({ email: data.email }).select("+password");
  const valid = await bcrypt.compare(data.password, user?.password || dummy);
  if (!valid || !user?.password) return deny(res);
  return session(res, user);
});
const google = new OAuth2Client();
router.post("/google", async (req, res) => {
  const { credential } = z
    .object({ credential: z.string().min(1).max(8192) })
    .strict()
    .parse(req.body);
  const audience = req.app.locals.googleId;
  if (!audience)
    return res.status(503).json({ message: "Google indisponível" });
  let payload;
  try {
    payload = (
      await google.verifyIdToken({ idToken: credential, audience })
    ).getPayload();
  } catch {
    return deny(res);
  }
  if (
    payload?.email_verified !== true ||
    typeof payload.sub !== "string" ||
    !payload.sub.trim() ||
    !email.safeParse(payload.email).success ||
    !Number.isSafeInteger(payload.exp) ||
    payload.aud !== audience ||
    !["accounts.google.com", "https://accounts.google.com"].includes(
      payload.iss,
    ) ||
    !(payload.exp > Date.now() / 1000)
  )
    return deny(res);
  const googleId = payload.sub;
  let user = await User.findOne({ googleId });
  if (!user) {
    const address = email.parse(payload.email);
    if (await User.exists({ email: address })) return deny(res);
    user = await User.create({
      googleId,
      email: address,
      name: name.parse(payload.name || address.split("@")[0]),
      avatar: payload.picture,
    });
  }
  return session(res, user);
});
router.use(authenticateToken);
router.get("/me", (req, res) => res.json({ user: profile(req.user) }));
router.put("/profile", async (req, res) => {
  const data = z
    .object({
      name: name.optional(),
      avatar: z
        .string()
        .max(2048)
        .url()
        .startsWith("https://")
        .nullable()
        .optional(),
    })
    .strict()
    .parse(req.body);
  req.user.set(data);
  await req.user.save();
  res.json({ message: "Perfil atualizado", user: profile(req.user) });
});
router.post("/change-password", async (req, res) => {
  const data = z
    .object({ currentPassword: password, newPassword: strong })
    .strict()
    .parse(req.body);
  const user = await User.findById(req.user.id).select("+password");
  if (!user?.password || !(await user.comparePassword(data.currentPassword)))
    return deny(res);
  user.password = data.newPassword;
  user.sessionVersion++;
  await user.save();
  res.json({ message: "Entre novamente" });
});
module.exports = router;
