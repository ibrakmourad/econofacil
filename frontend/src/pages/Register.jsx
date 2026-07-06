import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ full_name: "", email: "", password: "" });
  const [accept, setAccept] = useState(false);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setErr("");
    if (!accept) return setErr("É preciso aceitar os Termos e a Política de Privacidade.");
    setBusy(true);
    try {
      await register(form.full_name, form.email, form.password);
      navigate("/", { replace: true });
    } catch (ex) {
      setErr(typeof ex.detail === "string" ? ex.detail : "Não foi possível criar a conta.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth">
      <h2 style={{ fontFamily: "var(--disp)", margin: "0 0 2px" }}>Criar conta</h2>
      <p className="muted" style={{ marginTop: 0 }}>Leva menos de 1 minuto</p>

      {err && <div className="alert err">{err}</div>}

      <form onSubmit={submit}>
        <label className="field">
          <span className="lab">Nome completo</span>
          <input value={form.full_name} onChange={set("full_name")} minLength={2} required />
        </label>
        <label className="field">
          <span className="lab">E-mail</span>
          <input type="email" value={form.email} onChange={set("email")} required />
        </label>
        <label className="field">
          <span className="lab">Senha</span>
          <input type="password" value={form.password} onChange={set("password")} minLength={8} required />
          <span className="unit">Mínimo de 8 caracteres</span>
        </label>

        <label className="spread" style={{ alignItems: "flex-start", margin: "4px 0 16px", fontSize: 13 }}>
          <input
            type="checkbox"
            checked={accept}
            onChange={(e) => setAccept(e.target.checked)}
            style={{ marginTop: 3 }}
          />
          <span className="muted">
            Li e aceito os <span className="link">Termos</span> e a{" "}
            <span className="link">Política de Privacidade</span> (uso essencial dos dados — LGPD).
          </span>
        </label>

        <button className="btn" disabled={busy}>{busy ? "Criando…" : "Criar conta"}</button>
      </form>

      <p className="center" style={{ marginTop: 18 }}>
        Já tem conta? <Link to="/login" className="link">Entrar</Link>
      </p>
    </div>
  );
}
