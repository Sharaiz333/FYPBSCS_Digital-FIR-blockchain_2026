import uuid
from datetime import datetime, timezone

from sqlmodel import Field, SQLModel


class InvestigationEvent(SQLModel, table=True):
    __tablename__ = "investigation_events"

    investigation_id: str = Field(default_factory=lambda: str(uuid.uuid4()), primary_key=True)
    fir_id: str = Field(foreign_key="firs.fir_id", index=True)
    officer_id: str = Field(foreign_key="users.user_id")
    action: str  # short label, e.g. "Suspect interviewed"
    description: str
    document_reference: str | None = None
    hash: str | None = None
    blockchain_tx_id: str | None = None
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
