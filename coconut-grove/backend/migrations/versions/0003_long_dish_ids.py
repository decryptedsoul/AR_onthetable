"""Preserve long sourced identifiers on PostgreSQL as well as SQLite."""
from alembic import op
import sqlalchemy as sa

revision = "0003_long_dish_ids"
down_revision = "0002_menu_sources"
branch_labels = None
depends_on = None


def upgrade():
    with op.batch_alter_table("dishes") as batch:
        batch.alter_column("id", existing_type=sa.String(100), type_=sa.String(200))
    with op.batch_alter_table("portions") as batch:
        batch.alter_column("id", existing_type=sa.String(120), type_=sa.String(220))
        batch.alter_column("dish_id", existing_type=sa.String(100), type_=sa.String(200))


def downgrade():
    connection = op.get_bind()
    if connection.scalar(sa.text("SELECT COUNT(*) FROM dishes WHERE length(id) > 100")) or connection.scalar(sa.text("SELECT COUNT(*) FROM portions WHERE length(id) > 120")):
        raise RuntimeError("Long identifiers must be migrated before downgrading; refusing truncation.")
    with op.batch_alter_table("portions") as batch:
        batch.alter_column("id", existing_type=sa.String(220), type_=sa.String(120))
        batch.alter_column("dish_id", existing_type=sa.String(200), type_=sa.String(100))
    with op.batch_alter_table("dishes") as batch:
        batch.alter_column("id", existing_type=sa.String(200), type_=sa.String(100))
