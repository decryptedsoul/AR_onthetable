"""Explicit operator-provisioned identity to database-role bindings."""
from alembic import op
import sqlalchemy as sa

revision = "0006_staff_memberships"
down_revision = "0005_catalog_policies"
branch_labels = None
depends_on = None


def upgrade():
    op.create_table("staff_memberships",
        sa.Column("user_id", sa.String(36), primary_key=True),
        sa.Column("restaurant_id", sa.String(80), primary_key=True),
        sa.Column("role_name", sa.String(63), nullable=False),
        sa.Column("role", sa.String(10), nullable=False),
        sa.Column("active", sa.Boolean(), nullable=False),
        sa.ForeignKeyConstraint(["role_name", "restaurant_id"], ["catalog_editors.role_name", "catalog_editors.restaurant_id"]),
        sa.CheckConstraint("role IN ('editor', 'admin')", name="ck_staff_role"))
    if op.get_bind().dialect.name == "postgresql":
        op.execute("ALTER TABLE staff_memberships ENABLE ROW LEVEL SECURITY")
        op.execute("CREATE POLICY own_membership ON staff_memberships FOR SELECT USING (user_id = current_setting('app.user_id', true))")


def downgrade():
    op.drop_table("staff_memberships")
