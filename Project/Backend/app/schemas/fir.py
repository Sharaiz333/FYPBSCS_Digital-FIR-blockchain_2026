from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field

from app.models.enums import FIRStatus


class ComplainantInfo(BaseModel):
    name: str
    cnic: str
    phone: str
    address: str | None


class FIRRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    fir_id: str
    fir_number: str
    complaint_id: str
    complaint_reference: str | None = None
    station_id: str
    crime_category: str
    incident_date: datetime
    incident_location: str
    description: str
    status: FIRStatus
    assigned_io: str | None
    assigned_io_name: str | None = None
    registered_by: str
    created_at: datetime
    updated_at: datetime
    closed_at: datetime | None
    # Only present on the single-FIR endpoint, and only for roles allowed to see personal data.
    complainant: ComplainantInfo | None = None


class AssignIORequest(BaseModel):
    io_user_id: str = Field(min_length=1)


class FIRTrackingEvent(BaseModel):
    """Citizen-safe timeline entry. Internal audit details and actor IDs are omitted."""

    event_id: str
    title: str
    status: str | None = None
    created_at: datetime


class FIRTrackingRead(BaseModel):
    fir_id: str
    fir_number: str
    complaint_reference: str
    current_status: FIRStatus
    events: list[FIRTrackingEvent]


class ForwardToCourtRequest(BaseModel):
    comments: str = Field(min_length=10, max_length=2000)


class CancelFIRRequest(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    reason: str = Field(min_length=10, max_length=1000)
