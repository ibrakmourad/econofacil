import { Link } from "react-router-dom";
import { brl } from "../api/client.js";

const EMOJIS = ["🛒", "🥫", "🥛", "🍞", "🧃", "🍎", "🧴", "🍝"];
export const emojiFor = (s = "") =>
  EMOJIS[[...s].reduce((a, c) => a + c.charCodeAt(0), 0) % EMOJIS.length];

export function Loading({ label = "Carregando…" }) {
  return <div className="spinner">{label}</div>;
}

export function ErrorMsg({ children }) {
  return <div className="alert err">{children}</div>;
}

export function Empty({ emoji = "🗂️", children }) {
  return (
    <div className="empty">
      <div className="em">{emoji}</div>
      <p>{children}</p>
    </div>
  );
}

export function ProductCard({ p }) {
  return (
    <Link to={`/produto/${p.id}`} className="card prod">
      <div className="thumb">{emojiFor(p.name)}</div>
      <div className="pname">{p.name}</div>
      <div className="unit">{p.package_size} {p.package_unit}</div>
      <div className="price">
        {brl(p.best_unit_price)}
        <span className="unit"> {p.unit_label}</span>
      </div>
      <div className="storecount">
        {p.store_count} {p.store_count === 1 ? "loja" : "lojas"}
      </div>
    </Link>
  );
}
