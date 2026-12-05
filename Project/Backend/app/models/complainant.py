import uuid

from sqlmodel import Field, SQLModel


class Complainant(SQLModel, table=True):
    """
    Off-chain only. Holds citizen PII (name, CNIC, contact info) which the
    proposal explicitly says must never be written to the blockchain.
    """
    __tablename__ = "complainants"

    complainant_id: str = Field(default_factory=lambda: str(uuid.uuid4()), primary_key=True)
    name: str
    cnic: str = Field(index=True)
    phone: str | None = None
    address: str | None = None
    email: str | None = None
