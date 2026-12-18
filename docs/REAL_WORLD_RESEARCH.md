# Pan-India Real-World Research Snapshot

Research date: **13 December 2026**
Data type: **Real-world research** (separate from the synthetic demonstration dataset)
Records: **241 issue clusters** · **217 verified** · **24 awaiting or partial verification**
Supporting articles: **241 unique source URLs** · Districts represented: **112** · States researched: **28 of 28**

## How to read this snapshot

- Each record is one **underlying issue cluster**, not one news headline.
- Article counts and issue counts are reported separately.
- Every record keeps its original source URL, publication date and a short factual evidence summary.
- Severity is analyst-assigned from documented impact, duration and extent. It is not derived from headline language or media volume.
- Confidence is stored separately from severity.
- Missing data stays `null`. No coordinates, districts or dates are invented.

## Coverage by state

| State | Records | Coverage status |
| --- | --- | --- |
| Andhra Pradesh | 8 | Below the 12-record minimum |
| Arunachal Pradesh | 5 | Below the 12-record minimum |
| Assam | 6 | Below the 12-record minimum |
| Bihar | 10 | Below the 12-record minimum |
| Chhattisgarh | 8 | Below the 12-record minimum |
| Goa | 10 | Below the 12-record minimum |
| Gujarat | 16 | Meets the minimum |
| Haryana | 10 | Below the 12-record minimum |
| Himachal Pradesh | 10 | Below the 12-record minimum |
| Jharkhand | 10 | Below the 12-record minimum |
| Karnataka | 8 | Below the 12-record minimum |
| Kerala | 8 | Below the 12-record minimum |
| Madhya Pradesh | 14 | Meets the minimum |
| Maharashtra | 14 | Meets the minimum |
| Manipur | 4 | Below the 12-record minimum |
| Meghalaya | 5 | Below the 12-record minimum |
| Mizoram | 4 | Below the 12-record minimum |
| Nagaland | 5 | Below the 12-record minimum |
| Odisha | 8 | Below the 12-record minimum |
| Punjab | 10 | Below the 12-record minimum |
| Rajasthan | 15 | Meets the minimum |
| Sikkim | 5 | Below the 12-record minimum |
| Tamil Nadu | 8 | Below the 12-record minimum |
| Telangana | 8 | Below the 12-record minimum |
| Tripura | 4 | Below the 12-record minimum |
| Uttar Pradesh | 10 | Below the 12-record minimum |
| Uttarakhand | 10 | Below the 12-record minimum |
| West Bengal | 8 | Below the 12-record minimum |

Live verification counts, pending records, source counts, district counts and progress bars are calculated in the application at **State Research Coverage**. Nothing on that page is hardcoded.

## Honest coverage assessment

- **Minimum target (12 verified records per state):** met by 4 states.
- **Preferred target (20 records per state):** met by 0 states.
- **Overall completion against the preferred target:** 39%.
- **National total:** 241 issue clusters, below the 336-record minimum expectation and well below the 560-record target.

The shortfall is real and is not hidden. Records were **not** invented to reach a per-state target. Closing the gap needs further regional-language source review, state gazette and district administration archives, and a second independent source for many existing records.

## Research batches

| Batch | States | Records |
| --- | --- | --- |
| Batch 1 | Rajasthan, Gujarat, Maharashtra, Madhya Pradesh, Goa | 69 |
| Batch 2 | Uttar Pradesh, Uttarakhand, Himachal Pradesh, Haryana, Punjab | 50 |
| Batch 3 | Bihar, Jharkhand, Chhattisgarh, Odisha, West Bengal | 44 |
| Batch 4 | Andhra Pradesh, Telangana, Karnataka, Kerala, Tamil Nadu | 40 |
| Batch 5 | Assam, Arunachal Pradesh, Manipur, Meghalaya, Mizoram, Nagaland, Tripura, Sikkim | 38 |

Import results: 241 of 241 researched records imported, 0 rejected, 0 duplicate URLs. Duplicate issue candidates are flagged for analyst review and are never deleted automatically.

## Source groups used

- Official: Press Information Bureau, Comptroller and Auditor General, National Green Tribunal orders, Geological Survey of India, state disaster management authorities, state pollution control boards, state information and public relations departments, Lok Sabha and Assembly replies.
- National news: The Hindu, The Indian Express, Hindustan Times, The Times of India, The New Indian Express, Deccan Herald, Frontline, The Tribune, BusinessLine.
- Regional: Rajasthan Patrika, Dainik Bhaskar, Gujarat Samachar, Lokmat group titles, The Navhind Times, Herald Goa, The Goan, The Assam Tribune, Sentinel Assam, The Arunachal Times, The Sangai Express, Imphal Times, The Shillong Times, Tripura Info, Orissa POST group titles, Telangana Today, DT Next.

## Data modes

| Mode | Behaviour |
| --- | --- |
| Synthetic Demonstration Data | Default. The original simulated constituency dataset. |
| Real-World Research Data | Only sourced pan-India records. |
| Combined View | Both datasets, each section labelled. Duplicate records are not merged; article counts are not added to issue counts. |

## Validation checks

The coverage page runs these checks against the snapshot: missing source links, invalid publication dates, missing update dates, state-only geography, unknown state assignment, duplicate source URLs, duplicate issue candidates, records awaiting verification, medium or low confidence, and single-source records.

## Backend

New, separate tables (`real_world_issues`, `real_world_sources`, `research_import_batches`) and endpoints (`GET /api/v1/research/issues`, `GET /api/v1/research/coverage`, `POST /api/v1/research/import`, `GET /api/v1/research/import-log`) were added. Synthetic tables are untouched. The migration is `backend/migrations/versions/9f1c4d7a2b10_real_world_research.py`.

## Known limitations

1. Most records have a single source. Two-source corroboration is not complete.
2. Eight north-eastern states and several large states are well below the per-state target.
3. The snapshot is a one-time research import. No scheduler, continuous source monitoring or automatic new-issue detection is running; only the data model and import log support future updates.
4. Exact incident coordinates are not stored unless a source provides them. Most records are at district or city precision.
5. Automated scheduled research updates are not implemented. The report describes an initial verified snapshot only.
