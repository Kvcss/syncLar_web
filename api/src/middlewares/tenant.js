const prisma = require("../lib/prisma");
const { httpError } = require("../lib/httpError");

function normalizeHost(hostHeader) {
  const host = (hostHeader || "").toLowerCase();
  return host.split(":")[0]; // remove :3001
}

function extractSlugFromHost(host) {
  // exemplos:
  // condoa.localhost
  // condoa.seusistema.com
  // condoa.127.0.0.1.nip.io (pra testar sem /etc/hosts)
  if (!host || host === "localhost") return null;

  if (host.endsWith(".localhost")) {
    return host.slice(0, -".localhost".length);
  }

  if (host.endsWith(".nip.io")) {
    return host.split(".")[0];
  }

  const base = (process.env.APP_BASE_DOMAIN || "").toLowerCase().trim();
  if (base && host.endsWith("." + base)) {
    return host.slice(0, -(base.length + 1)).split(".")[0];
  }

  return null;
}

async function resolveTenant(req, res, next) {
  const host = normalizeHost(req.headers.host);
  const slug = extractSlugFromHost(host);

  let tenant = null;

  if (slug) {
    tenant = await prisma.tenant.findUnique({ where: { slug } });
  }

  if (!tenant) {
    // fallback: domínio próprio (primaryDomain = host)
    tenant = await prisma.tenant.findFirst({
      where: { primaryDomain: host },
    });
  }

  if (!tenant) {
    return next(httpError(404, `Tenant não encontrado para host: ${host}`));
  }

  req.tenant = tenant;
  return next();
}

module.exports = { resolveTenant };
