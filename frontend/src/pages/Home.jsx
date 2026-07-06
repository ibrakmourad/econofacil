import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import { ProductCard, Loading, Empty } from "../components/ui.jsx";

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState(null);
  const [q, setQ] = useState("");
  const [active, setActive] = useState(null);

  async function load(params) {
    setProducts(null);
    try {
      const data = await api.products({ sort: "price", page_size: 20, ...params });
      setProducts(data.items);
    } catch {
      setProducts([]);
    }
  }

  useEffect(() => {
    api.categories().then(setCategories).catch(() => {});
    load();
  }, []);

  function onSearch(e) {
    e.preventDefault();
    load({ q: q || undefined, category_id: active || undefined });
  }

  function pickCategory(id) {
    const next = active === id ? null : id;
    setActive(next);
    load({ q: q || undefined, category_id: next || undefined });
  }

  return (
    <>
      <header className="appbar">
        <div className="loc">📍 {user ? `Olá, ${user.full_name.split(" ")[0]}` : "Entrega · São Paulo, SP"}</div>
        <h1>EconoFácil</h1>
        <div className="sub">Ecossistema de compras inteligentes</div>
        <form className="search" onSubmit={onSearch}>
          🔍
          <input
            placeholder="Buscar produtos…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </form>
      </header>

      <main className="content">
        <div className="hero">
          <div className="big">Economize até 22%</div>
          <div className="cap">Comparando preços perto de você</div>
          <span className="spark">🛒</span>
        </div>

        {categories.length > 0 && (
          <div className="chips" style={{ marginTop: 14 }}>
            <span className={`chip ${!active ? "on" : ""}`} onClick={() => pickCategory(null)}>
              Tudo
            </span>
            {categories.map((c) => (
              <span
                key={c.id}
                className={`chip ${active === c.id ? "on" : ""}`}
                onClick={() => pickCategory(c.id)}
              >
                {c.name}
              </span>
            ))}
          </div>
        )}

        <div className="sectitle">
          Ofertas perto de você
          <Link to="/listas">minhas listas</Link>
        </div>

        {products === null ? (
          <Loading />
        ) : products.length === 0 ? (
          <Empty emoji="🛒">
            Nenhum produto encontrado. Verifique se o backend está rodando e populado
            (veja o <code>seed.py</code> do backend).
          </Empty>
        ) : (
          <div className="grid">
            {products.map((p) => (
              <ProductCard key={p.id} p={p} />
            ))}
          </div>
        )}
      </main>
    </>
  );
}
