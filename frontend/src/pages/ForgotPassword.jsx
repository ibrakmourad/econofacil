import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client.js";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await api.forgotPassword(email);
    } catch {
      /* resposta é neutra de propósito */
    } finally {
      setSent(true);
      setBusy(false);
    }
  }

  return (
    <div className="auth">
      <div className="center" style={{ fontSize: 44 }}>🔐</div>
      <h2 className="center" style={{ fontFamily: "var(--disp)", margin: "6px 0 2px" }}>
        Recuperar senha
      </h2>

      {sent ? (
        <div className="alert ok" style={{ marginTop: 14 }}>
          Se o e-mail existir, enviaremos instruções para redefinir sua senha.
        </div>
      ) : (
        <form onSubmit={submit} style={{ marginTop: 12 }}>
          <p className="center muted" style={{ marginTop: 0 }}>
            Informe seu e-mail e enviaremos instruções.
          </p>
          <label className="field">
            <span className="lab">E-mail</span>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>
          <button className="btn" disabled={busy}>{busy ? "Enviando…" : "Enviar instruções"}</button>
        </form>
      )}

      <p className="center" style={{ marginTop: 18 }}>
        <Link to="/login" className="link">Voltar para o login</Link>
      </p>
    </div>
  );
}
