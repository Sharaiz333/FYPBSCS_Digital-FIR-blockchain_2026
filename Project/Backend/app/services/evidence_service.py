import os
import uuid
from datetime import datetime, timezone

from fastapi import HTTPException, UploadFile, status

from sqlmodel import Session

from app.core.config import get_settings
from app.models.enums import BlockchainTxType, EvidenceType
from app.models.evidence import Evidence
from app.models.user import User
from app.services.audit_service import cache_blockchain_tx, write_audit_log
from app.services.blockchain_client import blockchain_client
from app.services.fir_service import get_fir_or_404
from app.utils.hashing import hash_file

settings = get_settings()


def _validate_upload(file: UploadFile) -> str:
    ext = os.path.splitext(file.filename or "")[1].lower()
    if ext not in settings.allowed_extensions_list:
        raise HTTPException(
            status.HTTP_422_UNPROCESSABLE_ENTITY,
            f"File type '{ext}' not allowed. Allowed: {settings.allowed_extensions_list}",
        )
    return ext


async def register_evidence(
    session: Session,
    fir_id: str,
    evidence_type: EvidenceType,
    description: str,
    file: UploadFile,
    actor: User,
) -> Evidence:
    get_fir_or_404(session, fir_id)  # 404s if FIR doesn't exist
    ext = _validate_upload(file)

    os.makedirs(settings.evidence_storage_dir, exist_ok=True)
    stored_name = f"{uuid.uuid4()}{ext}"
    stored_path = os.path.join(settings.evidence_storage_dir, stored_name)

    max_bytes = settings.max_upload_size_mb * 1024 * 1024
    size = 0
    with open(stored_path, "wb") as out_file:
        while chunk := await file.read(1024 * 1024):
            size += len(chunk)
            if size > max_bytes:
                out_file.close()
                os.remove(stored_path)
                raise HTTPException(
                    status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                    f"File exceeds max size of {settings.max_upload_size_mb} MB",
                )
            out_file.write(chunk)

    file_hash = hash_file(stored_path)

    evidence = Evidence(
        fir_id=fir_id,
        evidence_type=evidence_type,
        description=description,
        collected_by=actor.user_id,
        file_reference=stored_name,
        file_hash=file_hash,
    )
    session.add(evidence)
    session.commit()
    session.refresh(evidence)

    tx_result = blockchain_client.submit_transaction(
        BlockchainTxType.REGISTER_EVIDENCE.value,
        {"evidence_id": evidence.evidence_id, "fir_id": fir_id, "file_hash": file_hash},
    )
    evidence.blockchain_tx_id = tx_result["tx_id"]
    session.add(evidence)
    session.commit()
    session.refresh(evidence)

    cache_blockchain_tx(
        session,
        tx_id=tx_result["tx_id"],
        tx_type=BlockchainTxType.REGISTER_EVIDENCE.value,
        submitted_by=actor.user_id,
        fir_id=fir_id,
        payload_hash=file_hash,
        status=tx_result.get("status", "committed"),
    )
    write_audit_log(
        session,
        user=actor,
        action="REGISTER_EVIDENCE",
        fir_id=fir_id,
        tx_id=tx_result["tx_id"],
        record_hash=file_hash,
    )
    return evidence


def verify_evidence_integrity(session: Session, evidence_id: str) -> dict:
    evidence = session.get(Evidence, evidence_id)
    if not evidence or not evidence.file_reference:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Evidence not found")

    stored_path = os.path.join(settings.evidence_storage_dir, evidence.file_reference)
    if not os.path.exists(stored_path):
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Evidence file missing from storage")

    recomputed_hash = hash_file(stored_path)
    match = recomputed_hash == evidence.file_hash

    evidence.last_verified_at = datetime.now(timezone.utc)
    evidence.last_verification_result = match
    session.add(evidence)
    session.commit()

    return {
        "evidence_id": evidence.evidence_id,
        "stored_hash": evidence.file_hash,
        "recomputed_hash": recomputed_hash,
        "match": match,
        "verified_at": evidence.last_verified_at,
    }
