const prisma = require("../lib/prisma");

async function createTenant({ name, slug, primaryDomain = null }) {
  return prisma.tenant.create({
    data: { name, slug, primaryDomain: primaryDomain || null },
  });
}

async function findBySlug(slug) {
  return prisma.tenant.findUnique({ where: { slug } });
}

module.exports = { createTenant, findBySlug };
