from alembic import op

revision = "20270103_forwarded"
down_revision = ("d4a8c91f2e60", "20270102_cancelled")
branch_labels = None
depends_on = None

def upgrade() -> None:
    op.execute("ALTER TYPE firstatus ADD VALUE IF NOT EXISTS 'FORWARDED_TO_COURT'")

def downgrade() -> None:
    pass