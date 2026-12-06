from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field, model_validator, computed_field


class InvestigationEventCreate(BaseModel):
    # Supports the workspace's title/type/details fields and the original
    # action/description fields used by the first backend draft.
    title: str | None = Field(default=None, max_length=160)
    activity_type: str = Field(default="general_update", max_length=60)
    type: str | None = Field(default=None, max_length=60)
    details: str | None = Field(default=None, max_length=5000)
    action: str | None = Field(default=None, max_length=160)
    description: str | None = Field(default=None, max_length=5000)
    document_reference: str | None = None

    @model_validator(mode="after")
    def normalize_required_text(self):
        title = (self.title or self.action or "").strip()
        details = (self.details or self.description or "").strip()
        if not title:
            raise ValueError("Activity title is required")
        if not details:
            raise ValueError("Internal activity details are required")
        self.title = title
        self.action = title
        self.activity_type = (self.type or self.activity_type or "general_update").strip()
        self.details = details
        self.description = details
        return self


class InvestigationEventRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    investigation_id: str
    fir_id: str
    officer_id: str
    action: str
    description: str
    document_reference: str | None = None
    hash: str | None = None
    blockchain_tx_id: str | None = None
    timestamp: datetime

    @computed_field
    @property
    def title(self) -> str:
        return self.action

    @computed_field
    @property
    def details(self) -> str:
        return self.description.split("] ", 1)[-1] if self.description.startswith("[") and "] " in self.description else self.description

    @computed_field
    @property
    def activity_id(self) -> str:
        return self.investigation_id

    @computed_field
    @property
    def created_by(self) -> str:
        return self.officer_id

    @computed_field
    @property
    def created_at(self) -> datetime:
        return self.timestamp

    @computed_field
    @property
    def activity_type(self) -> str:
        if self.description.startswith("[") and "] " in self.description:
            return self.description[1:].split("]", 1)[0]
        return "general_update"
