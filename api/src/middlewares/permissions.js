const { httpError } = require("../lib/httpError");
const { hasPermission } = require("../lib/permissions");

function requirePermission(perm) {
  return function (req, res, next) {
    if (!req.user) return next(httpError(401, "Não autenticado"));
    if (!hasPermission(req.user.role, perm)) return next(httpError(403, "Sem permissão"));
    return next();
  };
}

module.exports = { requirePermission };
