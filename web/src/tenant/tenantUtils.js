export function parseSlugFromHost(hostname = window.location.hostname) {
  const host = (hostname || "").toLowerCase();

  // acessos locais
  if (host === "localhost" || host === "127.0.0.1") return "local";

  // condoa.localhost
  if (host.endsWith(".localhost")) return host.replace(".localhost", "");

  // condoa.127.0.0.1.nip.io  ->  condoa
  if (host.endsWith(".nip.io")) return host.split(".")[0];

  // subdomínio normal: condoa.seudominio.com
  const parts = host.split(".");
  if (parts.length >= 3) return parts[0];

  return "local";
}
