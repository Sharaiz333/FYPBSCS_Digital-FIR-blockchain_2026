
"""add station_id to users

Revision ID: c97200b14296
Revises: b1cffbe88059
Create Date: 2026-12-06 04:11:37.760744

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
import sqlmodel


revision: str = 'c97200b14296'
down_revision: Union[str, None] = 'b1cffbe88059'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column(
        "users",
        sa.Column("station_id", sqlmodel.sql.sqltypes.AutoString(), nullable=True)
    )

    op.create_foreign_key(
        "fk_users_station_id_police_stations",
        "users",
        "police_stations",
        ["station_id"],
        ["station_id"]
    )

    op.create_index(
        "ix_users_station_id",
        "users",
        ["station_id"],
        unique=False
    )


def downgrade() -> None:
    op.drop_index("ix_users_station_id", table_name="users")

    op.drop_constraint(
        "fk_users_station_id_police_stations",
        "users",
        type_="foreignkey"
    )

    op.drop_column("users", "station_id")
