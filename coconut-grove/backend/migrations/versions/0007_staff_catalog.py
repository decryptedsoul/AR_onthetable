"""Staff settings, soft deletion and transactionally recorded audit events."""
from alembic import op
import sqlalchemy as sa

revision = "0007_staff_catalog"
down_revision = "0006_staff_memberships"
branch_labels = None
depends_on = None


def upgrade():
    op.add_column("restaurants", sa.Column("logo_url", sa.String(500), nullable=False, server_default=""))
    op.add_column("restaurants", sa.Column("hours", sa.String(1000), nullable=False, server_default=""))
    for table in ("categories", "dishes"):
        op.add_column(table, sa.Column("deleted_at", sa.String(40), nullable=True))
    op.create_table("catalog_audit",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("restaurant_id", sa.String(80), sa.ForeignKey("restaurants.id"), nullable=False),
        sa.Column("actor_id", sa.String(36), nullable=False),
        sa.Column("action", sa.String(40), nullable=False),
        sa.Column("target_id", sa.String(220), nullable=False),
        sa.Column("occurred_at", sa.String(40), nullable=False))
    op.create_index("ix_catalog_audit_restaurant_id", "catalog_audit", ["restaurant_id"])
    if op.get_bind().dialect.name == "postgresql":
        op.execute("ALTER POLICY public_read ON dishes USING (published AND deleted_at IS NULL)")
        op.execute("ALTER POLICY public_read ON categories USING (deleted_at IS NULL)")
        op.execute("ALTER TABLE catalog_audit ENABLE ROW LEVEL SECURITY")
        predicate = "EXISTS (SELECT 1 FROM catalog_editors e WHERE e.role_name=current_user AND e.restaurant_id=catalog_audit.restaurant_id)"
        op.execute(f"CREATE POLICY audit_read ON catalog_audit FOR SELECT USING ({predicate})")
        op.execute(f"CREATE POLICY audit_insert ON catalog_audit FOR INSERT WITH CHECK ({predicate})")


def downgrade():
    if op.get_bind().dialect.name == "postgresql":
        op.execute("ALTER POLICY public_read ON dishes USING (published)")
        op.execute("ALTER POLICY public_read ON categories USING (true)")
    op.drop_index("ix_catalog_audit_restaurant_id", table_name="catalog_audit")
    op.drop_table("catalog_audit")
    for table in ("categories", "dishes"):
        with op.batch_alter_table(table) as batch:
            batch.drop_column("deleted_at")
    with op.batch_alter_table("restaurants") as batch:
        batch.drop_column("hours")
        batch.drop_column("logo_url")
