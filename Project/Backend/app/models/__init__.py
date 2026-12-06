# Import all SQLModel table classes so Alembic can discover their metadata.
from app.models.user import User  # noqa: F401
from app.models.station import PoliceStation  # noqa: F401
from app.models.complaint import Complaint  # noqa: F401
from app.models.fir import FIR  # noqa: F401
from app.models.audit import AuditLog  # noqa: F401
from app.models.evidence import Evidence  # noqa: F401
from app.models.investigation import InvestigationEvent  # noqa: F401
