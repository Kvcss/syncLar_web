const prisma = require("../lib/prisma");
const { httpError } = require("../lib/httpError");

async function list(tenantId) {
  return prisma.resident.findMany({
    where: { tenantId },
    orderBy: { id: "desc" },
  });
}

async function create(tenantId, data) {
  return prisma.resident.create({
    data: { tenantId, ...data },
  });
}

async function update(tenantId, id, data) {
  const r = await prisma.resident.updateMany({
    where: { id, tenantId },
    data,
  });
  if (r.count === 0) throw httpError(404, "Não encontrado");

  return prisma.resident.findFirst({ where: { id, tenantId } });
}

async function remove(tenantId, id) {
  const r = await prisma.resident.deleteMany({ where: { id, tenantId } });
  if (r.count === 0) throw httpError(404, "Não encontrado");
}

module.exports = { list, create, update, remove };
