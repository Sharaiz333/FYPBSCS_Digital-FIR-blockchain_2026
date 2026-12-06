import hashlib
import os
import uuid
from datetime import datetime, timezone
from pathlib import Path

from fastapi import HTTPException, UploadFile, status
from sqlmodel import Session, select

from app.models.audit import AuditLog
from app.models.enums import EvidenceType, FIRStatus, RoleName
from app.models.evidence import Evidence
from app.models.fir import FIR
from app.models.user import User

EVIDENCE_STORAGE_DIR = Path(os.getenv("EVIDENCE_STORAGE_DIR", "storage/evidence")).resolve()
MAX_UPLOAD_SIZE_MB = int(os.getenv("MAX_UPLOAD_SIZE_MB", "10"))
ALLOWED_EXTENSIONS = {item.strip().lower() for item in os.getenv("ALLOWED_EXTENSIONS", ".pdf,.jpg,.jpeg,.png").split(",") if item.strip()}
_ALLOWED_SIGNATURES = {
    ".pdf": (b"%PDF-",),
    ".jpg": (b"\xff\xd8\xff",),
    ".jpeg": (b"\xff\xd8\xff",),
    ".png": (b"\x89PNG\r\n\x1a\n",),
}


def _get_accessible_fir(session: Session, fir_id: str, actor: User, *, upload: bool = False) -> FIR:
    fir = session.get(FIR, fir_id)
    if fir is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "FIR not found")

    if actor.role == RoleName.INVESTIGATING_OFFICER:
        if fir.assigned_io != actor.user_id:
            raise HTTPException(status.HTTP_403_FORBIDDEN, "This FIR is not assigned to you")
    elif actor.role not in (
        RoleName.POLICE_OFFICER,
        RoleName.SUPERVISORY_OFFICER,
        RoleName.AUDIT_REVIEW_OFFICER,
    ):
        raise HTTPException(status.HTTP_403_FORBIDDEN, "You cannot access FIR evidence")

    if upload:
        if actor.role != RoleName.INVESTIGATING_OFFICER:
            raise HTTPException(status.HTTP_403_FORBIDDEN, "Only the assigned Investigating Officer can upload evidence")
        if fir.status != FIRStatus.INVESTIGATION_IN_PROGRESS:
            raise HTTPException(status.HTTP_409_CONFLICT, "Evidence can only be uploaded while investigation is in progress")
    return fir


def _audit(session: Session, actor: User, fir_id: str, action: str, detail: str | None = None) -> None:
    session.add(AuditLog(
        entity_type="fir",
        entity_id=fir_id,
        action=action,
        actor_id=actor.user_id,
        actor_role=actor.role.value,
        detail=detail,
    ))


def list_evidence(session: Session, fir_id: str, actor: User) -> list[Evidence]:
    _get_accessible_fir(session, fir_id, actor)
    statement = select(Evidence).where(Evidence.fir_id == fir_id).order_by(Evidence.collection_time.desc())
    return list(session.exec(statement).all())


async def register_evidence(
    session: Session,
    fir_id: str,
    description: str,
    file: UploadFile,
    actor: User,
    evidence_type: EvidenceType = EvidenceType.OTHER,
) -> Evidence:
    _get_accessible_fir(session, fir_id, actor, upload=True)
    original_name = Path(file.filename or "evidence").name
    extension = Path(original_name).suffix.lower()
    if extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, "Only PDF, JPG, JPEG and PNG files are allowed")

    stored_name = f"{uuid.uuid4().hex}{extension}"
    storage_dir = EVIDENCE_STORAGE_DIR
    storage_dir.mkdir(parents=True, exist_ok=True)
    stored_path = storage_dir / stored_name
    max_bytes = MAX_UPLOAD_SIZE_MB * 1024 * 1024
    size = 0
    digest = hashlib.sha256()
    first_chunk = b""

    try:
        with stored_path.open("wb") as output:
            while True:
                chunk = await file.read(1024 * 1024)
                if not chunk:
                    break
                if not first_chunk:
                    first_chunk = chunk[:16]
                size += len(chunk)
                if size > max_bytes:
                    raise HTTPException(status.HTTP_413_REQUEST_ENTITY_TOO_LARGE, f"Maximum file size is {MAX_UPLOAD_SIZE_MB} MB")
                digest.update(chunk)
                output.write(chunk)

        expected_signatures = _ALLOWED_SIGNATURES[extension]
        if not any(first_chunk.startswith(signature) for signature in expected_signatures):
            raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, "The file content does not match its extension")

        evidence = Evidence(
            fir_id=fir_id,
            evidence_type=evidence_type,
            description=description.strip(),
            original_filename=original_name,
            collected_by=actor.user_id,
            file_reference=stored_name,
            file_hash=digest.hexdigest(),
        )
        session.add(evidence)
        _audit(session, actor, fir_id, "EVIDENCE_UPLOADED", f"Evidence ID: {evidence.evidence_id}; SHA-256: {evidence.file_hash}")
        session.commit()
        session.refresh(evidence)
        return evidence
    except Exception:
        session.rollback()
        if stored_path.exists():
            stored_path.unlink()
        raise
    finally:
        await file.close()


def get_evidence_file(session: Session, fir_id: str, evidence_id: str, actor: User) -> tuple[Evidence, Path]:
    _get_accessible_fir(session, fir_id, actor)
    if actor.role == RoleName.AUDIT_REVIEW_OFFICER:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Audit/Review Officers can inspect evidence metadata but cannot download evidence files")
    evidence = session.get(Evidence, evidence_id)
    if evidence is None or evidence.fir_id != fir_id:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Evidence not found")
    path = EVIDENCE_STORAGE_DIR / evidence.file_reference
    if not path.is_file():
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Evidence file is missing from server storage")
    _audit(session, actor, fir_id, "EVIDENCE_DOWNLOADED", f"Evidence ID: {evidence_id}")
    session.commit()
    return evidence, path


def verify_evidence_integrity(session: Session, fir_id: str, evidence_id: str, actor: User) -> dict:
    _get_accessible_fir(session, fir_id, actor)
    evidence = session.get(Evidence, evidence_id)
    if evidence is None or evidence.fir_id != fir_id:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Evidence not found")
    path = EVIDENCE_STORAGE_DIR / evidence.file_reference
    if not path.is_file():
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Evidence file is missing from server storage")
    digest = hashlib.sha256()
    with path.open("rb") as source:
        for chunk in iter(lambda: source.read(1024 * 1024), b""):
            digest.update(chunk)
    recomputed_hash = digest.hexdigest()
    evidence.last_verified_at = datetime.now(timezone.utc)
    evidence.last_verification_result = recomputed_hash == evidence.file_hash
    session.add(evidence)
    _audit(session, actor, fir_id, "EVIDENCE_INTEGRITY_VERIFIED", f"Evidence ID: {evidence_id}; match: {evidence.last_verification_result}")
    session.commit()
    return {
        "evidence_id": evidence.evidence_id,
        "stored_hash": evidence.file_hash,
        "recomputed_hash": recomputed_hash,
        "match": evidence.last_verification_result,
        "verified_at": evidence.last_verified_at,
    }
