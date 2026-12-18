"""real-world research tables

Revision ID: 9f1c4d7a2b10
Revises: 2b92ca2e57f9
Create Date: 2026-12-13 10:00:00.000000

Adds separate tables for the pan-India research dataset. Synthetic tables are
not touched, and no data is merged between the two environments.
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = '9f1c4d7a2b10'
down_revision: Union[str, None] = '2b92ca2e57f9'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        'real_world_issues',
        sa.Column('issue_id', sa.String(length=50), nullable=False),
        sa.Column('country', sa.String(length=100), nullable=False),
        sa.Column('state', sa.String(length=100), nullable=False),
        sa.Column('state_code', sa.String(length=10), nullable=True),
        sa.Column('district', sa.String(length=255), nullable=True),
        sa.Column('city_or_locality', sa.String(length=255), nullable=True),
        sa.Column('issue_title', sa.String(length=500), nullable=False),
        sa.Column('issue_category', sa.String(length=100), nullable=False),
        sa.Column('issue_description', sa.Text(), nullable=False),
        sa.Column('issue_status', sa.String(length=50), nullable=False),
        sa.Column('severity', sa.String(length=50), nullable=False),
        sa.Column('severity_score', sa.Integer(), nullable=True),
        sa.Column('first_reported_date', sa.Date(), nullable=True),
        sa.Column('latest_update_date', sa.Date(), nullable=True),
        sa.Column('event_date', sa.Date(), nullable=True),
        sa.Column('publication_date', sa.Date(), nullable=True),
        sa.Column('source_name', sa.String(length=255), nullable=False),
        sa.Column('source_type', sa.String(length=50), nullable=False),
        sa.Column('source_url', sa.String(length=1000), nullable=False),
        sa.Column('evidence_summary', sa.Text(), nullable=False),
        sa.Column('geographic_precision', sa.String(length=50), nullable=False),
        sa.Column('latitude', sa.Float(), nullable=True),
        sa.Column('longitude', sa.Float(), nullable=True),
        sa.Column('verification_status', sa.String(length=50), nullable=False),
        sa.Column('confidence_level', sa.String(length=50), nullable=False),
        sa.Column('data_type', sa.String(length=50), nullable=False),
        sa.Column('research_timestamp', sa.DateTime(), nullable=True),
        sa.PrimaryKeyConstraint('issue_id'),
    )
    op.create_index('ix_real_world_issues_state', 'real_world_issues', ['state'])
    op.create_index('ix_real_world_issues_category', 'real_world_issues', ['issue_category'])

    op.create_table(
        'real_world_sources',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('issue_id', sa.String(length=50), nullable=False),
        sa.Column('source_name', sa.String(length=255), nullable=False),
        sa.Column('source_type', sa.String(length=50), nullable=False),
        sa.Column('source_url', sa.String(length=1000), nullable=False),
        sa.Column('publication_date', sa.Date(), nullable=True),
        sa.Column('is_primary', sa.Boolean(), nullable=False),
        sa.ForeignKeyConstraint(['issue_id'], ['real_world_issues.issue_id']),
        sa.PrimaryKeyConstraint('id'),
    )
    op.create_index('ix_real_world_sources_issue_id', 'real_world_sources', ['issue_id'])

    op.create_table(
        'research_import_batches',
        sa.Column('batch_id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('label', sa.String(length=255), nullable=False),
        sa.Column('records_received', sa.Integer(), nullable=False),
        sa.Column('records_imported', sa.Integer(), nullable=False),
        sa.Column('records_skipped', sa.Integer(), nullable=False),
        sa.Column('records_rejected', sa.Integer(), nullable=False),
        sa.Column('notes', sa.Text(), nullable=True),
        sa.Column('imported_at', sa.DateTime(), nullable=False),
        sa.PrimaryKeyConstraint('batch_id'),
    )


def downgrade() -> None:
    op.drop_table('research_import_batches')
    op.drop_index('ix_real_world_sources_issue_id', table_name='real_world_sources')
    op.drop_table('real_world_sources')
    op.drop_index('ix_real_world_issues_category', table_name='real_world_issues')
    op.drop_index('ix_real_world_issues_state', table_name='real_world_issues')
    op.drop_table('real_world_issues')
