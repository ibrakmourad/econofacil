import { useEffect, useState } from "react";
import { Empty } from "../components/ui.jsx";

const KEY = "ef_lista_compras";
const load = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || [];
  } catch {
    return [];
  }
};

export default function Lists() {
  const [items, setItems] = useState(load);
  const [text, setText] = useState("");

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(items));
  }, [items]);

  function addItem(e) {
    e.preventDefault();
    const v = text.trim();
    if (!v) return;
    setItems([...items, { id: Date.now(), text: v, done: false }]);
    setText("");
  }
  const toggle = (id) => setItems(items.map((i) => (i.id === id ? { ...i, done: !i.done } : i)));
  const remove = (id) => setItems(items.filter((i) => i.id !== id));

  return (
    <>
      <header className="appbar plain">
        <h1>Minha lista</h1>
        <div className="sub muted">{items.length} itens · {items.filter((i) => i.done).length} marcados</div>
      </header>
      <main className="content">
        <form className="search" onSubmit={addItem} style={{ border: "1px solid var(--line)" }}>
          ➕
          <input placeholder="Adicionar item à lista…" value={text} onChange={(e) => setText(e.target.value)} />
        </form>

        <div style={{ height: 12 }} />
        {items.length === 0 ? (
          <Empty emoji="📝">Sua lista está vazia. Adicione itens acima.</Empty>
        ) : (
          <div className="card" style={{ padding: "4px 14px" }}>
            {items.map((i) => (
              <div key={i.id} className="menu-row">
                <button
                  className={`toggle ${i.done ? "on" : ""}`}
                  onClick={() => toggle(i.id)}
                  aria-label="marcar"
                  style={{ width: 24, height: 24, borderRadius: 7 }}
                />
                <span style={{ flex: 1, textDecoration: i.done ? "line-through" : "none", color: i.done ? "var(--muted)" : "inherit" }}>
                  {i.text}
                </span>
                <button className="back" onClick={() => remove(i.id)} aria-label="remover">✕</button>
              </div>
            ))}
          </div>
        )}

        <p className="muted" style={{ fontSize: 12, marginTop: 16 }}>
          As listas ficam salvas neste dispositivo por enquanto — o módulo de Listas no backend
          (com comparação de preços da lista inteira) entra numa próxima fase.
        </p>
      </main>
    </>
  );
}
