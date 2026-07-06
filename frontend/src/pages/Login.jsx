import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [need2fa, setNeed2fa] = useState(false);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setErr("");
    setBusy(true);
    try {
      await login(email, password, otp);
      navigate(location.state?.from || "/", { replace: true });
    } catch (ex) {
      if (String(ex.detail).includes("2FA")) {
        setNeed2fa(true);
        setErr("Informe o código de verificação (2FA).");
      } else {
        setErr(typeof ex.detail === "string" ? ex.detail : "Falha ao entrar.");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth">
      <div className="logo">€</div>
      <h2 className="center" style={{ fontFamily: "var(--disp)", margin: "0 0 4px" }}>
        Bem-vindo de volta
      </h2>
      <p className="center muted" style={{ marginTop: 0 }}>Entre para continuar economizando</p>

      {err && <div className="alert err">{err}</div>}

      <form onSubmit={submit}>
        <label className="field">
          <span className="lab">E-mail</span>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label className="field">
          <span className="lab">Senha</span>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </label>
        {need2fa && (
          <label className="field">
            <span className="lab">Código 2FA</span>
            <input value={otp} onChange={(e) => setOtp(e.target.value)} inputMode="numeric" maxLength={6} />
          </label>
        )}
        <div style={{ textAlign: "right", marginBottom: 12 }}>
          <Link to="/recuperar-senha" className="link">Esqueci minha senha</Link>
        </div>
        <button className="btn" disabled={busy}>{busy ? "Entrando…" : "Entrar"}</button>
      </form>

      <p className="center" style={{ marginTop: 18 }}>
        Não tem conta? <Link to="/cadastro" className="link">Criar conta</Link>
      </p>
    </div>
  );
}
