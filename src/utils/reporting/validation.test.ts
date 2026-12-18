import { describe, expect, it } from 'vitest'
import { emptyDraft, type ReportDraft } from '@/types/reporting'
import {
  hasErrors,
  isLikelySpam,
  isRateLimited,
  maskContact,
  validateDraft,
  validateEvidenceFile,
} from './validation'

function draft(overrides: Partial<ReportDraft> = {}): ReportDraft {
  return {
    ...emptyDraft(),
    issue_category: 'Water Supply',
    description: 'No water has reached our lane for three days. Families are buying tanker water.',
    state: 'Maharashtra',
    district: 'Pune',
    city: 'Pune',
    locality: 'Locality A',
    ...overrides,
  }
}

describe('citizen form validation', () => {
  it('accepts a complete report', () => {
    expect(hasErrors(validateDraft(draft()))).toBe(false)
  })

  it('rejects missing required fields', () => {
    const errors = validateDraft(emptyDraft())
    expect(errors.category).toBeTruthy()
    expect(errors.description).toBeTruthy()
    expect(errors.state).toBeTruthy()
    expect(errors.district).toBeTruthy()
    expect(errors.area).toBeTruthy()
  })

  it('rejects a category outside the controlled list', () => {
    const errors = validateDraft(draft({ issue_category: 'Space debris' as ReportDraft['issue_category'] }))
    expect(errors.category).toBeTruthy()
  })

  it('rejects a state outside the Indian state and union territory list', () => {
    const errors = validateDraft(draft({ state: 'Atlantis' }))
    expect(errors.state).toBeTruthy()
  })

  it('rejects a description above the character limit', () => {
    const errors = validateDraft(draft({ description: 'a'.repeat(1201) }))
    expect(errors.description).toBeTruthy()
  })

  it('rejects a future first-noticed date and an invalid phone number', () => {
    const future = new Date(Date.now() + 3 * 86_400_000).toISOString().slice(0, 10)
    const errors = validateDraft(
      draft({ first_noticed: future, anonymous_submission: false, contact_phone: 'abc' }),
    )
    expect(errors.firstNoticed).toBeTruthy()
    expect(errors.contact).toBeTruthy()
  })

  it('requires a practical location level, not GPS coordinates', () => {
    const errors = validateDraft(draft({ city: '', locality: '', ward: '' }))
    expect(errors.area).toBeTruthy()
  })
})

describe('upload and abuse controls', () => {
  it('accepts supported files under the size limit', () => {
    expect(validateEvidenceFile({ name: 'photo.jpg', type: 'image/jpeg', size: 400_000 })).toBeNull()
    expect(validateEvidenceFile({ name: 'report.pdf', type: 'application/pdf', size: 1_000_000 })).toBeNull()
  })

  it('rejects unsupported, oversized and empty files', () => {
    expect(validateEvidenceFile({ name: 'run.exe', type: 'application/x-msdownload', size: 100 })).toBeTruthy()
    expect(validateEvidenceFile({ name: 'huge.png', type: 'image/png', size: 6 * 1024 * 1024 })).toBeTruthy()
    expect(validateEvidenceFile({ name: 'empty.png', type: 'image/png', size: 0 })).toBeTruthy()
  })

  it('rate limits after five reports in ten minutes', () => {
    const now = new Date('2026-12-13T10:00:00.000Z')
    const recent = Array.from({ length: 5 }, (_, index) =>
      new Date(now.getTime() - index * 60_000).toISOString(),
    )
    expect(isRateLimited(recent, now)).toBe(true)
    expect(isRateLimited(recent.slice(0, 4), now)).toBe(false)
    expect(isRateLimited(['2026-12-13T09:40:00.000Z'], now)).toBe(false)
  })

  it('blocks the same text from the same browser within two minutes', () => {
    const now = new Date('2026-12-13T10:00:00.000Z')
    const previous = [{ description: 'No water for three days', submitted_at: '2026-12-13T09:59:30.000Z' }]
    expect(isLikelySpam(previous, 'No water  for three days', now)).toBe(true)
    expect(isLikelySpam(previous, 'Streetlight is broken', now)).toBe(false)
    expect(
      isLikelySpam(
        [{ description: 'No water for three days', submitted_at: '2026-12-13T09:50:00.000Z' }],
        'No water for three days',
        now,
      ),
    ).toBe(false)
  })

  it('masks contact details for restricted views', () => {
    expect(maskContact('9876543210')).toBe('******3210')
    expect(maskContact('citizen@example.com')).toBe('c***@example.com')
    expect(maskContact('')).toBe('')
  })
})
