const jwt = require("jsonwebtoken");
const { httpError } = require("../lib/httpError");

function authRequired(req, res, next) {
  const auth = req.headers.authorization || "";
  const [type, token] = auth.split(" ");

  if (type !== "Bearer" || !token) {
    return next(httpError(401, "Token ausente (Authorization: Bearer <token>)"));
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) return next(httpError(500, "JWT_SECRET não configurado"));

  try {
    const decoded = jwt.verify(token, secret);

    // tenantId obrigatório no token
    if (!decoded.tenantId) return next(httpError(401, "Token inválido (sem tenantId)"));

    // garante que token do tenant A não funciona no tenant B
    if (!req.tenant) return next(httpError(500, "Tenant não resolvido"));
    if (Number(decoded.tenantId) !== Number(req.tenant.id)) {
      return next(httpError(403, "Token não pertence a este condomínio (tenant mismatch)"));
    }

    req.user = {
      id: decoded.sub,
      tenantId: decoded.tenantId,
      username: decoded.username,
      role: decoded.role,
      name: decoded.name,
    };

    return next();
  } catch {
    return next(httpError(401, "Token inválido ou expirado"));
  }
}

module.exports = { authRequired };
