import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/useAuth";

export default function ChangePassword() {
  const { changePassword } = useAuth();
  const nav = useNavigate();

  const [currentPassword, setCurrent] = useState("");
  const [newPassword, setNew] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  async function onSubmit(e) {
    e.preventDefault();
    setMsg("");
    setLoading(true);
    try {
      await changePassword(currentPassword, newPassword);
      setMsg("Senha alterada com sucesso ✅");
      nav("/", { replace: true });
    } catch (e) {
      setMsg(e?.response?.data?.message || "Falha ao trocar senha");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card contentCard">
      <div className="contentHead">
        <div>
          <h2 className="contentTitle">Trocar senha</h2>
          <div className="contentSub">Atualize sua senha para continuar.</div>
        </div>
      </div>

      <hr className="sep" />

      <form onSubmit={onSubmit} className="formGrid" style={{ maxWidth: 520 }}>
        <input
          className="input"
          type="password"
          placeholder="Senha atual"
          value={currentPassword}
          onChange={(e) => setCurrent(e.target.value)}
        />
        <input
          className="input"
          type="password"
          placeholder="Nova senha"
          value={newPassword}
          onChange={(e) => setNew(e.target.value)}
        />

        {msg && <div className={msg.includes("✅") ? "alertInfo" : "alertError"}>{msg}</div>}

        <button className="btn btnPrimary" disabled={loading} type="submit">
          {loading ? "Salvando..." : "Salvar"}
        </button>
      </form>
    </div>
  );
}
