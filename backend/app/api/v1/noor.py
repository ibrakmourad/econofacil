"""Endpoints da Noor (/noor) — visão do motor de otimização (Noor Monitor)."""
from __future__ import annotations

from fastapi import APIRouter

from app.core.config import settings
from app.noor import solver as noor_solver
from app.services import optimizer_service

router = APIRouter(prefix="/noor", tags=["noor"])


@router.get("/status")
async def noor_status():
    available = noor_solver.solver_available()
    if settings.NOOR_FORCE_HEURISTIC:
        engine = "heuristic"
    elif settings.NOOR_SOLVER_ENABLED and available:
        engine = "noor-ilp"
    else:
        engine = "heuristic"
    return {
        "version": noor_solver.NOOR_SOLVER_VERSION,
        "engine": engine,
        "solver_available": available,
        "solver_enabled": settings.NOOR_SOLVER_ENABLED,
        "min_split_savings": optimizer_service.MIN_SPLIT_SAVINGS,
        "max_stores": optimizer_service.MAX_STORES,
        "metrics": optimizer_service.get_metrics(),
    }
