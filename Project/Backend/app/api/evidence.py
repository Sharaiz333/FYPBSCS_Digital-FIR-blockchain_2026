from fastapi import APIRouter, Depends, File, Form, UploadFile
from sqlmodel import Session, select

from app.core.database import get_session
from app.core.deps import require_role
from app.models.enums import EvidenceType, RoleName
from app.models.evidence import Evidence
from app.models.user import User
from app.schemas.evidence import EvidenceRead, EvidenceVerifyResult
from app.services.evidence_service import register_evidence, verify_evidence_integrity

router = APIRouter(prefix="/evidence", tags=["evidence"])

CAN_REGISTER_EVIDENCE = (RoleName.INVESTIGATING_OFFICER, RoleName.POLICE_OFFICER, RoleName.SHO)


@router.post("/{fir_id}", response_model=EvidenceRead, status_code=201)
async def upload_evidence(
    fir_id: str,
    evidence_type: EvidenceType = Form(...),
    description: str = Form(...),
    file: UploadFile = File(...),
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role(*CAN_REGISTER_EVIDENCE)),
):
    return await register_evidence(session, fir_id, evidence_type, description, file, current_user)


@router.get("/{fir_id}", response_model=list[EvidenceRead])
def list_evidence_for_fir(
    fir_id: str,
    session: Session = Depends(get_session),
    _user: User = Depends(
        require_role(
            RoleName.INVESTIGATING_OFFICER,
            RoleName.POLICE_OFFICER,
            RoleName.SHO,
            RoleName.SUPERVISORY_OFFICER,
            RoleName.ADMIN,
        )
    ),
):
    return session.exec(select(Evidence).where(Evidence.fir_id == fir_id)).all()


@router.post("/item/{evidence_id}/verify", response_model=EvidenceVerifyResult)
def verify_evidence(
    evidence_id: str,
    session: Session = Depends(get_session),
    _user: User = Depends(
        require_role(RoleName.INVESTIGATING_OFFICER, RoleName.SHO, RoleName.SUPERVISORY_OFFICER)
    ),
):
    return verify_evidence_integrity(session, evidence_id)
