import { useCallback, useEffect, useMemo, useState } from "react";
import { api } from "../api/http";

const empty = { name: "", apartment: "", role: "morador", photoUrl: "", carPhotoUrl: "" };

function getInitials(name) {
  const s = (name || "").trim();
  if (!s) return "—";
  const parts = s.split(/\s+/).slice(0, 2);
  return parts.map((p) => p[0]?.toUpperCase()).join("");
}

function Modal({ title, open, onClose, children }) {
  if (!open) return null;

  return (
    <div className="modalOverlay" role="dialog" aria-modal="true">
      <div className="modal">
        <div className="modalHead">
          <div>
            <div className="modalTitle">{title}</div>
            <div className="smallMuted">Cadastro de moradores (CRUD inicial).</div>
          </div>
          <button className="btn btnGhost" onClick={onClose}>
            Fechar
          </button>
        </div>
        <div className="modalBody">{children}</div>
      </div>
    </div>
  );
}

export default function Residents() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  const [tab, setTab] = useState("ativos"); // só visual por enquanto
  const [q, setQ] = useState("");

  const [openModal, setOpenModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(empty);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get("/residents");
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
        const res = await api.get("/residents");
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
    const base = items;

    const bySearch = !term
      ? base
      : base.filter((it) => {
          const name = (it.name || "").toLowerCase();
          const apt = (it.apartment || "").toLowerCase();
          return name.includes(term) || apt.includes(term);
        });

    // tab “histórico” ainda é placeholder
    if (tab === "historico") return [];
    return bySearch;
  }, [items, q, tab]);

  function onChange(e) {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
  }

  function startCreate() {
    setEditingId(null);
    setForm(empty);
    setOpenModal(true);
  }

  function startEdit(it) {
    setEditingId(it.id);
    setForm({
      name: it.name ?? "",
      apartment: it.apartment ?? "",
      role: it.role ?? "morador",
      photoUrl: it.photoUrl ?? "",
      carPhotoUrl: it.carPhotoUrl ?? "",
    });
    setOpenModal(true);
  }

  async function onSubmit(e) {
    e.preventDefault();

    if (!form.name || !form.apartment || !form.role) {
      alert("Preencha nome, apartamento e tipo.");
      return;
    }

    if (editingId) await api.put(`/residents/${editingId}`, form);
    else await api.post("/residents", form);

    setOpenModal(false);
    setEditingId(null);
    setForm(empty);
    await load();
  }

  async function del(id) {
    if (!confirm("Excluir esse cadastro?")) return;
    await api.delete(`/residents/${id}`);
    await load();
  }

  return (
    <div className="card contentCard">
      <div className="contentHead">
        <div>
          <h2 className="contentTitle">Moradores</h2>
          <div className="contentSub">Listagem no estilo “sistema de portaria”.</div>
        </div>

        <div className="headRight">
          <div className="tabs">
            <button className={`tab ${tab === "ativos" ? "tabActive" : ""}`} onClick={() => setTab("ativos")}>
              Ativos
            </button>
            <button className={`tab ${tab === "historico" ? "tabActive" : ""}`} onClick={() => setTab("historico")}>
              Histórico
            </button>
          </div>

          <button className="btn btnPrimary" onClick={startCreate}>
            Novo morador
          </button>
        </div>
      </div>

      <hr className="sep" />

      <div className="contentTools">
        <div className="searchRow">
          <input
            className="input"
            placeholder="Buscar por nome ou apartamento..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <div className="statusPill">{loading ? "Carregando..." : "OK"}</div>
        </div>

        <div className="listHeader2" style={{ marginTop: 12 }}>
          <div>Foto</div>
          <div>Morador</div>
          <div>Contato</div>
          <div>Veículo</div>
          <div className="right">Ações</div>
        </div>

        <div style={{ marginTop: 10 }}>
          {tab === "historico" ? (
            <div className="emptyState">
              <div className="emptyTitle">Histórico</div>
              <div className="emptyText">Ainda vamos implementar (ex: desativados/excluídos).</div>
            </div>
          ) : filtered.length === 0 ? (
            <div className="emptyState">
              <div className="emptyTitle">Nenhum morador</div>
              <div className="emptyText">Clique em “Novo morador” para cadastrar o primeiro.</div>
            </div>
          ) : (
            filtered.map((it) => {
              const initials = getInitials(it.name);
              return (
                <div key={it.id} className="listRow2">
                  <div className="avatar2" title={it.name || ""}>
                    {it.photoUrl ? (
                      <img src={it.photoUrl} alt={it.name || "foto"} onError={(e) => (e.currentTarget.style.display = "none")} />
                    ) : (
                      <span>{initials}</span>
                    )}
                  </div>

                  <div>
                    <div className="nameBig">{(it.name || "").toUpperCase()}</div>
                    <div className="hStack" style={{ marginTop: 6 }}>
                      <span className="chip">Apto {it.apartment || "—"}</span>
                      <span className="chip chipSoft">{(it.role || "morador").toUpperCase()}</span>
                    </div>
                    <div className="smallMuted" style={{ marginTop: 6 }}>
                      ID #{it.id}
                    </div>
                  </div>

                  <div>
                    <div className="nameBig">—</div>
                    <div className="smallMuted" style={{ marginTop: 6 }}>
                      (vamos adicionar telefone/email depois)
                    </div>
                  </div>

                  <div>
                    <div className="nameBig">—</div>
                    <div className="smallMuted" style={{ marginTop: 6 }}>
                      {it.carPhotoUrl ? "com foto (URL)" : "sem foto"}
                    </div>
                  </div>

                  <div className="rightActions">
                    <button className="btn btnGhost" onClick={() => startEdit(it)}>
                      Editar
                    </button>
                    <button className="btn btnDanger" onClick={() => del(it.id)}>
                      Excluir
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      <Modal
        title={editingId ? "Editar morador" : "Novo morador"}
        open={openModal}
        onClose={() => {
          setOpenModal(false);
          setEditingId(null);
          setForm(empty);
        }}
      >
        <form onSubmit={onSubmit} className="formGrid">
          <div className="grid2">
            <input className="input" name="name" placeholder="Nome" value={form.name} onChange={onChange} />
            <input
              className="input"
              name="apartment"
              placeholder="Apartamento (ex: 12B)"
              value={form.apartment}
              onChange={onChange}
            />
          </div>

          <div className="grid2">
            <select className="select" name="role" value={form.role} onChange={onChange}>
              <option value="morador">Morador</option>
              <option value="funcionario">Funcionário</option>
            </select>

            <input className="input" name="photoUrl" placeholder="photoUrl (por enquanto texto)" value={form.photoUrl} onChange={onChange} />
          </div>

          <input className="input" name="carPhotoUrl" placeholder="carPhotoUrl (por enquanto texto)" value={form.carPhotoUrl} onChange={onChange} />

          <div className="actionsRow" style={{ justifyContent: "flex-end" }}>
            <button className="btn btnGhost" type="button" onClick={() => setOpenModal(false)}>
              Cancelar
            </button>
            <button className="btn btnPrimary" type="submit">
              {editingId ? "Salvar" : "Cadastrar"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
