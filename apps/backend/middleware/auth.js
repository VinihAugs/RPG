const jwt = require("jsonwebtoken");
const User = require("../models/User");
const options = { issuer: "arcane", audience: "arcane-web" };
function issue(user, secret) {
  return jwt.sign({ ver: user.sessionVersion }, secret, {
    ...options,
    subject: user.id,
    algorithm: "HS256",
    expiresIn: "1h",
  });
}
async function authenticateToken(req, res, next) {
  const deny = () => res.status(401).json({ message: "Sessão inválida" });
  let payload;
  try {
    const token = /^Bearer (\S+)$/.exec(req.get("authorization"))?.[1];
    payload = jwt.verify(token, req.app.locals.secret, {
      ...options,
      algorithms: ["HS256"],
      maxAge: "1h",
    });
  } catch {
    return deny();
  }
  if (!/^[a-f0-9]{24}$/.test(payload.sub)) return deny();
  const user = await User.findById(payload.sub);
  if (!user?.isActive || user.sessionVersion !== payload.ver) return deny();
  req.user = user;
  next();
}
module.exports = { authenticateToken, issue };
