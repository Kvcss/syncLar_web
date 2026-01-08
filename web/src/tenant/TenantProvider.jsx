import { useEffect, useMemo, useState } from "react";
import { api } from "../api/http";
import { TenantContext } from "./TenantContext";
import { parseSlugFromHost } from "./tenantUtils";

export default function TenantProvider({ children }) {
  const slug = parseSlugFromHost();
  const [tenant, setTenant] = useState({ slug, name: slug });

  useEffect(() => {
    let alive = true;

    (async () => {
      try {
        const res = await api.get("/public/tenant");
        if (alive) setTenant(res.data);
      } catch {
        // fallback
      }
    })();

    return () => {
      alive = false;
    };
  }, []);

  const value = useMemo(() => ({ tenant }), [tenant]);

  return <TenantContext.Provider value={value}>{children}</TenantContext.Provider>;
}
