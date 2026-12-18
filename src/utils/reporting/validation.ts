/** Validation, upload rules, spam checks and CAPTCHA readiness for citizen reports. */

import { INDIA_STATE_OPTIONS, REPORT_CATEGORIES, type ReportDraft } from '@/types/reporting'

export const DESCRIPTION_MIN = 20
export const DESCRIPTION_MAX = 1200
export const OBSERVATIONS_MAX = 500
export const MAX_EVIDENCE_FILES = 3
export const MAX_EVIDENCE_BYTES = 5 * 1024 * 1024
export const ACCEPTED_EVIDENCE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
export const RATE_LIMIT_MAX = 5
export const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000

export type FieldErrors = Partial<Record<'category' | 'description' | 'state' | 'district' | 'area' | 'contact' | 'firstNoticed' | 'evidence', string>>

const PHONE = /^[+]?[0-9][0-9\s-]{6,15}$/
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateDraft(draft: ReportDraft): FieldErrors {
  const errors: FieldErrors = {}

  if (!draft.issue_category || !REPORT_CATEGORIES.includes(draft.issue_category)) {
    errors.category = 'Select the issue category that best matches the problem.'
  }

  const description = draft.description.trim()
  if (description.length < DESCRIPTION_MIN) {
    errors.description = `Describe the problem in at least ${DESCRIPTION_MIN} characters.`
  } else if (description.length > DESCRIPTION_MAX) {
    errors.description = `Keep the description under ${DESCRIPTION_MAX} characters.`
  }

  if (!draft.state || !(INDIA_STATE_OPTIONS as readonly string[]).includes(draft.state)) {
    errors.state = 'Select the state where the problem is located.'
  }

  if (!draft.district.trim()) {
    errors.district = 'Enter the district.'
  }

  if (!draft.city.trim() && !draft.locality.trim() && !draft.ward.trim()) {
    errors.area = 'Add the city, town, ward or locality so the report can be located.'
  }

  if (draft.first_noticed) {
    const noticed = Date.parse(draft.first_noticed)
    if (Number.isNaN(noticed)) errors.firstNoticed = 'Enter a valid date.'
    else if (noticed > Date.now()) errors.firstNoticed = 'The date first noticed cannot be in the future.'
  }

  if (!draft.anonymous_submission) {
    const phone = draft.contact_phone.trim()
    const email = draft.contact_email.trim()
    if (phone && !PHONE.test(phone)) errors.contact = 'Enter a valid phone number, or leave it empty.'
    else if (email && !EMAIL.test(email)) errors.contact = 'Enter a valid email address, or leave it empty.'
  }

  if (!draft.evidence.every((file) => file.file_size <= MAX_EVIDENCE_BYTES)) {
    errors.evidence = 'Each file must be 5 MB or smaller.'
  }

  return errors
}

export function hasErrors(errors: FieldErrors): boolean {
  return Object.keys(errors).length > 0
}

/** Returns an error message, or null when the file is acceptable. */
export function validateEvidenceFile(file: { name: string; type: string; size: number }): string | null {
  if (!ACCEPTED_EVIDENCE_TYPES.includes(file.type)) {
    return `${file.name}: upload a JPG, PNG, WebP image or a PDF document.`
  }
  if (file.size > MAX_EVIDENCE_BYTES) {
    return `${file.name}: the file is larger than 5 MB.`
  }
  if (file.size === 0) {
    return `${file.name}: the file is empty.`
  }
  return null
}

export function generateToken(length = 16): string {
  const values = new Uint32Array(length)
  if (typeof crypto !== 'undefined' && 'getRandomValues' in crypto) crypto.getRandomValues(values)
  else for (let index = 0; index < length; index += 1) values[index] = Math.random() * 1e9
  return Array.from(values, (value) => value.toString(36)).join('').slice(0, 20)
}

/**
 * CAPTCHA readiness. The default adapter accepts every token. Connect a real
 * provider here before public deployment; use `setCaptchaAdapter` to replace it.
 */
export interface CaptchaAdapter {
  name: string
  enabled: boolean
  verify(token: string): Promise<boolean>
}

let captchaAdapter: CaptchaAdapter = {
  name: 'not-configured',
  enabled: false,
  verify: async () => true,
}

export function setCaptchaAdapter(adapter: CaptchaAdapter): void {
  captchaAdapter = adapter
}

export function getCaptchaAdapter(): CaptchaAdapter {
  return captchaAdapter
}

export function isRateLimited(timestamps: string[], now: Date = new Date()): boolean {
  const cutoff = now.getTime() - RATE_LIMIT_WINDOW_MS
  return timestamps.filter((value) => Date.parse(value) >= cutoff).length >= RATE_LIMIT_MAX
}

/** Blocks identical text from the same browser within two minutes. */
export function isLikelySpam(
  previous: { description: string; submitted_at: string }[],
  description: string,
  now: Date = new Date(),
): boolean {
  const normalized = description.trim().toLowerCase().replace(/\s+/g, ' ')
  return previous.some(
    (item) =>
      now.getTime() - Date.parse(item.submitted_at) < 2 * 60 * 1000 &&
      item.description.trim().toLowerCase().replace(/\s+/g, ' ') === normalized,
  )
}

/** Masks contact details for analyst views until they request the full record. */
export function maskContact(value: string): string {
  if (!value) return ''
  if (value.includes('@')) {
    const [name, domain] = value.split('@')
    return `${name.slice(0, 1)}***@${domain}`
  }
  return `${'*'.repeat(Math.max(0, value.length - 4))}${value.slice(-4)}`
}
