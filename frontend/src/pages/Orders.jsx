import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, brl } from "../api/client.js";
import { Loading, Empty } from "../components/ui.jsx";

const LABEL = {
  awaiting_payment: ["Aguardando pagamento", "stat wait"],
  placed: ["Confirmado", "stat ok"],
  separating: ["Separando", "stat go"],
  on_the_way: ["A caminho", "stat tr"],
  delivered: ["Entregue", "stat ok"],
  cancelled: ["Cancelado", "stat"],
};

export default function Orders() {
  const [orders, setOrders] = useState(null);
  useEffect(() => {
    api.orders().then(setOrders).catch(() => setOrders([]));
  }, []);

  if (!orders) return <Loading />;

  return (
    <>
      <header className="appbar plain"><h1>Meus pedidos</h1></header>
      <main className="content">
        {orders.length === 0 ? (
          <Empty emoji="🧾">Você ainda não tem pedidos.</Empty>
        ) : (
          <div className="stack">
            {orders.map((o) => {
              const [label, cls] = LABEL[o.status] || [o.status, "stat"];
              return (
                <Link to={`/pedido/${o.id}`} key={o.id} className="card rowcard">
                  <div>
                    <div style={{ fontFamily: "var(--disp)", fontWeight: 700 }}>{o.code}</div>
                    <div className="unit">
                      {new Date(o.created_at).toLocaleDateString("pt-BR")} ·{" "}
                      {o.store_count} {o.store_count === 1 ? "loja" : "lojas"} · {brl(o.total)}
                      {o.savings > 0 && <span style={{ color: "var(--verde)" }}> · −{brl(o.savings)}</span>}
                    </div>
                  </div>
                  <span className={cls}>{label}</span>
                </Link>
              );
            })}
          </div>
        )}
      </main>
    </>
  );
}
