"""Explicit unknown-safe content fields, without inventing imported facts."""
from alembic import op
import sqlalchemy as sa

revision = "0004_dish_content"
down_revision = "0003_long_dish_ids"
branch_labels = None
depends_on = None


def upgrade():
    op.add_column("dishes", sa.Column("available", sa.Boolean(), nullable=True))
    op.add_column("dishes", sa.Column("photo_alt", sa.String(500), nullable=False, server_default=""))
    op.add_column("dishes", sa.Column("allergen_states", sa.JSON(), nullable=False, server_default="{}"))
    op.add_column("dishes", sa.Column("cross_contact_note", sa.Text(), nullable=False, server_default=""))
    op.add_column("dishes", sa.Column("dietary_labels", sa.JSON(), nullable=False, server_default="[]"))
    for name, size in (("preparation_scope", 300), ("preparation_updated_at", 40), ("content_approved_by", 160)):
        op.add_column("dishes", sa.Column(name, sa.String(size), nullable=True))


def downgrade():
    # Dropping content is explicitly refused when approved data would be lost.
    connection = op.get_bind()
    if connection.scalar(sa.text("SELECT COUNT(*) FROM dishes WHERE content_approved_by IS NOT NULL")):
        raise RuntimeError("Export approved content before downgrading")
    with op.batch_alter_table("dishes") as batch:
        for name in ("content_approved_by", "preparation_updated_at", "preparation_scope", "dietary_labels", "cross_contact_note", "allergen_states", "photo_alt", "available"):
            batch.drop_column(name)
