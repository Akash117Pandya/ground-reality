from datetime import date, datetime

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.entities import RealWorldIssue, RealWorldSource, ResearchImportBatch

router = APIRouter()

MINIMUM_PER_STATE = 12
PREFERRED_PER_STATE = 20


class ResearchSourceIn(BaseModel):
    source_name: str
    source_type: str = "News"
    source_url: str
    publication_date: date | None = None


class ResearchIssueIn(BaseModel):
    issue_id: str
    state: str
    district: str | None = None
    city_or_locality: str | None = None
    issue_title: str
    issue_category: str
    issue_description: str
    issue_status: str = "Ongoing"
    severity: str
    severity_score: int | None = None
    first_reported_date: date | None = None
    latest_update_date: date | None = None
    event_date: date | None = None
    publication_date: date | None = None
    source_name: str
    source_type: str = "News"
    source_url: str
    additional_sources: list[ResearchSourceIn] = Field(default_factory=list)
    evidence_summary: str
    geographic_precision: str = "State"
    latitude: float | None = None
    longitude: float | None = None
    verification_status: str = "Verified"
    confidence_level: str = "High"
    research_timestamp: datetime | None = None


class ResearchImportRequest(BaseModel):
    label: str
    issues: list[ResearchIssueIn]


def serialise(row: RealWorldIssue) -> dict:
    return {
        "issue_id": row.issue_id,
        "country": row.country,
        "state": row.state,
        "district": row.district,
        "city_or_locality": row.city_or_locality,
        "issue_title": row.issue_title,
        "issue_category": row.issue_category,
        "issue_description": row.issue_description,
        "issue_status": row.issue_status,
        "severity": row.severity,
        "severity_score": row.severity_score,
        "latest_update_date": row.latest_update_date.isoformat() if row.latest_update_date else None,
        "publication_date": row.publication_date.isoformat() if row.publication_date else None,
        "source_name": row.source_name,
        "source_type": row.source_type,
        "source_url": row.source_url,
        "evidence_summary": row.evidence_summary,
        "geographic_precision": row.geographic_precision,
        "verification_status": row.verification_status,
        "confidence_level": row.confidence_level,
        "data_type": row.data_type,
        "additional_sources": [
            {
                "source_name": source.source_name,
                "source_type": source.source_type,
                "source_url": source.source_url,
                "publication_date": source.publication_date.isoformat()
                if source.publication_date
                else None,
            }
            for source in row.sources
            if not source.is_primary
        ],
    }


@router.get("/issues")
def list_research_issues(
    state: str | None = None,
    category: str | None = None,
    severity: str | None = None,
    verified_only: bool = False,
    limit: int = 100,
    db: Session = Depends(get_db),
):
    query = db.query(RealWorldIssue)
    if state:
        query = query.filter(RealWorldIssue.state == state)
    if category:
        query = query.filter(RealWorldIssue.issue_category == category)
    if severity:
        query = query.filter(RealWorldIssue.severity == severity)
    if verified_only:
        query = query.filter(RealWorldIssue.verification_status == "Verified")
    rows = query.order_by(RealWorldIssue.severity_score.desc()).limit(min(limit, 500)).all()
    return [serialise(row) for row in rows]


@router.get("/issues/{issue_id}")
def get_research_issue(issue_id: str, db: Session = Depends(get_db)):
    row = db.get(RealWorldIssue, issue_id)
    if not row:
        raise HTTPException(status_code=404, detail="Issue not found")
    return serialise(row)


@router.get("/coverage")
def research_coverage(db: Session = Depends(get_db)):
    rows = (
        db.query(
            RealWorldIssue.state,
            func.count(RealWorldIssue.issue_id),
            func.count(func.nullif(RealWorldIssue.verification_status, "Verified")),
            func.count(func.distinct(RealWorldIssue.district)),
        )
        .group_by(RealWorldIssue.state)
        .all()
    )
    states = []
    for state, total, unverified, districts in rows:
        verified = total - unverified
        states.append(
            {
                "state": state,
                "issues": total,
                "verified": verified,
                "pending": unverified,
                "districts": districts,
                "target_progress": min(100, round(verified / PREFERRED_PER_STATE * 100)),
                "status": (
                    "Target Reached"
                    if verified >= PREFERRED_PER_STATE
                    else "Partially Completed"
                    if verified >= MINIMUM_PER_STATE
                    else "Researching"
                ),
            }
        )
    total_issues = sum(item["issues"] for item in states)
    verified_issues = sum(item["verified"] for item in states)
    return {
        "states": sorted(states, key=lambda item: item["issues"], reverse=True),
        "national": {
            "total_states": len(states),
            "total_issues": total_issues,
            "verified_issues": verified_issues,
            "pending_issues": total_issues - verified_issues,
            "states_at_minimum": sum(
                1 for item in states if item["verified"] >= MINIMUM_PER_STATE
            ),
        },
    }


@router.post("/import")
def import_research(payload: ResearchImportRequest, db: Session = Depends(get_db)):
    batch = ResearchImportBatch(label=payload.label, records_received=len(payload.issues))
    db.add(batch)
    db.flush()

    existing_urls = {
        url for (url,) in db.query(RealWorldIssue.source_url).all() if url
    }
    imported = 0
    skipped = 0
    rejected = 0

    for item in payload.issues:
        if not item.source_url.startswith("https://"):
            rejected += 1
            continue
        if db.get(RealWorldIssue, item.issue_id) or item.source_url in existing_urls:
            skipped += 1
            continue
        row = RealWorldIssue(
            issue_id=item.issue_id,
            state=item.state,
            district=item.district,
            city_or_locality=item.city_or_locality,
            issue_title=item.issue_title,
            issue_category=item.issue_category,
            issue_description=item.issue_description,
            issue_status=item.issue_status,
            severity=item.severity,
            severity_score=item.severity_score,
            first_reported_date=item.first_reported_date,
            latest_update_date=item.latest_update_date,
            event_date=item.event_date,
            publication_date=item.publication_date,
            source_name=item.source_name,
            source_type=item.source_type,
            source_url=item.source_url,
            evidence_summary=item.evidence_summary,
            geographic_precision=item.geographic_precision,
            latitude=item.latitude,
            longitude=item.longitude,
            verification_status=item.verification_status,
            confidence_level=item.confidence_level,
            research_timestamp=item.research_timestamp,
        )
        db.add(row)
        db.add(
            RealWorldSource(
                issue_id=item.issue_id,
                source_name=item.source_name,
                source_type=item.source_type,
                source_url=item.source_url,
                publication_date=item.publication_date,
                is_primary=True,
            )
        )
        for source in item.additional_sources:
            db.add(
                RealWorldSource(
                    issue_id=item.issue_id,
                    source_name=source.source_name,
                    source_type=source.source_type,
                    source_url=source.source_url,
                    publication_date=source.publication_date,
                    is_primary=False,
                )
            )
        existing_urls.add(item.source_url)
        imported += 1

    batch.records_imported = imported
    batch.records_skipped = skipped
    batch.records_rejected = rejected
    db.commit()
    return {
        "batch_id": batch.batch_id,
        "records_received": batch.records_received,
        "records_imported": imported,
        "records_skipped": skipped,
        "records_rejected": rejected,
    }


@router.get("/import-log")
def import_log(db: Session = Depends(get_db)):
    rows = db.query(ResearchImportBatch).order_by(ResearchImportBatch.batch_id.desc()).all()
    return [
        {
            "batch_id": row.batch_id,
            "label": row.label,
            "records_received": row.records_received,
            "records_imported": row.records_imported,
            "records_skipped": row.records_skipped,
            "records_rejected": row.records_rejected,
            "imported_at": row.imported_at.isoformat(),
        }
        for row in rows
    ]
