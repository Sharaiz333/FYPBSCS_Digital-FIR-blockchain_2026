from fastapi import APIRouter, Depends
from sqlmodel import Session

from app.core.database import get_session
from app.core.deps import require_role
from app.models.enums import RoleName
from app.models.user import User
from app.schemas.investigation import InvestigationEventCreate, InvestigationEventRead
from app.services.investigation_service import add_investigation_event, list_investigation_events

router = APIRouter(prefix="/investigations", tags=["investigations"])


@router.post("/{fir_id}/events", response_model=InvestigationEventRead, status_code=201)
def add_event(
    fir_id: str,
    payload: InvestigationEventCreate,
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role(RoleName.INVESTIGATING_OFFICER, RoleName.SHO)),
):
    return add_investigation_event(session, fir_id, payload, current_user)


@router.get("/{fir_id}/events", response_model=list[InvestigationEventRead])
def get_events(
    fir_id: str,
    session: Session = Depends(get_session),
    _user: User = Depends(
        require_role(
            RoleName.INVESTIGATING_OFFICER,
            RoleName.SHO,
            RoleName.SUPERVISORY_OFFICER,
            RoleName.ADMIN,
        )
    ),
):
    return list_investigation_events(session, fir_id)
