const { z } = require("zod");
const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const usersService = require("../services/users.service");
const passwordService = require("../services/password.service");
const { httpError } = require("../lib/httpError");

const createUserSchema = z.object({
  username: z.string().min(3),
  name: z.string().min(1),
  role: z.enum(["ADMIN", "SINDICO", "PORTARIA", "FUNCIONARIO"]),
});

const idSchema = z.coerce.number().int().positive();

async function list(req, res) {
  const tenantId = req.tenant.id;
  const items = await usersService.listUsers(tenantId);
  res.json(items);
}

async function create(req, res) {
  const tenantId = req.tenant.id;
  const data = createUserSchema.parse(req.body);

  const existing = await usersService.findByUsername(tenantId, data.username);
  if (existing) throw httpError(409, "Username já existe neste condomínio");

  const tempPassword = crypto.randomBytes(6).toString("base64url");
  const passwordHash = await bcrypt.hash(tempPassword, 10);

  const user = await usersService.createUser(tenantId, {
    username: data.username,
    name: data.name,
    role: data.role,
    passwordHash,
    mustChangePassword: true,
  });

  res.status(201).json({ user, tempPassword });
}

async function resetPassword(req, res) {
  const tenantId = req.tenant.id;
  const id = idSchema.parse(req.params.id);

  const tempPassword = crypto.randomBytes(6).toString("base64url");
  await passwordService.setTempPassword(tenantId, id, tempPassword);

  res.json({ message: "Senha resetada", tempPassword });
}

async function setActive(req, res) {
  const tenantId = req.tenant.id;
  const id = idSchema.parse(req.params.id);
  const bodySchema = z.object({ isActive: z.boolean() });
  const { isActive } = bodySchema.parse(req.body);

  const user = await usersService.setActive(tenantId, id, isActive);
  if (!user) throw httpError(404, "Usuário não encontrado");

  res.json({ user });
}

module.exports = { list, create, resetPassword, setActive };
