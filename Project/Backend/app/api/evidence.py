from fastapi import APIRouter, Depends, File, Form, UploadFile
from fastapi.responses import FileResponse
from sqlmodel import Session

from app.core.database import get_session
from app.core.deps import require_role
from app.models.enums import EvidenceType, RoleName
from app.models.user import User
from app.schemas.evidence import EvidenceRead, EvidenceVerifyResult
from app.services.evidence_service import get_evidence_file, list_evidence, register_evidence, verify_evidence_integrity

router = APIRouter(prefix="/firs", tags=["evidence"])
STAFF_ROLES = (
    RoleName.INVESTIGATING_OFFICER,
    RoleName.POLICE_OFFICER,
    RoleName.SUPERVISORY_OFFICER,
    RoleName.AUDIT_REVIEW_OFFICER,
)


@router.get("/{fir_id}/evidence", response_model=list[EvidenceRead])
def get_fir_evidence(
    fir_id: str,
    session: Session = Depends(get_session),
    actor: User = Depends(require_role(*STAFF_ROLES)),
):
    return list_evidence(session, fir_id, actor)


@router.post("/{fir_id}/evidence", response_model=EvidenceRead, status_code=201)
async def upload_fir_evidence(
    fir_id: str,
    file: UploadFile = File(...),
    description: str = Form(default=""),
    evidence_type: EvidenceType = Form(default=EvidenceType.OTHER),
    session: Session = Depends(get_session),
    actor: User = Depends(require_role(RoleName.INVESTIGATING_OFFICER)),
):
    return await register_evidence(session, fir_id, description, file, actor, evidence_type)


@router.get("/{fir_id}/evidence/{evidence_id}/download")
def download_fir_evidence(
    fir_id: str,
    evidence_id: str,
    session: Session = Depends(get_session),
    actor: User = Depends(require_role(*STAFF_ROLES)),
):
    evidence, path = get_evidence_file(session, fir_id, evidence_id, actor)
    return FileResponse(
        path,
        media_type="application/octet-stream",
        filename=evidence.original_filename,
    )


@router.post("/{fir_id}/evidence/{evidence_id}/verify", response_model=EvidenceVerifyResult)
def verify_fir_evidence(
    fir_id: str,
    evidence_id: str,
    session: Session = Depends(get_session),
    actor: User = Depends(require_role(*STAFF_ROLES)),
):
    return verify_evidence_integrity(session, fir_id, evidence_id, actor)
