"""Optional restaurant-curated merchandising and supplied nutrition."""
from alembic import op
import sqlalchemy as sa

revision = "0008_menu_discovery"
down_revision = "0007_staff_catalog"
branch_labels = None
depends_on = None


def upgrade():
    op.add_column("dishes", sa.Column("bestseller", sa.Boolean(), nullable=False, server_default=sa.false()))
    op.add_column("dishes", sa.Column("chef_special", sa.Boolean(), nullable=False, server_default=sa.false()))
    op.add_column("dishes", sa.Column("nutrition", sa.JSON(), nullable=True))


def downgrade():
    with op.batch_alter_table("dishes") as batch:
        for name in ("nutrition", "chef_special", "bestseller"):
            batch.drop_column(name)
