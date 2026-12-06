from datetime import datetime
from pydantic import BaseModel, ConfigDict, computed_field

from app.models.enums import EvidenceType


class EvidenceRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    evidence_id: str
    fir_id: str
    evidence_type: EvidenceType
    description: str
    original_filename: str
    collected_by: str
    collection_time: datetime
    file_hash: str
    last_verified_at: datetime | None = None
    last_verification_result: bool | None = None

    # Aliases consumed by the Evidence & Activity workspace.
    @computed_field
    @property
    def filename(self) -> str:
        return self.original_filename

    @computed_field
    @property
    def file_name(self) -> str:
        return self.original_filename

    @computed_field
    @property
    def uploaded_by(self) -> str:
        return self.collected_by

    @computed_field
    @property
    def uploaded_at(self) -> datetime:
        return self.collection_time


class EvidenceVerifyResult(BaseModel):
    evidence_id: str
    stored_hash: str
    recomputed_hash: str
    match: bool
    verified_at: datetime
