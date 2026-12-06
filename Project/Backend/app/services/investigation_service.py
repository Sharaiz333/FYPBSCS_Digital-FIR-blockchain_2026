import hashlib
import json
from sqlmodel import Session, select
from fastapi import HTTPException, status

from app.models.audit import AuditLog
from app.models.enums import FIRStatus, RoleName
from app.models.fir import FIR
from app.models.investigation import InvestigationEvent
from app.models.user import User
from app.schemas.investigation import InvestigationEventCreate


def _get_fir_for_activity(session: Session, fir_id: str, actor: User, *, create: bool = False) -> FIR:
    fir = session.get(FIR, fir_id)
    if fir is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "FIR not found")
    if actor.role == RoleName.INVESTIGATING_OFFICER:
        if fir.assigned_io != actor.user_id:
            raise HTTPException(status.HTTP_403_FORBIDDEN, "This FIR is not assigned to you")
    elif actor.role not in (RoleName.POLICE_OFFICER, RoleName.SUPERVISORY_OFFICER, RoleName.AUDIT_REVIEW_OFFICER):
        raise HTTPException(status.HTTP_403_FORBIDDEN, "You cannot access investigation activities")
    if create:
        if actor.role != RoleName.INVESTIGATING_OFFICER:
            raise HTTPException(status.HTTP_403_FORBIDDEN, "Only the assigned Investigating Officer can record activities")
        if fir.status != FIRStatus.INVESTIGATION_IN_PROGRESS:
            raise HTTPException(status.HTTP_409_CONFLICT, "Activities can only be recorded while investigation is in progress")
    return fir


def add_investigation_event(session: Session, fir_id: str, data: InvestigationEventCreate, actor: User) -> InvestigationEvent:
    _get_fir_for_activity(session, fir_id, actor, create=True)
    action = (data.title or data.action or "").strip()
    description = (data.details or data.description or "").strip()
    record = {
        "fir_id": fir_id,
        "officer_id": actor.user_id,
        "action": action,
        "activity_type": data.activity_type,
        "description": description,
    }
    event_hash = hashlib.sha256(json.dumps(record, sort_keys=True).encode("utf-8")).hexdigest()
    event = InvestigationEvent(
        fir_id=fir_id,
        officer_id=actor.user_id,
        action=action,
        description=f"[{data.activity_type}] {description}",
        document_reference=data.document_reference,
        hash=event_hash,
    )
    session.add(event)
    session.add(AuditLog(
        entity_type="fir",
        entity_id=fir_id,
        action="INVESTIGATION_ACTIVITY_ADDED",
        actor_id=actor.user_id,
        actor_role=actor.role.value,
        detail=f"Activity ID: {event.investigation_id}; SHA-256: {event_hash}",
    ))
    session.commit()
    session.refresh(event)
    return event


def list_investigation_events(session: Session, fir_id: str, actor: User) -> list[InvestigationEvent]:
    _get_fir_for_activity(session, fir_id, actor)
    statement = select(InvestigationEvent).where(
        InvestigationEvent.fir_id == fir_id
    ).order_by(InvestigationEvent.timestamp.asc())
    return list(session.exec(statement).all())
