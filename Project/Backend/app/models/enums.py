from enum import Enum


class RoleName(str, Enum):
    CITIZEN = "citizen"
    POLICE_OFFICER = "police_officer"
    INVESTIGATING_OFFICER = "investigating_officer"
    SUPERVISORY_OFFICER = "supervisory_officer"
    AUDIT_REVIEW_OFFICER = "audit_review_officer"
    ADMIN = "admin"


class VerificationStatus(str, Enum):
    NOT_REQUIRED = "not_required"
    PENDING = "pending"
    VERIFIED = "verified"
    REJECTED = "rejected"


class ComplaintStatus(str, Enum):
    SUBMITTED = "submitted"
    UNDER_REVIEW = "under_review"
    REGISTERED = "registered"
    REJECTED = "rejected"


class FIRStatus(str, Enum):
    REGISTERED = "registered"
    ASSIGNED = "assigned"
    INVESTIGATION_IN_PROGRESS = "investigation_in_progress"
    PENDING_REVIEW = "pending_review"
    FORWARDED_TO_COURT = "forwarded_to_court"
    CANCELLED = "cancelled"
    CLOSED = "closed"


class EvidenceType(str, Enum):
    DOCUMENT = "document"
    PHOTOGRAPH = "photograph"
    VIDEO = "video"
    AUDIO = "audio"
    PHYSICAL_ITEM = "physical_item"
    OTHER = "other"


COMPLAINT_TRANSITIONS: dict[ComplaintStatus, set[ComplaintStatus]] = {
    ComplaintStatus.SUBMITTED: {ComplaintStatus.UNDER_REVIEW, ComplaintStatus.REJECTED},
    ComplaintStatus.UNDER_REVIEW: {ComplaintStatus.REGISTERED, ComplaintStatus.REJECTED},
    ComplaintStatus.REGISTERED: set(),
    ComplaintStatus.REJECTED: set(),
}

# Cancellation is available only while the FIR is still in the police workflow.
# Forwarded, cancelled and closed FIRs are terminal.
FIR_TRANSITIONS: dict[FIRStatus, set[FIRStatus]] = {
    FIRStatus.REGISTERED: {FIRStatus.ASSIGNED, FIRStatus.CANCELLED},
    FIRStatus.ASSIGNED: {
        FIRStatus.ASSIGNED,
        FIRStatus.INVESTIGATION_IN_PROGRESS,
        FIRStatus.CANCELLED,
    },
    FIRStatus.INVESTIGATION_IN_PROGRESS: {
        FIRStatus.PENDING_REVIEW,
        FIRStatus.CANCELLED,
    },
    FIRStatus.PENDING_REVIEW: {
        FIRStatus.FORWARDED_TO_COURT,
        FIRStatus.INVESTIGATION_IN_PROGRESS,
        FIRStatus.CANCELLED,
    },
    FIRStatus.FORWARDED_TO_COURT: set(),
    FIRStatus.CANCELLED: set(),
    FIRStatus.CLOSED: set(),
}
