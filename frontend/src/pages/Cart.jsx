import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, brl } from "../api/client.js";
import { useCart } from "../context/CartContext.jsx";
import { Loading, Empty, emojiFor } from "../components/ui.jsx";

export default function Cart() {
  const navigate = useNavigate();
  const { cart, refresh, setQty, remove } = useCart();
  const [plan, setPlan] = useState(null);
  const [loadingPlan, setLoadingPlan] = useState(false);

  useEffect(() => {
    refresh();
  }, [refresh]);

  async function optimize() {
    setLoadingPlan(true);
    try {
      setPlan(await api.optimize());
    } finally {
      setLoadingPlan(false);
    }
  }

  useEffect(() => {
    if (cart && cart.items.length > 0) optimize();
    else setPlan(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cart?.item_count]);

  if (!cart) return <Loading />;

  const expira = cart.expires_at
    ? new Date(cart.expires_at).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })
    : null;

  return (
    <>
      <header className="appbar plain">
        <h1>Carrinho</h1>
        {expira && <div className="sub muted">Reservado até {expira}</div>}
      </header>
      <main className="content">
        {cart.items.length === 0 ? (
          <Empty emoji="🛒">
            Seu carrinho está vazio.
            <br />
            <Link to="/" className="link">Ver ofertas</Link>
          </Empty>
        ) : (
          <>
            <div className="stack">
              {cart.items.map((it) => (
                <div key={it.product_id} className="card line">
                  <div className="thumb" style={{ width: 46, height: 46, margin: 0, fontSize: 22 }}>
                    {emojiFor(it.name)}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div className="pname" style={{ minHeight: 0 }}>{it.name}</div>
                    <div className="price" style={{ fontSize: 14 }}>
                      {it.available ? brl(it.best_price * it.quantity) : <span style={{ color: "var(--danger)" }}>indisponível</span>}
                    </div>
                  </div>
                  <div className="qty">
                    <button onClick={() => setQty(it.product_id, it.quantity - 1)}>−</button>
                    <b>{it.quantity}</b>
                    <button onClick={() => setQty(it.product_id, it.quantity + 1)}>+</button>
                  </div>
                </div>
              ))}
            </div>

            {loadingPlan && <div className="spinner">Calculando a melhor compra…</div>}

            {plan && plan.unavailable_items?.length > 0 && (
              <div className="alert info" style={{ marginTop: 12 }}>
                <b>Itens sem estoque.</b>
                {plan.unavailable_items.map((u) => (
                  <div key={u.product_id} style={{ marginTop: 6 }}>
                    {u.product_name}
                    {u.suggestions.length > 0 && (
                      <span className="muted"> · substituto: {u.suggestions[0].name} ({brl(u.suggestions[0].price)})</span>
                    )}
                  </div>
                ))}
              </div>
            )}

            {plan?.split && plan.recommended === "split" && (
              <div className="split">
                <div className="h">
                  <span>💡 Split sugerido · {plan.split.store_count} lojas</span>
                  <span>−{brl(plan.savings)}</span>
                </div>
                <p className="muted" style={{ margin: "6px 0 0", fontSize: 12 }}>
                  Dividindo a compra você economiza {(plan.savings_pct * 100).toFixed(1)}% (Noor · RN-018).
                </p>
              </div>
            )}

            {plan?.fulfillable && (
              <div className="card summary" style={{ padding: 14, marginTop: 12 }}>
                {plan.single_store && (
                  <div className="row">
                    <span>Em uma loja</span>
                    <span>{brl(plan.single_store.total)}</span>
                  </div>
                )}
                {plan.split && (
                  <div className="row" style={{ color: "var(--verde)" }}>
                    <span>Com split ({plan.split.store_count} lojas)</span>
                    <span>{brl(plan.split.total)}</span>
                  </div>
                )}
                <div className="row tot">
                  <span>A pagar</span>
                  <span>{brl((plan.recommended === "split" ? plan.split : plan.single_store)?.total)}</span>
                </div>
              </div>
            )}

            <div style={{ height: 14 }} />
            <button className="btn" onClick={() => navigate("/checkout")} disabled={!plan?.fulfillable}>
              Ir para o checkout
            </button>
          </>
        )}
      </main>
    </>
  );
}
