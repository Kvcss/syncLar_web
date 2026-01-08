const { z } = require("zod");
const residentsService = require("../services/residents.service");

const createSchema = z.object({
  name: z.string().min(1),
  apartment: z.string().min(1),
  role: z.string().min(1),
  photoUrl: z.string().optional(),
  carPhotoUrl: z.string().optional(),
});

const updateSchema = createSchema.partial().refine((v) => Object.keys(v).length > 0, "Envie pelo menos 1 campo");

const idSchema = z.coerce.number().int().positive();

async function list(req, res) {
  const tenantId = req.tenant.id;
  const items = await residentsService.list(tenantId);
  res.json(items);
}

async function create(req, res) {
  const tenantId = req.tenant.id;
  const data = createSchema.parse(req.body);

  const created = await residentsService.create(tenantId, {
    name: data.name,
    apartment: data.apartment,
    role: data.role,
    photoUrl: data.photoUrl || null,
    carPhotoUrl: data.carPhotoUrl || null,
  });

  res.status(201).json(created);
}

async function update(req, res) {
  const tenantId = req.tenant.id;
  const id = idSchema.parse(req.params.id);
  const data = updateSchema.parse(req.body);

  const updated = await residentsService.update(tenantId, id, {
    ...(data.name !== undefined ? { name: data.name } : {}),
    ...(data.apartment !== undefined ? { apartment: data.apartment } : {}),
    ...(data.role !== undefined ? { role: data.role } : {}),
    ...(data.photoUrl !== undefined ? { photoUrl: data.photoUrl || null } : {}),
    ...(data.carPhotoUrl !== undefined ? { carPhotoUrl: data.carPhotoUrl || null } : {}),
  });

  res.json(updated);
}

async function remove(req, res) {
  const tenantId = req.tenant.id;
  const id = idSchema.parse(req.params.id);

  await residentsService.remove(tenantId, id);
  res.status(204).send();
}

module.exports = { list, create, update, remove };
