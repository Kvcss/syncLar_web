const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { httpError } = require("../lib/httpError");
const usersService = require("./users.service");

function signToken({ id, tenantId, username, name, role }) {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw httpError(500, "JWT_SECRET não configurado");

  const expiresIn = process.env.JWT_EXPIRES_IN || "7d";

  return jwt.sign(
    { tenantId, role, username, name },
    secret,
    { subject: String(id), expiresIn }
  );
}

// cria um ADMIN dentro do tenant atual (usado no bootstrap do tenant ou pra criar novo admin com setupToken)
async function registerAdmin(tenantId, { username, name, password, setupToken }) {
  const required = process.env.ADMIN_SETUP_TOKEN;
  if (!required) throw httpError(500, "ADMIN_SETUP_TOKEN não configurado");
  if (setupToken !== required) throw httpError(403, "Token de setup inválido");

  const existing = await usersService.findByUsername(tenantId, username);
  if (existing) throw httpError(409, "Username já cadastrado neste condomínio");

  const passwordHash = await bcrypt.hash(password, 10);

  const user = await usersService.createUser(tenantId, {
    username,
    name,
    passwordHash,
    role: "ADMIN",
    mustChangePassword: false,
  });

  const token = signToken(user);
  return { user, token };
}

async function login(tenantId, { username, password }) {
  const userDb = await usersService.findByUsername(tenantId, username);
  if (!userDb || !userDb.isActive) throw httpError(401, "Usuário ou senha inválidos");

  const ok = await bcrypt.compare(password, userDb.passwordHash);
  if (!ok) throw httpError(401, "Usuário ou senha inválidos");

  const safeUser = {
    id: userDb.id,
    tenantId: userDb.tenantId,
    username: userDb.username,
    name: userDb.name,
    role: userDb.role,
    mustChangePassword: userDb.mustChangePassword,
  };

  const token = signToken(safeUser);
  return { user: safeUser, token };
}

module.exports = { signToken, registerAdmin, login };
