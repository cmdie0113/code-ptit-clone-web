const { findUserById, sanitizeUser } = require("../services/ojService");

const revokedTokens = new Set();

function issueToken(userId) {
  const payload = Buffer.from(
    JSON.stringify({
      userId: String(userId),
      issuedAt: Date.now()
    })
  ).toString("base64url");
  const token = `oj_${payload}`;
  return token;
}

function revokeToken(token) {
  revokedTokens.add(token);
}

function getUserFromToken(token) {
  if (!token || revokedTokens.has(token) || !token.startsWith("oj_")) {
    return null;
  }

  try {
    const payload = JSON.parse(Buffer.from(token.slice(3), "base64url").toString("utf8"));
    return payload.userId || null;
  } catch (error) {
    return null;
  }
}

async function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
  const userId = getUserFromToken(token);

  if (!userId) {
    return res.status(401).json({
      message: "Phien dang nhap khong hop le hoac da het han."
    });
  }

  const user = await findUserById(userId);
  if (!user) {
    revokeToken(token);
    return res.status(401).json({
      message: "Phien dang nhap khong hop le hoac da het han."
    });
  }

  req.user = sanitizeUser(user);
  req.token = token;
  return next();
}

module.exports = {
  getUserFromToken,
  issueToken,
  requireAuth,
  revokeToken
};
