import { useAuth } from "../auth/AuthContext";
import { useTenant } from "../tenant/TenantContext";

export default function Dashboard() {
  const { user } = useAuth();
  const { tenant } = useTenant();

  return (
    <div>
      <h2>Dashboard</h2>
      <p><b>Tenant:</b> {tenant?.name} ({tenant?.slug})</p>
      <p><b>Usuário:</b> {user?.username} — {user?.role}</p>
      <p>Agora você pode ir para “Moradores” e testar o CRUD isolado por condomínio.</p>
    </div>
  );
}
