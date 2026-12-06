from fastapi import APIRouter, Depends
from sqlmodel import Session

from app.core.database import get_session
from app.core.deps import require_role
from app.models.enums import RoleName
from app.models.user import User
from app.schemas.investigation import InvestigationEventCreate, InvestigationEventRead
from app.services.investigation_service import add_investigation_event, list_investigation_events

router = APIRouter(prefix="/firs", tags=["investigations"])
STAFF_ROLES = (
    RoleName.INVESTIGATING_OFFICER,
    RoleName.POLICE_OFFICER,
    RoleName.SUPERVISORY_OFFICER,
    RoleName.AUDIT_REVIEW_OFFICER,
)


@router.get("/{fir_id}/activities", response_model=list[InvestigationEventRead])
def get_fir_activities(
    fir_id: str,
    session: Session = Depends(get_session),
    actor: User = Depends(require_role(*STAFF_ROLES)),
):
    return list_investigation_events(session, fir_id, actor)


@router.post("/{fir_id}/activities", response_model=InvestigationEventRead, status_code=201)
def create_fir_activity(
    fir_id: str,
    payload: InvestigationEventCreate,
    session: Session = Depends(get_session),
    actor: User = Depends(require_role(RoleName.INVESTIGATING_OFFICER)),
):
    return add_investigation_event(session, fir_id, payload, actor)
