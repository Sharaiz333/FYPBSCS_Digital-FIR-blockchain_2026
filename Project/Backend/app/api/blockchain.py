from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select

from app.core.database import get_session
from app.core.deps import get_current_user
from app.models.audit import BlockchainTransaction
from app.models.enums import RoleName
from app.models.user import User
from app.schemas.audit import BlockchainTransactionRead

router = APIRouter(prefix="/blockchain", tags=["blockchain"])


@router.get("/firs/{fir_id}/history", response_model=list[BlockchainTransactionRead])
def get_fir_blockchain_history(
    fir_id: str,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    if current_user.role == RoleName.CITIZEN:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Citizens cannot view raw blockchain history")

    statement = (
        select(BlockchainTransaction)
        .where(BlockchainTransaction.fir_id == fir_id)
        .order_by(BlockchainTransaction.timestamp)
    )
    return session.exec(statement).all()


@router.get("/tx/{tx_id}", response_model=BlockchainTransactionRead)
def get_transaction(
    tx_id: str,
    session: Session = Depends(get_session),
    _user: User = Depends(get_current_user),
):
    tx = session.get(BlockchainTransaction, tx_id)
    if not tx:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Transaction not found")
    return tx
