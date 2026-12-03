import { z } from 'zod';
import {
  parsePhoneNumberFromString,
  getExampleNumber,
  getCountryCallingCode,
  isSupportedCountry,
  type CountryCode,
} from 'libphonenumber-js';
import examples from 'libphonenumber-js/mobile/examples';
import {
  parse,
  format,
  isValid,
  isAfter,
  startOfDay,
  subYears,
} from 'date-fns';
import { COUNTRIES } from '@/data/countriesData';

/* ------------------------------------------------------------------ */
/* Shared Form Validation Limits                                      */
/* ------------------------------------------------------------------ */

export const VALIDATION_LIMITS = {
  NAME_MIN: 2,
  NAME_MAX: 100,
  EMAIL_MAX: 254,
  PHONE_INPUT_MAX: 25,
  SHORT_TEXT_MIN: 2,
  SHORT_TEXT_MAX: 150,
  LONG_TEXT_MAX: 1000,
  MAX_AGE_YEARS: 120,
  SEARCH_QUERY_MAX: 300,
  CHAT_MESSAGE_MAX: 1000,
} as const;

export const DOB_DISPLAY_FORMAT = 'MM-dd-yyyy';
export const DOB_DB_FORMAT = 'yyyy-MM-dd';

/* ------------------------------------------------------------------ */
/* Country & International Phone Validation (libphonenumber-js)       */
/* ------------------------------------------------------------------ */

const COUNTRY_NAME_TO_CODE = new Map<string, CountryCode>(
  COUNTRIES.filter((c) => c.code !== 'OT' && isSupportedCountry(c.code)).map(
    (c) => [c.name.toLowerCase(), c.code as CountryCode]
  )
);

/**
 * Resolves a country name (e.g. "Saudi Arabia", "UK") or ISO-2 code
 * to a libphonenumber-js CountryCode. Returns undefined for "Select" or "Other".
 */
export function resolveCountryCode(
  countryNameOrCode?: string
): CountryCode | undefined {
  if (!countryNameOrCode) return undefined;
  const trimmed = countryNameOrCode.trim();
  if (!trimmed || trimmed === 'Select' || trimmed === 'Other') {
    return undefined;
  }

  const upper = trimmed.toUpperCase();
  if (upper.length === 2 && isSupportedCountry(upper)) {
    return upper;
  }

  return COUNTRY_NAME_TO_CODE.get(trimmed.toLowerCase());
}

/**
 * Sanitizes raw phone input while typing or pasting:
 * allows digits, spaces, hyphens, parentheses, and a single leading '+'
 * (preserving '+' even when preceded by whitespace on paste).
 */
export function sanitizePhoneInput(value: string): string {
  const cleaned = value.replace(/[^\d\s+\-()]/g, '');
  if (!cleaned) return '';

  const trimmedStart = cleaned.trimStart();
  if (!trimmedStart) return '';

  const startsWithPlus = trimmedStart.startsWith('+');
  const withoutPlus = trimmedStart.replace(/\+/g, '');
  return startsWithPlus ? `+${withoutPlus}` : withoutPlus;
}

function hasBalancedParentheses(value: string): boolean {
  let depth = 0;
  for (const ch of value) {
    if (ch === '(') {
      depth += 1;
    } else if (ch === ')') {
      depth -= 1;
      if (depth < 0) return false;
    }
  }
  return depth === 0;
}

function isDummyPhoneDigits(digits: string): boolean {
  if (!digits) return true;
  // All identical digits (e.g. 0000000, 11111111)
  if (/^(\d)\1+$/.test(digits)) return true;
  // Prefix followed by 6+ identical trailing digits (e.g. 0500000000, 07000000000)
  if (/^\d{1,3}(\d)\1{5,}$/.test(digits)) return true;
  // Obvious ascending/descending sequences of 7+ digits (e.g. 12345678, 0123456789, 987654321)
  if ('01234567890123456789'.includes(digits) || '98765432109876543210'.includes(digits)) {
    return true;
  }
  return false;
}

export interface PhoneValidationResult {
  valid: boolean;
  e164?: string;
  error?: string;
}

const DEFAULT_PHONE_EXAMPLE = '+966 51 234 5678';

/**
 * Returns the dial code prefix for a selected country (e.g. "+966"),
 * or null when no specific country is selected ("Select" / "Other").
 */
export function getCountryCallingCodeHint(
  countryNameOrCode?: string
): string | null {
  const countryCode = resolveCountryCode(countryNameOrCode);
  if (!countryCode) return null;
  return `+${getCountryCallingCode(countryCode)}`;
}

/**
 * Returns an international example phone number for the given country
 * (e.g. "+966 51 234 5678" for Saudi Arabia, "+44 7400 123456" for UK).
 */
export function getPhoneExample(countryNameOrCode?: string): string {
  const countryCode = resolveCountryCode(countryNameOrCode);
  if (!countryCode) return DEFAULT_PHONE_EXAMPLE;

  const example = getExampleNumber(countryCode, examples);
  return example ? example.formatInternational() : DEFAULT_PHONE_EXAMPLE;
}

/**
 * Strict international phone validation (always requires leading "+<countryCode>"):
 * 1. Generic mode (no specific country selected, e.g. "Select" or "Other"):
 *    - Must start with "+" and pass libphonenumber-js international validation.
 * 2. Country-specific mode (a country is selected, e.g. "Saudi Arabia", "UK"):
 *    - Must start with "+" and match the selected country's numbering plan.
 *    - Rejects numbers missing "+" (e.g. "966512345678" or local "0512345678")
 *      and numbers belonging to a different country.
 */
export function validatePhoneNumber(
  value: string,
  countryNameOrCode?: string
): PhoneValidationResult {
  const trimmed = value.trim();
  const countryCode = resolveCountryCode(countryNameOrCode);
  const example = getPhoneExample(countryNameOrCode);
  const callingCode = countryCode ? getCountryCallingCode(countryCode) : null;

  if (!trimmed) {
    return {
      valid: false,
      error: callingCode
        ? `Please enter your ${countryNameOrCode} phone number starting with +${callingCode} (e.g. ${example})`
        : `Please enter your phone number with + country code (e.g. ${example})`,
    };
  }

  if (!trimmed.startsWith('+')) {
    return {
      valid: false,
      error: callingCode
        ? `Phone number must start with +${callingCode} (e.g. ${example})`
        : `Phone number must start with a + country code (e.g. ${example})`,
    };
  }

  if (!/^\+[\d\s\-()]+$/.test(trimmed) || !hasBalancedParentheses(trimmed)) {
    return {
      valid: false,
      error: `Please enter a valid phone number format (e.g. ${example})`,
    };
  }

  const digits = trimmed.replace(/\D/g, '');
  if (digits.length < 7 || digits.length > 15) {
    return {
      valid: false,
      error: `Please enter a valid phone number (7 to 15 digits, e.g. ${example})`,
    };
  }

  if (isDummyPhoneDigits(digits)) {
    return {
      valid: false,
      error: `Please enter a real phone number (e.g. ${example})`,
    };
  }

  const parsed = parsePhoneNumberFromString(trimmed);
  if (!parsed || !parsed.isValid()) {
    return {
      valid: false,
      error: countryCode
        ? `Please enter a valid ${countryNameOrCode} phone number (e.g. ${example})`
        : `Please enter a valid international phone number (e.g. ${example})`,
    };
  }

  if (countryCode) {
    const matchesSelectedCountry =
      parsed.country === countryCode ||
      parsed.getPossibleCountries().includes(countryCode);

    if (!matchesSelectedCountry) {
      return {
        valid: false,
        error: `Phone number must start with +${callingCode} for ${countryNameOrCode} (e.g. ${example})`,
      };
    }
  }

  if (isDummyPhoneDigits(parsed.nationalNumber)) {
    return {
      valid: false,
      error: `Please enter a real phone number (e.g. ${example})`,
    };
  }

  return {
    valid: true,
    e164: parsed.number,
  };
}

/**
 * Formats a valid phone number to E.164 (e.g. "+966501234567").
 * Falls back to stripped digits with optional leading '+' if unparseable.
 */
export function normalizePhoneToE164(
  value: string,
  countryNameOrCode?: string
): string {
  const result = validatePhoneNumber(value, countryNameOrCode);
  if (result.e164) return result.e164;

  const trimmed = value.trim();
  const hasPlus = trimmed.startsWith('+');
  const digits = trimmed.replace(/\D/g, '');
  return hasPlus ? `+${digits}` : digits;
}

/* ------------------------------------------------------------------ */
/* Date of Birth (DOB) Helpers: MM-DD-YYYY (UI) <-> YYYY-MM-DD (DB)   */
/* Pure calendar dates without timestamps or timezone shifts.         */
/* ------------------------------------------------------------------ */

/**
 * Formats typed DOB input cleanly toward MM-DD-YYYY while preserving deletions.
 */
export function formatDobInput(raw: string, previousValue = ''): string {
  const normalized = raw.replace(/\//g, '-').replace(/[^\d-]/g, '');

  // If the user is deleting characters, avoid fighting their backspace
  if (normalized.length < previousValue.length) {
    return normalized.slice(0, 10);
  }

  const digits = normalized.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}-${digits.slice(2)}`;
  return `${digits.slice(0, 2)}-${digits.slice(2, 4)}-${digits.slice(4)}`;
}

/**
 * Strictly parses a "MM-DD-YYYY" string into a local calendar Date.
 * Rejects impossible calendar dates such as "02-30-1990" or "13-01-1990".
 */
export function parseDobDisplay(value: string): Date | null {
  const trimmed = value.trim();
  if (!/^\d{2}-\d{2}-\d{4}$/.test(trimmed)) {
    return null;
  }

  // Use noon reference date so local DST transitions never shift calendar day
  const parsed = parse(trimmed, DOB_DISPLAY_FORMAT, new Date(2000, 0, 1, 12, 0, 0));
  if (!isValid(parsed)) {
    return null;
  }

  if (format(parsed, DOB_DISPLAY_FORMAT) !== trimmed) {
    return null;
  }

  return parsed;
}

export interface DobValidationResult {
  valid: boolean;
  error?: string;
}

/**
 * Validates that DOB is in MM-DD-YYYY format, is a real calendar date,
 * is not in the future, and falls within a realistic human age (0-120 years).
 */
export function validateDobDisplay(value: string): DobValidationResult {
  const trimmed = value.trim();
  if (!trimmed) {
    return {
      valid: false,
      error: "Please enter or pick the patient's date of birth",
    };
  }

  const parsed = parseDobDisplay(trimmed);
  if (!parsed) {
    return {
      valid: false,
      error: 'Please enter a valid date in MM-DD-YYYY format (e.g. 05-29-1985)',
    };
  }

  const today = startOfDay(new Date());
  const dobDay = startOfDay(parsed);
  const oldestAllowed = startOfDay(subYears(today, VALIDATION_LIMITS.MAX_AGE_YEARS));

  if (isAfter(dobDay, today)) {
    return {
      valid: false,
      error: 'Date of birth cannot be in the future',
    };
  }

  if (isAfter(oldestAllowed, dobDay)) {
    return {
      valid: false,
      error: `Please enter a date of birth within the last ${VALIDATION_LIMITS.MAX_AGE_YEARS} years`,
    };
  }

  return { valid: true };
}

/**
 * Converts a validated "MM-DD-YYYY" string to "YYYY-MM-DD" for database storage.
 * Never appends a time or timezone component.
 */
export function formatDobForDb(value: string): string {
  const parsed = parseDobDisplay(value);
  if (!parsed) {
    throw new Error(`Invalid DOB format: "${value}". Expected MM-DD-YYYY.`);
  }
  return format(parsed, DOB_DB_FORMAT);
}

/**
 * Converts a Date object (e.g. from the calendar picker) into "MM-DD-YYYY".
 */
export function formatDateToDobDisplay(date: Date): string {
  return format(date, DOB_DISPLAY_FORMAT);
}

/* ------------------------------------------------------------------ */
/* Reusable Zod Field Builders                                        */
/* ------------------------------------------------------------------ */

const UNICODE_NAME_REGEX = /^[\p{L}\s'.-]+$/u;
const HAS_LETTER_REGEX = /\p{L}/u;

export function requiredNameSchema(label = 'full name') {
  return z
    .string()
    .trim()
    .min(1, `Please enter your ${label}`)
    .min(
      VALIDATION_LIMITS.NAME_MIN,
      `Please enter at least ${VALIDATION_LIMITS.NAME_MIN} characters`
    )
    .max(
      VALIDATION_LIMITS.NAME_MAX,
      `${label.charAt(0).toUpperCase() + label.slice(1)} must be ${VALIDATION_LIMITS.NAME_MAX} characters or less`
    )
    .refine(
      (val) => UNICODE_NAME_REGEX.test(val) && HAS_LETTER_REGEX.test(val),
      `Please enter a valid ${label} using letters only`
    );
}

export function requiredEmailSchema() {
  return z
    .string()
    .trim()
    .min(1, 'Please enter your email address')
    .max(
      VALIDATION_LIMITS.EMAIL_MAX,
      `Email must be ${VALIDATION_LIMITS.EMAIL_MAX} characters or less`
    )
    .email('Please enter a valid email address');
}

export function requiredDobSchema() {
  return z
    .string()
    .trim()
    .superRefine((val, ctx) => {
      const result = validateDobDisplay(val);
      if (!result.valid) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: result.error || 'Please enter a valid date of birth',
        });
      }
    });
}

export function requiredSelectSchema(message: string, placeholder = 'Select') {
  return z
    .string()
    .trim()
    .min(1, message)
    .refine((val) => val !== placeholder, message);
}

export function optionalShortTextSchema(
  max = VALIDATION_LIMITS.SHORT_TEXT_MAX,
  label = 'This field'
) {
  return z
    .string()
    .trim()
    .max(max, `${label} must be ${max} characters or less`)
    .optional();
}

export function optionalLongTextSchema(
  max = VALIDATION_LIMITS.LONG_TEXT_MAX,
  label = 'This field'
) {
  return z
    .string()
    .trim()
    .max(max, `${label} must be ${max} characters or less`)
    .optional();
}

export function requiredConsentSchema(
  message = 'You must agree to the privacy policy to continue'
) {
  return z.boolean().refine((val) => val === true, { message });
}

/**
 * Validates conditional "Other" text inputs inside a Zod superRefine block.
 */
export function validateConditionalOtherField(
  ctx: z.RefinementCtx,
  {
    isRequired,
    value,
    path,
    emptyMessage,
    min = VALIDATION_LIMITS.SHORT_TEXT_MIN,
    max = VALIDATION_LIMITS.SHORT_TEXT_MAX,
    requireLetters = false,
  }: {
    isRequired: boolean;
    value: string | undefined;
    path: string;
    emptyMessage: string;
    min?: number;
    max?: number;
    requireLetters?: boolean;
  }
) {
  if (!isRequired) return;

  const trimmed = value?.trim() ?? '';
  if (!trimmed) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: emptyMessage,
      path: [path],
    });
    return;
  }

  if (trimmed.length < min) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: `Please enter at least ${min} characters`,
      path: [path],
    });
    return;
  }

  if (trimmed.length > max) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: `Must be ${max} characters or less`,
      path: [path],
    });
    return;
  }

  if (requireLetters && !HAS_LETTER_REGEX.test(trimmed)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Please enter a valid name using letters',
      path: [path],
    });
  }
}
