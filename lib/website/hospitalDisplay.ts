const ACCREDITATION_ONLY_BADGE = /^(?:jci|nabh|\s|&|,|and|accredited)+$/i;
const SHORT_ACCREDITATION_CODE = /^(?:jci|nabh)$/i;

/**
 * Formats an accreditation entry for display (e.g. "NABH" -> "NABH Accredited"),
 * preserving detailed identifiers like "NABH (SHCO-2026-1473)" as-is.
 */
export function formatAccreditationLabel(accreditation: string): string {
  const trimmed = accreditation.trim();
  if (!trimmed) return '';
  return SHORT_ACCREDITATION_CODE.test(trimmed)
    ? `${trimmed.toUpperCase()} Accredited`
    : trimmed;
}

/**
 * Formats all accreditations for a compact card pill or callout.
 * Short codes like ["JCI", "NABH"] combine into "JCI & NABH Accredited".
 */
export function formatAccreditationSummary(accreditations: string[]): string | null {
  const cleaned = accreditations.map((item) => item.trim()).filter(Boolean);
  if (cleaned.length === 0) return null;
  if (cleaned.every((item) => SHORT_ACCREDITATION_CODE.test(item))) {
    return `${cleaned.map((item) => item.toUpperCase()).join(' & ')} Accredited`;
  }
  return cleaned.map(formatAccreditationLabel).join(' · ');
}

/**
 * Derives consistent facility accreditation and category tags from API fields
 * without hardcoding slugs or duplicating accreditation labels.
 */
export function getHospitalDisplayMeta(hospital: {
  badge?: string | null;
  accreditations?: string[];
  specialties?: string[];
}) {
  const hasExplicitAccreditations = hospital.accreditations !== undefined;
  const accreditations = (hospital.accreditations ?? [])
    .map((item) => item.trim())
    .filter(Boolean);
  const accreditationSummary = formatAccreditationSummary(accreditations);
  const rawBadge = hospital.badge?.trim() || null;
  // Once `accreditations` is present, treat it as the single source of truth and
  // avoid duplicating accreditation-only badge strings. Fall back to `badge` only
  // when `accreditations` is omitted by an older list endpoint.
  const facilityTag =
    rawBadge &&
    (!hasExplicitAccreditations || !ACCREDITATION_ONLY_BADGE.test(rawBadge))
      ? rawBadge
      : null;
  const isClinic =
    hospital.specialties?.length === 1 && hospital.specialties[0] === 'dental';
  const hasAccreditationBadge =
    Boolean(accreditationSummary) ||
    (!hasExplicitAccreditations &&
      Boolean(rawBadge && ACCREDITATION_ONLY_BADGE.test(rawBadge)));
  const primaryBadge =
    accreditationSummary ??
    facilityTag ??
    (isClinic ? 'Dental Clinic' : null);
  const secondaryBadge =
    accreditationSummary && facilityTag ? facilityTag : null;

  return {
    accreditations,
    accreditationSummary,
    facilityTag,
    isClinic,
    hasAccreditationBadge,
    primaryBadge,
    secondaryBadge,
  };
}
