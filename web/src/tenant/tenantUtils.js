export function parseSlugFromHost() {
  const host = window.location.hostname.toLowerCase();

  // conoda.localhost
  if (host.endsWith(".localhost")) return host.replace(".localhost", "");

  // conoda.127.0.0.1.nip.io
  if (host.endsWith(".nip.io")) return host.split(".")[0];

  const parts = host.split(".");
  if (parts.length >= 3) return parts[0];

  return "local";
}
