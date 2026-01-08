import { useCallback, useEffect, useMemo, useState } from "react";
import { api } from "../api/http";

export default function Users() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ username: "", name: "", role: "PORTARIA" });
  const [tempPassword, setTempPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [q, setQ] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get("/users");
      setItems(res.data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let alive = true;
    (async () => {
      setLoading(true);
      try {
        const res = await api.get("/users");
        if (alive) setItems(res.data);
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return items;
    return items.filter((u) => {
      const a = (u.username || "").toLowerCase();
      const b = (u.name || "").toLowerCase();
      const c = (u.role || "").toLowerCase();
      return a.includes(term) || b.includes(term) || c.includes(term);
    });
  }, [items, q]);

  function onChange(e) {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
  }

  async function create(e) {
    e.preventDefault();
    setTempPassword("");
    const res = await api.post("/users", form);
    setTempPassword(res.data.tempPassword);
    setForm({ username: "", name: "", role: "PORTARIA" });
    await load();
  }

  async function resetPassword(id) {
    const res = await api.post(`/users/${id}/reset-password`);
    alert(`Senha temporária: ${res.data.tempPassword}`);
    await load();
  }

  async function toggleActive(id, current) {
    await api.patch(`/users/${id}/active`, { isActive: !current });
    await load();
  }

  return (
    <div className="card contentCard">
      <div className="contentHead">
        <div>
          <h2 className="contentTitle">Usuários</h2>
          <div className="contentSub">Admin cria, reseta senha e ativa/desativa.</div>
        </div>

        <div className="headRight">
          <div className="statusPill">{loading ? "Carregando..." : "OK"}</div>
        </div>
      </div>

      <hr className="sep" />

      <div className="grid2" style={{ alignItems: "start" }}>
        <div className="cardInner">
          <h3 className="sectionTitle">Criar usuário</h3>

          <form onSubmit={create} className="formGrid" style={{ marginTop: 12 }}>
            <input className="input" name="username" placeholder="username (ex: portaria1)" value={form.username} onChange={onChange} />
            <input className="input" name="name" placeholder="nome" value={form.name} onChange={onChange} />

            <select className="select" name="role" value={form.role} onChange={onChange}>
              <option value="PORTARIA">PORTARIA</option>
              <option value="SINDICO">SINDICO</option>
              <option value="FUNCIONARIO">FUNCIONARIO</option>
              <option value="ADMIN">ADMIN</option>
            </select>

            <button className="btn btnPrimary" type="submit">
              Criar usuário
            </button>

            {tempPassword && (
              <div className="alertInfo">
                <b>Senha temporária:</b> <code>{tempPassword}</code>
              </div>
            )}
          </form>
        </div>

        <div className="cardInner">
          <div className="hStack" style={{ justifyContent: "space-between" }}>
            <h3 className="sectionTitle" style={{ margin: 0 }}>
              Lista
            </h3>

            <input
              className="input"
              style={{ maxWidth: 320 }}
              placeholder="Buscar (username/nome/role)…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>

          <div className="listHeaderUsers" style={{ marginTop: 12 }}>
            <div>ID</div>
            <div>Usuário</div>
            <div>Nome</div>
            <div>Role</div>
            <div>Status</div>
            <div className="right">Ações</div>
          </div>

          <div style={{ marginTop: 10 }}>
            {filtered.length === 0 ? (
              <div className="emptyState">
                <div className="emptyTitle">Sem usuários</div>
                <div className="emptyText">Crie o primeiro usuário no painel ao lado.</div>
              </div>
            ) : (
              filtered.map((u) => (
                <div key={u.id} className="listRowUsers">
                  <div className="mono">#{u.id}</div>
                  <div className="nameBig">{u.username}</div>
                  <div>{u.name}</div>
                  <div>
                    <span className="chip chipSoft">{u.role}</span>
                  </div>
                  <div>
                    <span className={`statusDot ${u.isActive ? "ok" : "off"}`} />
                    <span className="smallMuted">{u.isActive ? "Ativo" : "Inativo"}</span>
                  </div>
                  <div className="rightActions">
                    <button className="btn btnGhost" onClick={() => resetPassword(u.id)}>
                      Reset senha
                    </button>
                    <button className="btn btnGhost" onClick={() => toggleActive(u.id, u.isActive)}>
                      {u.isActive ? "Desativar" : "Ativar"}
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
