const { z } = require("zod");
const authService = require("../services/auth.service");
const usersService = require("../services/users.service");
const passwordService = require("../services/password.service");

const registerAdminSchema = z.object({
  username: z.string().min(3),
  name: z.string().min(1),
  password: z.string().min(6),
  setupToken: z.string().min(1),
});

const loginSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(6),
});

async function registerAdmin(req, res) {
  const data = registerAdminSchema.parse(req.body);
  const tenantId = req.tenant.id;

  const result = await authService.registerAdmin(tenantId, data);
  res.status(201).json(result);
}

async function login(req, res) {
  const data = loginSchema.parse(req.body);
  const tenantId = req.tenant.id;

  const result = await authService.login(tenantId, data);
  res.json(result);
}

async function me(req, res) {
  const tenantId = req.tenant.id;
  const userId = Number(req.user.id);

  const user = await usersService.findSafeById(tenantId, userId);
  res.json({ user });
}

async function changePassword(req, res) {
  const tenantId = req.tenant.id;
  const userId = Number(req.user.id);
  const data = changePasswordSchema.parse(req.body);

  const user = await passwordService.changePassword(tenantId, userId, data.currentPassword, data.newPassword);
  res.json({ user });
}

module.exports = { registerAdmin, login, me, changePassword };
