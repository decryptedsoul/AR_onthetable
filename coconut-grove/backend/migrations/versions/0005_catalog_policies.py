"""Published-only reads and explicitly provisioned restaurant-scoped editors."""
from alembic import op
import sqlalchemy as sa

revision = "0005_catalog_policies"
down_revision = "0004_dish_content"
branch_labels = None
depends_on = None


def upgrade():
    op.create_table("catalog_editors",
        sa.Column("role_name", sa.String(63), primary_key=True),
        sa.Column("restaurant_id", sa.String(80), sa.ForeignKey("restaurants.id"), primary_key=True))
    if op.get_bind().dialect.name != "postgresql":
        return
    staff = "EXISTS (SELECT 1 FROM catalog_editors e WHERE e.role_name = current_user AND e.restaurant_id = {scope})"
    public = {
        "restaurants": "true",
        "categories": "true",
        "dishes": "published",
        "portions": "EXISTS (SELECT 1 FROM dishes d WHERE d.id = dish_id AND d.published)",
        "catalog_editors": "role_name = current_user",
    }
    for table, expression in public.items():
        op.execute(f'ALTER TABLE "{table}" ENABLE ROW LEVEL SECURITY')
        op.execute(f'CREATE POLICY public_read ON "{table}" FOR SELECT USING ({expression})')
    for table, scope in (("restaurants", "restaurants.id"), ("categories", "categories.restaurant_id"), ("dishes", "dishes.restaurant_id")):
        expression = staff.format(scope=scope)
        op.execute(f'CREATE POLICY scoped_editor ON "{table}" FOR ALL USING ({expression}) WITH CHECK ({expression})')
    expression = "EXISTS (SELECT 1 FROM dishes d JOIN catalog_editors e ON e.restaurant_id = d.restaurant_id WHERE d.id = portions.dish_id AND e.role_name = current_user)"
    op.execute(f'CREATE POLICY scoped_editor ON portions FOR ALL USING ({expression}) WITH CHECK ({expression})')


def downgrade():
    if op.get_bind().dialect.name == "postgresql":
        for table in ("portions", "dishes", "categories", "restaurants", "catalog_editors"):
            if table != "catalog_editors":
                op.execute(f'DROP POLICY scoped_editor ON "{table}"')
            op.execute(f'DROP POLICY public_read ON "{table}"')
            op.execute(f'ALTER TABLE "{table}" DISABLE ROW LEVEL SECURITY')
    op.drop_table("catalog_editors")
