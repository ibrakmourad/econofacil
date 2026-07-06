import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";

// Receitas curadas no app (o backend ainda não tem módulo de Receitas).
// Cada ingrediente é um termo de busca no catálogo universal.
const RECIPES = [
  { id: "r1", emoji: "🍝", title: "Macarrão ao sugo", ingredients: ["macarrão", "molho de tomate", "queijo"] },
  { id: "r2", emoji: "🥗", title: "Salada de grãos", ingredients: ["grão de bico", "arroz", "azeite"] },
  { id: "r3", emoji: "🍚", title: "Arroz com feijão", ingredients: ["arroz", "feijão", "óleo"] },
];

export default function Recipes() {
  const { user } = useAuth();
  const { add, refresh } = useCart();
  const navigate = useNavigate();
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(null);

  async function addIngredients(recipe) {
    if (!user) return navigate("/login", { state: { from: "/receitas" } });
    setBusy(recipe.id);
    setMsg("");
    let added = 0;
    for (const term of recipe.ingredients) {
      try {
        const res = await api.products({ q: term, sort: "price", page_size: 1 });
        if (res.items.length > 0) {
          await add(res.items[0].id, 1);
          added++;
        }
      } catch {
        /* ignore */
      }
    }
    await refresh();
    setBusy(null);
    setMsg(
      added > 0
        ? `${added} ingrediente(s) adicionado(s) ao carrinho.`
        : "Nenhum ingrediente encontrado no catálogo ainda."
    );
  }

  return (
    <>
      <header className="appbar"><h1>Receitas</h1><div className="sub">Cozinhe gastando menos</div></header>
      <main className="content">
        {msg && <div className="alert ok">{msg}</div>}
        <div className="stack">
          {RECIPES.map((r) => (
            <div key={r.id} className="card recipe">
              <div className="img">{r.emoji}</div>
              <div style={{ padding: 14 }}>
                <div style={{ fontFamily: "var(--disp)", fontWeight: 700 }}>{r.title}</div>
                <div className="unit" style={{ marginBottom: 10 }}>
                  {r.ingredients.length} ingredientes · {r.ingredients.join(", ")}
                </div>
                <button className="btn alt sm" onClick={() => addIngredients(r)} disabled={busy === r.id}>
                  {busy === r.id ? "Adicionando…" : "Adicionar ingredientes à lista"}
                </button>
              </div>
            </div>
          ))}
        </div>
        <p className="muted" style={{ fontSize: 12, marginTop: 16 }}>
          As receitas são curadas no app por enquanto — o módulo de Receitas no backend entra numa próxima fase.
        </p>
      </main>
    </>
  );
}
