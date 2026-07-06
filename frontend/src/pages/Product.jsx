import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { api, brl } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";
import { Loading, ErrorMsg, emojiFor } from "../components/ui.jsx";

const PINS = ["🟢", "🔵", "🟣", "🟠"];

export default function Product() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { add } = useCart();
  const [p, setP] = useState(null);
  const [err, setErr] = useState("");
  const [added, setAdded] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.product(id).then(setP).catch((e) => setErr(e.detail || "Erro"));
  }, [id]);

  async function addToCart() {
    if (!user) return navigate("/login", { state: { from: `/produto/${id}` } });
    setBusy(true);
    try {
      await add(id, 1);
      setAdded(true);
      setTimeout(() => setAdded(false), 2000);
    } catch (e) {
      setErr(e.detail || "Erro ao adicionar");
    } finally {
      setBusy(false);
    }
  }

  if (err) return <main className="content"><ErrorMsg>{err}</ErrorMsg></main>;
  if (!p) return <Loading />;

  return (
    <>
      <header className="appbar plain">
        <button className="back" onClick={() => navigate(-1)}>← Voltar</button>
      </header>
      <main className="content">
        <div className="thumb" style={{ height: 130, fontSize: 56 }}>{emojiFor(p.name)}</div>
        <h2 style={{ fontFamily: "var(--disp)", margin: "12px 0 2px" }}>{p.name}</h2>
        <div className="unit">{p.brand ? `${p.brand} · ` : ""}{p.package_size} {p.package_unit}</div>
        <div className="price" style={{ fontSize: 24, marginTop: 8 }}>
          {brl(p.best_unit_price)}<span className="unit"> {p.unit_label}</span>
        </div>

        <div className="sectitle">Comparação entre lojas</div>
        <div className="card" style={{ padding: "2px 14px" }}>
          {p.offers.length === 0 && <p className="muted" style={{ padding: "14px 0" }}>Sem ofertas disponíveis.</p>}
          {p.offers.map((o, i) => (
            <div key={o.store_id} className={`store ${o.is_best ? "best" : ""}`}>
              <span className="nm">
                <span className="pin">{PINS[i % PINS.length]}</span>
                {o.store_name}
                {o.is_best && <span className="tag">melhor preço</span>}
                {!o.in_stock && <span className="tag" style={{ background: "#fdecea", color: "var(--danger)" }}>sem estoque</span>}
              </span>
              <span className="p">
                {brl(o.price)}
                {o.original_price && <span className="old">{brl(o.original_price)}</span>}
              </span>
            </div>
          ))}
        </div>

        {added && <div className="alert ok" style={{ marginTop: 14 }}>Adicionado ao carrinho ✓</div>}

        <div style={{ height: 16 }} />
        <button className="btn" onClick={addToCart} disabled={busy || p.offers.length === 0}>
          {busy ? "Adicionando…" : "Adicionar ao carrinho"}
        </button>
      </main>
    </>
  );
}
