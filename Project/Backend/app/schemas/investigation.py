from datetime import datetime

from pydantic import BaseModel


class InvestigationEventCreate(BaseModel):
    action: str
    description: str
    document_reference: str | None = None


class InvestigationEventRead(BaseModel):
    investigation_id: str
    fir_id: str
    officer_id: str
    action: str
    description: str
    document_reference: str | None
    hash: str | None
    blockchain_tx_id: str | None
    timestamp: datetime

    class Config:
        from_attributes = True
