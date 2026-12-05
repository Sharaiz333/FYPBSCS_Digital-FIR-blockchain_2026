import uuid
from datetime import datetime, timezone

from sqlmodel import Field, SQLModel

from app.models.enums import EvidenceType


class Evidence(SQLModel, table=True):
    __tablename__ = "evidence"

    evidence_id: str = Field(default_factory=lambda: str(uuid.uuid4()), primary_key=True)
    fir_id: str = Field(foreign_key="firs.fir_id", index=True)
    evidence_type: EvidenceType
    description: str
    collected_by: str = Field(foreign_key="users.user_id")
    collection_time: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    file_reference: str | None = None  # relative path in EVIDENCE_STORAGE_DIR
    file_hash: str | None = None  # SHA-256 hex digest, computed at upload time
    blockchain_tx_id: str | None = None
    last_verified_at: datetime | None = None
    last_verification_result: bool | None = None
