"""Add CANCELLED to the FIR PostgreSQL enum.

Revision ID: 20270102_cancelled
Revises: b1cffbe88059
"""
from typing import Sequence, Union

from alembic import op

revision: str = "20270102_cancelled"
down_revision: Union[str, None] = "b1cffbe88059"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # PostgreSQL enum labels are stored as uppercase member names by SQLAlchemy.
    op.execute("ALTER TYPE firstatus ADD VALUE IF NOT EXISTS 'CANCELLED'")


def downgrade() -> None:
    # PostgreSQL cannot safely remove an enum value in-place. Keep the label;
    # application transitions still prevent cancelled FIRs from being reopened.
    pass
