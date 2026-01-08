import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/useAuth";
import { useTenant } from "../tenant/useTenant";

export default function Login() {
  const { login } = useAuth();
  const { tenant } = useTenant();
  const nav = useNavigate();

  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("123456");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  async function onSubmit(e) {
    e.preventDefault();
    setErr("");
    setLoading(true);

    try {
      const res = await login(username, password);
      if (res.user.mustChangePassword) nav("/trocar-senha", { replace: true });
      else nav("/", { replace: true });
    } catch (e) {
      setErr(e?.response?.data?.message || "Falha no login");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="pageWrap">
      <div className="container" style={{ paddingTop: 46 }}>
        <div className="card loginCard">
          {/* LADO ESQUERDO */}
          <div className="loginHero">
            <div className="kicker">
              <span className="kickerDot" />
              Acesso ao condomínio
            </div>

            <h1 className="heroTitle" style={{ marginTop: 10 }}>
              Sync<span>Lar</span>
            </h1>

            <p className="heroText">
              Entre com seu usuário para acessar os módulos do condomínio{" "}
              <b>{tenant?.name || tenant?.slug}</b>.
            </p>

            <div className="heroMeta">
              <div className="heroLogoBox">
                <img
                  src="/synclar-logo.png"
                  alt="SyncLar"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                    e.currentTarget.parentElement.dataset.fallback = "SL";
                  }}
                />
              </div>

              <div className="smallMuted">
                Tenant detectado via domínio/subdomínio.
                <div style={{ marginTop: 6 }}>
                  <span className="chip">slug: {tenant?.slug || "local"}</span>
                </div>
              </div>
            </div>

            <div className="illustrationBox" />
            <div className="watermark">02</div>
          </div>

          {/* LADO DIREITO */}
          <div className="loginForm">
            <h2 className="pageTitle" style={{ marginTop: 0 }}>
              Entrar
            </h2>
            <p className="pageSubtitle" style={{ marginTop: 6 }}>
              Informe seu <b>username</b> e senha.
            </p>

            <form onSubmit={onSubmit} className="formGrid" style={{ marginTop: 14 }}>
              <input
                className="input"
                placeholder="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
              />
              <input
                className="input"
                type="password"
                placeholder="senha"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
              />

              {err && <div className="alertError">{err}</div>}

              <button className="btn btnPrimary" disabled={loading} type="submit">
                {loading ? "Entrando..." : "Entrar"}
              </button>

              <div className="smallMuted" style={{ marginTop: 6 }}>
                Dica: depois a gente coloca “Esqueci minha senha” (admin reseta).
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
