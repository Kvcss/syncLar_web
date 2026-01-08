const bcrypt = require("bcryptjs");
const { httpError } = require("../lib/httpError");
const usersService = require("./users.service");

async function changePassword(tenantId, userId, currentPassword, newPassword) {
  const userDb = await usersService.findByIdWithHash(tenantId, userId);
  if (!userDb) throw httpError(404, "Usuário não encontrado");
  if (!userDb.isActive) throw httpError(403, "Usuário inativo");

  const ok = await bcrypt.compare(currentPassword, userDb.passwordHash);
  if (!ok) throw httpError(401, "Senha atual incorreta");

  const passwordHash = await bcrypt.hash(newPassword, 10);
  const updated = await usersService.updatePassword(tenantId, userId, passwordHash, false);
  if (!updated) throw httpError(404, "Usuário não encontrado");
  return updated;
}

async function setTempPassword(tenantId, userId, tempPassword) {
  const passwordHash = await bcrypt.hash(tempPassword, 10);
  const updated = await usersService.updatePassword(tenantId, userId, passwordHash, true);
  if (!updated) throw httpError(404, "Usuário não encontrado");
  return updated;
}

module.exports = { changePassword, setTempPassword };
