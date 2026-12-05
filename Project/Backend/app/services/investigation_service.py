from sqlmodel import Session, select

from app.models.enums import BlockchainTxType
from app.models.investigation import InvestigationEvent
from app.models.user import User
from app.schemas.investigation import InvestigationEventCreate
from app.services.audit_service import cache_blockchain_tx, write_audit_log
from app.services.blockchain_client import blockchain_client
from app.services.fir_service import get_fir_or_404
from app.utils.hashing import hash_record


def add_investigation_event(
    session: Session, fir_id: str, data: InvestigationEventCreate, actor: User
) -> InvestigationEvent:
    get_fir_or_404(session, fir_id)

    event = InvestigationEvent(
        fir_id=fir_id,
        officer_id=actor.user_id,
        action=data.action,
        description=data.description,
        document_reference=data.document_reference,
    )
    event_hash = hash_record(
        {
            "fir_id": fir_id,
            "action": data.action,
            "description": data.description,
            "officer_id": actor.user_id,
        }
    )
    event.hash = event_hash
    session.add(event)
    session.commit()
    session.refresh(event)

    tx_result = blockchain_client.submit_transaction(
        BlockchainTxType.ADD_INVESTIGATION_EVENT.value,
        {"fir_id": fir_id, "investigation_id": event.investigation_id, "hash": event_hash},
    )
    event.blockchain_tx_id = tx_result["tx_id"]
    session.add(event)
    session.commit()
    session.refresh(event)

    cache_blockchain_tx(
        session,
        tx_id=tx_result["tx_id"],
        tx_type=BlockchainTxType.ADD_INVESTIGATION_EVENT.value,
        submitted_by=actor.user_id,
        fir_id=fir_id,
        payload_hash=event_hash,
        status=tx_result.get("status", "committed"),
    )
    write_audit_log(
        session,
        user=actor,
        action="ADD_INVESTIGATION_EVENT",
        fir_id=fir_id,
        tx_id=tx_result["tx_id"],
        record_hash=event_hash,
    )
    return event


def list_investigation_events(session: Session, fir_id: str) -> list[InvestigationEvent]:
    statement = (
        select(InvestigationEvent)
        .where(InvestigationEvent.fir_id == fir_id)
        .order_by(InvestigationEvent.timestamp)
    )
    return list(session.exec(statement))
