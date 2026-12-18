import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.db.session import SessionLocal, engine
from app.models.base import Base
from app.models.entities import Constituency, Ward, Issue, Complaint, DataSource, Pipeline, Report
from datetime import datetime

Base.metadata.create_all(bind=engine)
db = SessionLocal()

constituencies = [
    ("CP-001", "Nandipur East", "Nandipur", "Madhya Pradesh", 22.9, 79.1),
    ("CP-002", "Nandipur West", "Nandipur", "Madhya Pradesh", 22.8, 79.0),
    ("CP-003", "Maroda City", "Maroda", "Madhya Pradesh", 23.0, 79.2),
]
for item in constituencies:
    if not db.query(Constituency).filter_by(id=item[0]).first():
        db.add(Constituency(id=item[0], name=item[1], district=item[2], state=item[3], latitude=item[4], longitude=item[5]))

wards = [("W-001", "CP-001", "Ward 01", 22.9, 79.1), ("W-002", "CP-001", "Ward 02", 22.91, 79.11)]
for item in wards:
    if not db.query(Ward).filter_by(id=item[0]).first():
        db.add(Ward(id=item[0], constituency_id=item[1], name=item[2], latitude=item[3], longitude=item[4]))

issues = [("ISS-001", "Potholes on Market Road", "Road Infrastructure", "critical", "Open", "CP-001", "W-001", 21)]
for item in issues:
    if not db.query(Issue).filter_by(id=item[0]).first():
        db.add(Issue(id=item[0], title=item[1], category=item[2], severity=item[3], status=item[4], constituency_id=item[5], ward_id=item[6], record_count=item[7]))

complaints = [("CMP-001", "Road Infrastructure", "CP-001", "Ward 01", "Pending", datetime(2026, 12, 1), None)]
for item in complaints:
    if not db.query(Complaint).filter_by(id=item[0]).first():
        db.add(Complaint(id=item[0], issue_category=item[1], constituency_id=item[2], ward=item[3], status=item[4], reported_at=item[5], resolved_at=item[6]))

sources = [("SRC-001", "Government Open Data Portal", "Government Open Data", "REST API", 1240, "Healthy")]
for item in sources:
    if not db.query(DataSource).filter_by(id=item[0]).first():
        db.add(DataSource(id=item[0], name=item[1], category=item[2], source_type=item[3], record_count=item[4], health_status=item[5], last_sync=datetime.utcnow()))

pipelines = [("PL-001", "News Ingestion Pipeline", "Completed")]
for item in pipelines:
    if not db.query(Pipeline).filter_by(id=item[0]).first():
        db.add(Pipeline(id=item[0], name=item[1], status=item[2], last_execution=datetime.utcnow()))

reports = [("REP-001", "Constituency Intelligence Report", "executive", "Completed")]
for item in reports:
    if not db.query(Report).filter_by(id=item[0]).first():
        db.add(Report(id=item[0], title=item[1], report_type=item[2], status=item[3]))

db.commit()
db.close()
print("Seed complete")