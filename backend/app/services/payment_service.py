"""Serviço de pagamentos: criação, confirmação (webhook) e consulta."""
from __future__ import annotations

import uuid
from datetime import datetime, timezone

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.order import Order, OrderStatus
from app.models.payment import Payment, PaymentMethod, PaymentStatus
from app.models.user import User
from app.payments.provider import get_pix_provider


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


async def create_for_order(db: AsyncSession, order: Order, method: PaymentMethod) -> Payment:
    if method == PaymentMethod.CARD:
        raise ValueError("Pagamento com cartão ainda não disponível")

    amount = float(order.total)

    if method == PaymentMethod.PIX:
        charge = get_pix_provider().create_charge(amount=amount, txid=order.code)
        payment = Payment(
            order_id=order.id, method=method, status=PaymentStatus.PENDING,
            amount=amount, provider=charge.provider, txid=charge.txid,
            br_code=charge.br_code, qr_svg=charge.qr_svg, expires_at=charge.expires_at,
        )
        order.status = OrderStatus.AWAITING_PAYMENT
    else:  # ECONOPAY — carteira do ecossistema, liquidação imediata (stub)
        payment = Payment(
            order_id=order.id, method=method, status=PaymentStatus.PAID,
            amount=amount, provider="econopay-wallet", paid_at=_utcnow(),
        )
        order.status = OrderStatus.PLACED

    db.add(payment)
    await db.commit()
    await db.refresh(payment)
    await db.refresh(order)
    return payment


async def get_for_order(db: AsyncSession, order_id: uuid.UUID) -> Payment | None:
    result = await db.execute(select(Payment).where(Payment.order_id == order_id))
    return result.scalar_one_or_none()


async def get_payment(db: AsyncSession, user: User, payment_id: uuid.UUID) -> Payment | None:
    payment = await db.get(Payment, payment_id)
    if payment is None:
        return None
    order = await db.get(Order, payment.order_id)
    if order is None or order.user_id != user.id:
        return None
    return payment


async def confirm_pix(db: AsyncSession, txid: str) -> Payment | None:
    """Confirma o pagamento a partir do callback do PSP (idempotente)."""
    result = await db.execute(select(Payment).where(Payment.txid == txid))
    payment = result.scalar_one_or_none()
    if payment is None:
        return None
    if payment.status == PaymentStatus.PENDING:
        payment.status = PaymentStatus.PAID
        payment.paid_at = _utcnow()
        order = await db.get(Order, payment.order_id)
        if order is not None and order.status == OrderStatus.AWAITING_PAYMENT:
            order.status = OrderStatus.PLACED
        await db.commit()
        await db.refresh(payment)
    return payment
