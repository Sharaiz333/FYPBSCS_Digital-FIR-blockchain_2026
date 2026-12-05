from datetime import datetime

from pydantic import BaseModel

from app.models.enums import EvidenceType


class EvidenceRead(BaseModel):
    evidence_id: str
    fir_id: str
    evidence_type: EvidenceType
    description: str
    collected_by: str
    collection_time: datetime
    file_reference: str | None
    file_hash: str | None
    blockchain_tx_id: str | None
    last_verified_at: datetime | None
    last_verification_result: bool | None

    class Config:
        from_attributes = True


class EvidenceVerifyResult(BaseModel):
    evidence_id: str
    stored_hash: str
    recomputed_hash: str
    match: bool
    verified_at: datetime
