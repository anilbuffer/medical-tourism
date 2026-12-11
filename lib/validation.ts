import { z } from 'zod';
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
  PHONE_DIGITS_MIN: 7,
  PHONE_DIGITS_MAX: 15,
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
/* Country & Simple Zod Phone Validation (7-15 Digits)                */
/* ------------------------------------------------------------------ */

const COUNTRY_PHONE_META: Record<
  string,
  { callingCode: string; example: string; mobileDigits: number }
> = {
  SA: { callingCode: '966', example: '+966 51 234 5678', mobileDigits: 9 },
  BD: { callingCode: '880', example: '+880 1812 345678', mobileDigits: 10 },
  GB: { callingCode: '44', example: '+44 7400 123456', mobileDigits: 10 },
  AU: { callingCode: '61', example: '+61 412 345 678', mobileDigits: 9 },
  US: { callingCode: '1', example: '+1 201 555 0123', mobileDigits: 10 },
  CA: { callingCode: '1', example: '+1 506 234 5678', mobileDigits: 10 },
  IQ: { callingCode: '964', example: '+964 791 234 5678', mobileDigits: 10 },
  EG: { callingCode: '20', example: '+20 100 123 4567', mobileDigits: 10 },
};

const COUNTRY_NAME_TO_CODE = new Map<string, string>(
  COUNTRIES.filter((c) => c.code !== 'OT' && c.code in COUNTRY_PHONE_META).map(
    (c) => [c.name.toLowerCase(), c.code]
  )
);

/**
 * Resolves a country name (e.g. "Saudi Arabia", "UK") or ISO-2 code
 * to a country code key. Returns undefined for "Select" or "Other".
 */
export function resolveCountryCode(
  countryNameOrCode?: string
): string | undefined {
  if (!countryNameOrCode) return undefined;
  const trimmed = countryNameOrCode.trim();
  if (!trimmed || trimmed === 'Select' || trimmed === 'Other') {
    return undefined;
  }

  const upper = trimmed.toUpperCase();
  if (upper.length === 2 && upper in COUNTRY_PHONE_META) {
    return upper;
  }

  return COUNTRY_NAME_TO_CODE.get(trimmed.toLowerCase());
}

/**
 * Sanitizes raw phone input while typing or pasting:
 * allows digits, spaces, hyphens, parentheses, and a single leading '+',
 * and enforces a strict cap of `maxDigits` (default 15) digits.
 */
export function sanitizePhoneInput(
  value: string,
  maxDigits: number = VALIDATION_LIMITS.PHONE_DIGITS_MAX
): string {
  const cleaned = value.replace(/[^\d\s+\-()]/g, '');
  if (!cleaned) return '';

  const trimmedStart = cleaned.trimStart();
  if (!trimmedStart) return '';

  const startsWithPlus = trimmedStart.startsWith('+');
  const withoutPlus = trimmedStart.replace(/\+/g, '');
  const bodySource = startsWithPlus ? withoutPlus.trimStart() : withoutPlus;

  let digitCount = 0;
  let result = startsWithPlus ? '+' : '';

  for (const ch of bodySource) {
    if (/\d/.test(ch)) {
      if (digitCount >= maxDigits) break;
      digitCount += 1;
      result += ch;
    } else if (digitCount < maxDigits) {
      result += ch;
    }
  }

  return result;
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
  const meta = COUNTRY_PHONE_META[countryCode];
  return meta ? `+${meta.callingCode}` : null;
}

/**
 * Returns an international example phone number for the given country
 * (e.g. "+966 51 234 5678" for Saudi Arabia, "+44 7400 123456" for UK).
 */
export function getPhoneExample(countryNameOrCode?: string): string {
  const countryCode = resolveCountryCode(countryNameOrCode);
  if (!countryCode) return DEFAULT_PHONE_EXAMPLE;

  return COUNTRY_PHONE_META[countryCode]?.example ?? DEFAULT_PHONE_EXAMPLE;
}

/** Returns the national phone number digit limit for a known country. */
export function getPhoneDigitsLimit(countryNameOrCode?: string): number {
  const countryCode = resolveCountryCode(countryNameOrCode);
  return countryCode
    ? COUNTRY_PHONE_META[countryCode]?.mobileDigits ?? VALIDATION_LIMITS.PHONE_DIGITS_MAX
    : VALIDATION_LIMITS.PHONE_DIGITS_MAX;
}

/**
 * Zod schema for validating a custom international calling code (e.g. "+91", "+971").
 */
export const customCountryCodeSchema = z
  .string()
  .trim()
  .refine((val) => val.length > 0 && val !== '+', {
    message: 'Please enter a country code (e.g. +91)',
  })
  .refine((val) => /^\+[1-9]\d{0,2}$/.test(val), {
    message: 'Please enter a valid country code (e.g. +91, +971)',
  });

/**
 * Zod schema for simple phone number validation (7 to 15 digits, allows mock numbers).
 */
export function phoneNumberSchema(example = DEFAULT_PHONE_EXAMPLE) {
  return z
    .string()
    .trim()
    .min(1, `Please enter your phone number (e.g. ${example})`)
    .refine(
      (val) => /^\+?[\d\s\-()]+$/.test(val) && hasBalancedParentheses(val),
      `Please enter a valid phone number format (e.g. ${example})`
    )
    .refine(
      (val) => {
        const digits = val.replace(/\D/g, '');
        return (
          digits.length >= VALIDATION_LIMITS.PHONE_DIGITS_MIN &&
          digits.length <= VALIDATION_LIMITS.PHONE_DIGITS_MAX
        );
      },
      `Please enter a valid phone number (${VALIDATION_LIMITS.PHONE_DIGITS_MIN} to ${VALIDATION_LIMITS.PHONE_DIGITS_MAX} digits, e.g. ${example})`
    );
}

/**
 * Simple Zod-based phone validation (7 to 15 digits, allows mock numbers).
 * If the user enters a leading '+', verifies it matches the selected/custom calling code.
 */
export function validatePhoneNumber(
  value: string,
  countryNameOrCode?: string,
  customCountryCode?: string
): PhoneValidationResult {
  const trimmed = value.trim();
  const countryCode = resolveCountryCode(countryNameOrCode);
  const callingCode = countryCode
    ? COUNTRY_PHONE_META[countryCode]?.callingCode ?? null
    : customCountryCode?.trim().replace(/\D/g, '') || null;
  const fullExample = getPhoneExample(countryNameOrCode);
  const nationalExample = countryCode
    ? fullExample.replace(/^\+\d+\s*/, '')
    : '9876543210';

  const parsed = phoneNumberSchema(nationalExample).safeParse(trimmed);
  if (!parsed.success) {
    return {
      valid: false,
      error:
        parsed.error.issues[0]?.message ||
        `Please enter a valid phone number (${VALIDATION_LIMITS.PHONE_DIGITS_MIN} to ${VALIDATION_LIMITS.PHONE_DIGITS_MAX} digits)`,
    };
  }

  const digits = trimmed.replace(/\D/g, '');

  if (trimmed.startsWith('+') && callingCode) {
    if (!digits.startsWith(callingCode)) {
      return {
        valid: false,
        error: countryCode
          ? `Phone number must start with +${callingCode} for ${countryNameOrCode} (e.g. ${fullExample})`
          : `Phone number must match country code +${callingCode}`,
      };
    }
  }

  if (countryCode) {
    const expectedMobileDigits = COUNTRY_PHONE_META[countryCode].mobileDigits;
    const nationalDigits =
      trimmed.startsWith('+') && callingCode
        ? digits.slice(callingCode.length)
        : digits;

    if (nationalDigits.length !== expectedMobileDigits) {
      return {
        valid: false,
        error: `Please enter a valid ${countryNameOrCode} mobile number (${expectedMobileDigits} digits)`,
      };
    }
  }

  const e164 = trimmed.startsWith('+')
    ? `+${digits}`
    : callingCode
      ? `+${callingCode}${digits}`
      : digits;

  return {
    valid: true,
    e164,
  };
}

/**
 * Formats a phone number to "+<countryCode><digits>" for submission.
 */
export function normalizePhoneToE164(
  value: string,
  countryNameOrCode?: string,
  customCountryCode?: string
): string {
  const result = validatePhoneNumber(value, countryNameOrCode, customCountryCode);
  if (result.e164) return result.e164;

  const trimmed = value.trim();
  const hasPlus = trimmed.startsWith('+');
  const digits = trimmed.replace(/\D/g, '');
  if (hasPlus) return `+${digits}`;

  const callingCode =
    getCountryCallingCodeHint(countryNameOrCode) ??
    (customCountryCode?.trim() || '');
  return callingCode ? `${callingCode}${digits}` : digits;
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
