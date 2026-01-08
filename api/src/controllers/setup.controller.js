const { z } = require("zod");
const tenantsService = require("../services/tenants.service");
const authService = require("../services/auth.service");
const { httpError } = require("../lib/httpError");

const setupTenantSchema = z.object({
  name: z.string().min(1),
  slug: z.string().min(2).regex(/^[a-z0-9-]+$/i, "slug deve ser tipo condo-a, bosque-dos-pires"),
  primaryDomain: z.string().min(3).optional(), // opcional (domínio próprio)
  adminUsername: z.string().min(3),
  adminName: z.string().min(1),
  adminPassword: z.string().min(6),
  setupToken: z.string().min(1),
});

async function setupTenant(req, res) {
  const data = setupTenantSchema.parse(req.body);

  const required = process.env.ADMIN_SETUP_TOKEN;
  if (!required) throw httpError(500, "ADMIN_SETUP_TOKEN não configurado");
  if (data.setupToken !== required) throw httpError(403, "Token de setup inválido");

  const existing = await tenantsService.findBySlug(data.slug);
  if (existing) throw httpError(409, "Tenant/slug já existe");

  const tenant = await tenantsService.createTenant({
    name: data.name,
    slug: data.slug.toLowerCase(),
    primaryDomain: data.primaryDomain || null,
  });

  // cria admin dentro do tenant recém-criado
  const { user, token } = await authService.registerAdmin(tenant.id, {
    username: data.adminUsername,
    name: data.adminName,
    password: data.adminPassword,
    setupToken: data.setupToken,
  });

  res.status(201).json({ tenant, user, token });
}

module.exports = { setupTenant };
