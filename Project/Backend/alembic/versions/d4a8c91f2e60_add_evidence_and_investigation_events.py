"""add evidence and investigation event records

Revision ID: d4a8c91f2e60
Revises: c97200b14296
Create Date: 2026-12-06
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
import sqlmodel  # noqa: F401

revision: str = "d4a8c91f2e60"
down_revision: Union[str, None] = "c97200b14296"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    evidence_type = sa.Enum(
    "DOCUMENT",
    "PHOTOGRAPH",
    "VIDEO",
    "AUDIO",
    "PHYSICAL_ITEM",
    "OTHER",
    name="evidencetype",
)

    op.create_table(
        "evidence",
        sa.Column("evidence_id", sqlmodel.sql.sqltypes.AutoString(), nullable=False),
        sa.Column("fir_id", sqlmodel.sql.sqltypes.AutoString(), nullable=False),
        sa.Column("evidence_type", evidence_type, nullable=False, server_default="OTHER"),
        sa.Column("description", sqlmodel.sql.sqltypes.AutoString(), nullable=False, server_default=""),
        sa.Column("original_filename", sqlmodel.sql.sqltypes.AutoString(), nullable=False),
        sa.Column("collected_by", sqlmodel.sql.sqltypes.AutoString(), nullable=False),
        sa.Column("collection_time", sa.DateTime(), nullable=False),
        sa.Column("file_reference", sqlmodel.sql.sqltypes.AutoString(), nullable=False),
        sa.Column("file_hash", sqlmodel.sql.sqltypes.AutoString(), nullable=False),
        sa.Column("blockchain_tx_id", sqlmodel.sql.sqltypes.AutoString(), nullable=True),
        sa.Column("last_verified_at", sa.DateTime(), nullable=True),
        sa.Column("last_verification_result", sa.Boolean(), nullable=True),
        sa.ForeignKeyConstraint(["fir_id"], ["firs.fir_id"]),
        sa.ForeignKeyConstraint(["collected_by"], ["users.user_id"]),
        sa.PrimaryKeyConstraint("evidence_id"),
    )
    op.create_index("ix_evidence_fir_id", "evidence", ["fir_id"], unique=False)

    op.create_table(
        "investigation_events",
        sa.Column("investigation_id", sqlmodel.sql.sqltypes.AutoString(), nullable=False),
        sa.Column("fir_id", sqlmodel.sql.sqltypes.AutoString(), nullable=False),
        sa.Column("officer_id", sqlmodel.sql.sqltypes.AutoString(), nullable=False),
        sa.Column("action", sqlmodel.sql.sqltypes.AutoString(), nullable=False),
        sa.Column("description", sqlmodel.sql.sqltypes.AutoString(), nullable=False),
        sa.Column("document_reference", sqlmodel.sql.sqltypes.AutoString(), nullable=True),
        sa.Column("hash", sqlmodel.sql.sqltypes.AutoString(), nullable=True),
        sa.Column("blockchain_tx_id", sqlmodel.sql.sqltypes.AutoString(), nullable=True),
        sa.Column("timestamp", sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(["fir_id"], ["firs.fir_id"]),
        sa.ForeignKeyConstraint(["officer_id"], ["users.user_id"]),
        sa.PrimaryKeyConstraint("investigation_id"),
    )
    op.create_index("ix_investigation_events_fir_id", "investigation_events", ["fir_id"], unique=False)


def downgrade() -> None:
    op.drop_index("ix_investigation_events_fir_id", table_name="investigation_events")
    op.drop_table("investigation_events")
    op.drop_index("ix_evidence_fir_id", table_name="evidence")
    op.drop_table("evidence")
    sa.Enum(name="evidencetype").drop(op.get_bind(), checkfirst=True)
