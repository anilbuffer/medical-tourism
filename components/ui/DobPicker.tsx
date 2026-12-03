'use client';

import React, { useState, useRef, useEffect, useMemo } from 'react';
import { DayPicker, type DropdownProps } from 'react-day-picker';
import {
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { subYears, startOfDay } from 'date-fns';
import {
  VALIDATION_LIMITS,
  formatDobInput,
  parseDobDisplay,
  formatDateToDobDisplay,
} from '@/lib/validation';

/* ------------------------------------------------------------------ */
/* Custom Month / Year Dropdown for DayPicker                         */
/* ------------------------------------------------------------------ */

interface CalendarDropdownProps extends DropdownProps {
  variant: 'month' | 'year';
}

function CalendarDropdown({
  variant,
  options = [],
  value,
  onChange,
  disabled,
  'aria-label': ariaLabel,
}: CalendarDropdownProps): React.JSX.Element {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const activeOptionRef = useRef<HTMLButtonElement>(null);

  const selectedOption = options.find((opt) => opt.value === value);
  const displayLabel =
    variant === 'month' && selectedOption
      ? selectedOption.label.slice(0, 3)
      : (selectedOption?.label ?? String(value ?? ''));

  // Close on outside click or Escape (without closing outer calendar/modal)
  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown, true);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [open]);

  // Center the active year in view when the year grid opens
  useEffect(() => {
    if (open && activeOptionRef.current) {
      activeOptionRef.current.scrollIntoView({ block: 'center' });
    }
  }, [open]);

  const handleSelect = (optionValue: number) => {
    if (onChange) {
      const syntheticEvent = {
        target: { value: String(optionValue) },
      } as React.ChangeEvent<HTMLSelectElement>;
      onChange(syntheticEvent);
    }
    setOpen(false);
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={`h-8 px-2.5 rounded-lg border text-xs font-bold inline-flex items-center gap-1 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
          open
            ? 'border-[#0b383e] bg-[#e8f4f2] text-[#0b383e] ring-2 ring-[#0b383e]/10'
            : 'border-gray-200 bg-[#f8fafa] text-[#0b383e] hover:bg-[#e8f4f2] hover:border-[#0b383e]/30'
        }`}
      >
        <span>{displayLabel}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-[#0b383e]/70 transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={ariaLabel}
          className={`absolute top-full mt-1.5 z-[60] rounded-xl border border-[#e1e6e5] bg-white p-2 shadow-xl ${
            variant === 'month'
              ? 'left-0 w-[210px] grid grid-cols-3 gap-1'
              : 'left-1/2 -translate-x-1/2 w-[220px] max-h-56 overflow-y-auto grid grid-cols-3 gap-1'
          }`}
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            const itemText =
              variant === 'month' ? opt.label.slice(0, 3) : opt.label;

            return (
              <button
                key={opt.value}
                ref={isSelected ? activeOptionRef : undefined}
                type="button"
                role="option"
                aria-selected={isSelected}
                disabled={opt.disabled}
                onClick={() => handleSelect(opt.value)}
                className={`py-1.5 px-2 rounded-lg text-xs font-semibold text-center transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed ${
                  isSelected
                    ? 'bg-[#0b383e] text-white font-bold shadow-xs'
                    : 'text-gray-700 hover:bg-[#e8f4f2] hover:text-[#0b383e]'
                }`}
              >
                {itemText}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function MonthsDropdown(props: DropdownProps): React.JSX.Element {
  return <CalendarDropdown {...props} variant="month" />;
}

function YearsDropdown(props: DropdownProps): React.JSX.Element {
  return <CalendarDropdown {...props} variant="year" />;
}

/* ------------------------------------------------------------------ */
/* DOB Picker Component                                               */
/* ------------------------------------------------------------------ */

export interface DobPickerProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  hasError?: boolean;
  errorId?: string;
  disabled?: boolean;
}

export const DobPicker: React.FC<DobPickerProps> = ({
  id,
  value,
  onChange,
  onBlur,
  hasError = false,
  errorId,
  disabled = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const today = useMemo(() => startOfDay(new Date()), []);
  const minDate = useMemo(
    () => startOfDay(subYears(today, VALIDATION_LIMITS.MAX_AGE_YEARS)),
    [today]
  );

  const selectedDate = useMemo(() => {
    const parsed = parseDobDisplay(value);
    if (!parsed) return undefined;
    if (parsed > today || parsed < minDate) return undefined;
    return parsed;
  }, [value, today, minDate]);

  const [displayMonth, setDisplayMonth] = useState<Date>(
    () => selectedDate ?? today
  );

  // Close popover on outside click or Escape key (without closing parent modal)
  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown, true);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [isOpen]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatDobInput(e.target.value, value);
    onChange(formatted);

    const parsed = parseDobDisplay(formatted);
    if (parsed && parsed <= today && parsed >= minDate) {
      setDisplayMonth(parsed);
    }
  };

  const handleToggleCalendar = () => {
    const next = !isOpen;
    if (next) {
      setDisplayMonth(selectedDate ?? today);
    }
    setIsOpen(next);
  };

  const handleDaySelect = (day: Date | undefined) => {
    if (!day) return;
    onChange(formatDateToDobDisplay(day));
    setDisplayMonth(day);
    setIsOpen(false);
    onBlur?.();
  };

  return (
    <div ref={containerRef} className="relative">
      <div className="relative flex items-center">
        <input
          id={id}
          type="text"
          inputMode="numeric"
          autoComplete="bday"
          placeholder="MM-DD-YYYY"
          maxLength={10}
          disabled={disabled}
          value={value}
          onChange={handleInputChange}
          onBlur={onBlur}
          aria-invalid={hasError}
          aria-describedby={hasError && errorId ? errorId : undefined}
          className={`w-full pl-4 pr-11 py-3 rounded-xl border text-sm transition-all outline-none bg-white placeholder:text-gray-400 ${
            hasError
              ? 'border-red-500 focus:ring-2 focus:ring-red-200'
              : 'border-gray-200 focus:border-[#0b383e] focus:ring-2 focus:ring-[#0b383e]/10'
          }`}
        />

        <button
          type="button"
          disabled={disabled}
          onClick={handleToggleCalendar}
          aria-label="Choose date of birth from calendar"
          aria-expanded={isOpen}
          className="absolute right-2.5 p-1.5 rounded-lg text-gray-500 hover:text-[#0b383e] hover:bg-[#e8f4f2] transition-colors cursor-pointer disabled:opacity-50"
        >
          <Calendar className="w-4 h-4" />
        </button>
      </div>

      {isOpen && (
        <div
          role="dialog"
          aria-label="Date of birth calendar"
          className="absolute left-0 top-full mt-2 z-50 rounded-2xl border border-[#e1e6e5] bg-white p-3.5 shadow-xl max-w-[calc(100vw-3rem)]"
        >
          <DayPicker
            mode="single"
            selected={selectedDate}
            onSelect={handleDaySelect}
            month={displayMonth}
            onMonthChange={setDisplayMonth}
            captionLayout="dropdown"
            reverseYears
            navLayout="after"
            startMonth={minDate}
            endMonth={today}
            disabled={{ after: today, before: minDate }}
            noonSafe
            components={{
              MonthsDropdown,
              YearsDropdown,
              Chevron: ({ orientation }) =>
                orientation === 'left' ? (
                  <ChevronLeft className="w-4 h-4" />
                ) : (
                  <ChevronRight className="w-4 h-4" />
                ),
            }}
            classNames={{
              root: 'w-[272px] sm:w-[292px] select-none',
              months: 'relative',
              month: 'relative space-y-2.5',
              month_caption: 'flex items-center justify-between h-8 pr-[72px]',
              dropdowns: 'flex items-center gap-1.5',
              nav: 'absolute top-0 right-0 flex items-center gap-1 h-8',
              button_previous:
                'w-8 h-8 rounded-lg border border-gray-200 bg-white hover:bg-[#e8f4f2] hover:border-[#0b383e]/30 text-[#0b383e] inline-flex items-center justify-center transition-colors cursor-pointer disabled:opacity-35 disabled:pointer-events-none',
              button_next:
                'w-8 h-8 rounded-lg border border-gray-200 bg-white hover:bg-[#e8f4f2] hover:border-[#0b383e]/30 text-[#0b383e] inline-flex items-center justify-center transition-colors cursor-pointer disabled:opacity-35 disabled:pointer-events-none',
              month_grid: 'w-full border-collapse',
              weekdays: 'grid grid-cols-7 mb-1',
              weekday:
                'text-[11px] font-bold uppercase tracking-wider text-gray-400 text-center py-1',
              weeks: 'flex flex-col gap-0.5',
              week: 'grid grid-cols-7',
              day: 'flex items-center justify-center p-0.5',
              day_button:
                'w-9 h-9 rounded-full text-xs font-semibold text-gray-800 inline-flex items-center justify-center transition-colors hover:bg-[#e8f4f2] hover:text-[#0b383e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b383e] cursor-pointer',
              selected:
                '[&>button]:bg-[#0b383e] [&>button]:text-white [&>button]:font-bold [&>button]:hover:bg-[#095458] [&>button]:hover:text-white',
              today:
                '[&:not([data-selected=true])>button]:ring-1 [&:not([data-selected=true])>button]:ring-[#0b383e]/40 [&:not([data-selected=true])>button]:text-[#0b383e] [&:not([data-selected=true])>button]:font-bold',
              outside: 'opacity-35',
              disabled: 'opacity-30 pointer-events-none',
              hidden: 'invisible',
            }}
          />

          <div className="mt-2.5 pt-2.5 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-500">
            <span>Format: MM-DD-YYYY</span>
            {value && (
              <button
                type="button"
                onClick={() => {
                  onChange('');
                  setIsOpen(false);
                }}
                className="font-semibold text-[#0b383e] hover:underline cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default DobPicker;
