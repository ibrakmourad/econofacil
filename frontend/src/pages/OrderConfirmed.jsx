import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { api, brl } from "../api/client.js";
import { Loading } from "../components/ui.jsx";

const STATUS_LABEL = {
  awaiting_payment: ["Aguardando pagamento", "stat wait"],
  placed: ["Confirmado", "stat ok"],
  separating: ["Separando", "stat go"],
  on_the_way: ["A caminho", "stat tr"],
  delivered: ["Entregue", "stat ok"],
  cancelled: ["Cancelado", "stat"],
};

export default function OrderConfirmed() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [copied, setCopied] = useState(false);

  async function load() {
    setOrder(await api.order(id));
  }
  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (!order) return <Loading />;
  const pay = order.payment;
  const paid = order.status !== "awaiting_payment";
  const [label, cls] = STATUS_LABEL[order.status] || [order.status, "stat"];

  function copy() {
    navigator.clipboard?.writeText(pay.pix.br_code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <>
      <header className="appbar plain"><h1>{paid ? "Pedido confirmado" : "Pagamento pendente"}</h1></header>
      <main className="content center">
        <div className="bigcheck" style={{ background: paid ? "var(--verde)" : "#b26a00" }}>
          {paid ? "✓" : "⏳"}
        </div>
        <h2 style={{ fontFamily: "var(--disp)", margin: "0 0 2px" }}>Pedido {order.code}</h2>
        <span className={cls}>{label}</span>

        {order.savings > 0 && (
          <div className="card" style={{ background: "#e7f6ec", border: 0, marginTop: 16, padding: 14 }}>
            <div className="unit" style={{ color: "#2e6b45" }}>Você economizou com o split</div>
            <div className="amount" style={{ color: "var(--verde)" }}>{brl(order.savings)}</div>
          </div>
        )}

        {pay?.pix && !paid && (
          <div className="pixbox" style={{ marginTop: 16, textAlign: "center" }}>
            <div className="eyebrow">Pague com PIX</div>
            <div dangerouslySetInnerHTML={{ __html: pay.pix.qr_svg }} />
            <div className="copia">{pay.pix.br_code}</div>
            <button className="btn alt sm" onClick={copy}>{copied ? "Copiado ✓" : "Copiar código"}</button>
            <p className="muted" style={{ fontSize: 12 }}>
              Valor: <b>{brl(pay.amount)}</b>. Após o pagamento, o pedido é confirmado automaticamente.
            </p>
            <button className="btn ghost sm" onClick={load}>Atualizar status</button>
          </div>
        )}

        {pay && !pay.pix && (
          <div className="alert ok" style={{ marginTop: 16 }}>
            Pago via {pay.method === "econopay" ? "EconoPay" : pay.method} — {brl(pay.amount)}
          </div>
        )}

        <div style={{ height: 18 }} />
        <Link to="/pedidos" className="btn block">Acompanhar pedidos</Link>
        <div style={{ height: 10 }} />
        <Link to="/" className="link">Voltar ao início</Link>
      </main>
    </>
  );
}
