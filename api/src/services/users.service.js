const prisma = require("../lib/prisma");

async function findByUsername(tenantId, username) {
  return prisma.user.findUnique({
    where: { tenantId_username: { tenantId, username } },
  });
}

async function findSafeById(tenantId, id) {
  return prisma.user.findFirst({
    where: { id, tenantId },
    select: {
      id: true,
      tenantId: true,
      username: true,
      name: true,
      role: true,
      mustChangePassword: true,
      isActive: true,
      createdAt: true,
    },
  });
}

async function findByIdWithHash(tenantId, id) {
  return prisma.user.findFirst({ where: { id, tenantId } }); // inclui passwordHash
}

async function listUsers(tenantId) {
  return prisma.user.findMany({
    where: { tenantId },
    orderBy: { id: "desc" },
    select: {
      id: true,
      tenantId: true,
      username: true,
      name: true,
      role: true,
      mustChangePassword: true,
      isActive: true,
      createdAt: true,
    },
  });
}

async function createUser(tenantId, { username, name, passwordHash, role, mustChangePassword = true }) {
  return prisma.user.create({
    data: { tenantId, username, name, passwordHash, role, mustChangePassword },
    select: {
      id: true,
      tenantId: true,
      username: true,
      name: true,
      role: true,
      mustChangePassword: true,
      isActive: true,
      createdAt: true,
    },
  });
}

async function updatePassword(tenantId, id, passwordHash, mustChangePassword) {
  const r = await prisma.user.updateMany({
    where: { id, tenantId },
    data: { passwordHash, mustChangePassword },
  });
  if (r.count === 0) return null;

  return findSafeById(tenantId, id);
}

async function setActive(tenantId, id, isActive) {
  const r = await prisma.user.updateMany({
    where: { id, tenantId },
    data: { isActive },
  });
  if (r.count === 0) return null;

  return findSafeById(tenantId, id);
}

module.exports = {
  findByUsername,
  findSafeById,
  findByIdWithHash,
  listUsers,
  createUser,
  updatePassword,
  setActive,
};
