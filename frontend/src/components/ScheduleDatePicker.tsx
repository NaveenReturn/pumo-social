import { useState, useRef, useEffect } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Clock, Globe } from 'lucide-react';
import { HintAbbr } from './HintAbbr';

interface ScheduleDatePickerProps {
  /** ISO-like local string "YYYY-MM-DDTHH:mm" or ISO string */
  value: string;
  onChange: (nextLocalValue: string) => void;
  timezone?: string;
  onTimezoneChange?: (tz: string) => void;
  label?: string;
}

const TIMEZONES = [
  'Asia/Kolkata',
  'UTC',
  'America/New_York',
  'America/Los_Angeles',
  'Europe/London',
  'Asia/Dubai',
  'Asia/Singapore',
];

function toLocalInputValue(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function parseValue(val: string): Date {
  const d = val ? new Date(val) : new Date(Date.now() + 24 * 3600 * 1000);
  return Number.isNaN(d.getTime()) ? new Date(Date.now() + 24 * 3600 * 1000) : d;
}

export function ScheduleDatePicker({
  value,
  onChange,
  timezone = 'Asia/Kolkata',
  onTimezoneChange,
  label = 'Schedule Date & Time',
}: ScheduleDatePickerProps) {
  const selected = parseValue(value);
  const [open, setOpen] = useState(false);
  const [viewYear, setViewYear] = useState(selected.getFullYear());
  const [viewMonth, setViewMonth] = useState(selected.getMonth());
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [open]);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const cells = Array.from(
    { length: Math.ceil((firstDayOfMonth + daysInMonth) / 7) * 7 },
    (_, i) => {
      const day = i - firstDayOfMonth + 1;
      if (day < 1 || day > daysInMonth) return null;
      return new Date(viewYear, viewMonth, day);
    }
  );

  const hours24 = selected.getHours();
  const isPM = hours24 >= 12;
  const hour12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  const minutes = selected.getMinutes();

  function updateDate(next: Date) {
    onChange(toLocalInputValue(next));
  }

  function selectDay(dayDate: Date) {
    const next = new Date(selected);
    next.setFullYear(dayDate.getFullYear(), dayDate.getMonth(), dayDate.getDate());
    updateDate(next);
  }

  function setHour12(h: number, pm: boolean) {
    const next = new Date(selected);
    let h24 = h % 12;
    if (pm) h24 += 12;
    next.setHours(h24);
    updateDate(next);
  }

  function setMinute(m: number) {
    const next = new Date(selected);
    next.setMinutes(m);
    updateDate(next);
  }

  function applyPreset(preset: '1h' | 'tomorrow10' | 'nextMon9') {
    const next = new Date();
    if (preset === '1h') {
      next.setHours(next.getHours() + 1, Math.ceil(next.getMinutes() / 15) * 15, 0, 0);
    } else if (preset === 'tomorrow10') {
      next.setDate(next.getDate() + 1);
      next.setHours(10, 0, 0, 0);
    } else {
      const daysUntilMon = ((8 - next.getDay()) % 7) || 7;
      next.setDate(next.getDate() + daysUntilMon);
      next.setHours(9, 0, 0, 0);
    }
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
    updateDate(next);
  }

  function shiftMonth(delta: number) {
    const d = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
  }

  const formattedDisplay = selected.toLocaleString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

  return (
    <div ref={containerRef} className="relative">
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <label className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
          <CalendarIcon className="h-4 w-4 text-indigo-600" />
          {label}
        </label>
        <span className="text-[11px] font-medium text-slate-400">{timezone}</span>
      </div>

      {/* Trigger Input */}
      <HintAbbr
        title="Click to open the interactive calendar DatePicker & time selector for scheduling"
        className="block w-full"
      >
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-left text-xs font-semibold text-slate-800 transition hover:border-indigo-400 hover:bg-white focus:border-indigo-500 focus:outline-none"
        >
          <span className="flex items-center gap-2">
            <CalendarIcon className="h-4 w-4 text-indigo-600" />
            <span>{formattedDisplay}</span>
          </span>
          <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[10.5px] font-bold text-indigo-700">
            Pick Date
          </span>
        </button>
      </HintAbbr>

      {/* DatePicker Popover */}
      {open && (
        <div className="absolute left-0 z-40 mt-2 w-80 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl sm:w-[340px]">
          {/* Quick Presets */}
          <div className="mb-3 flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => applyPreset('1h')}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
            >
              +1 Hour
            </button>
            <button
              type="button"
              onClick={() => applyPreset('tomorrow10')}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
            >
              Tomorrow 10 AM
            </button>
            <button
              type="button"
              onClick={() => applyPreset('nextMon9')}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
            >
              Next Mon 9 AM
            </button>
          </div>

          {/* Month Header */}
          <div className="mb-2 flex items-center justify-between">
            <button
              type="button"
              onClick={() => shiftMonth(-1)}
              className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-xs font-bold text-slate-900">
              {new Date(viewYear, viewMonth, 1).toLocaleString('en-US', {
                month: 'long',
                year: 'numeric',
              })}
            </span>
            <button
              type="button"
              onClick={() => shiftMonth(1)}
              className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {/* Weekday Labels */}
          <div className="mb-1 grid grid-cols-7 text-center text-[10.5px] font-bold uppercase text-slate-400">
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
              <div key={d} className="py-1">
                {d}
              </div>
            ))}
          </div>

          {/* Day Grid */}
          <div className="grid grid-cols-7 gap-1">
            {cells.map((cell, idx) => {
              if (!cell) return <div key={`e-${idx}`} />;
              const isPast = cell < today;
              const isSelected =
                cell.getFullYear() === selected.getFullYear() &&
                cell.getMonth() === selected.getMonth() &&
                cell.getDate() === selected.getDate();
              const isToday = cell.getTime() === today.getTime();

              return (
                <button
                  key={cell.toISOString()}
                  type="button"
                  disabled={isPast}
                  onClick={() => selectDay(cell)}
                  className={`flex h-8 w-full items-center justify-center rounded-lg text-xs font-semibold transition ${
                    isSelected
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : isPast
                        ? 'cursor-not-allowed text-slate-300'
                        : isToday
                          ? 'border border-indigo-300 bg-indigo-50 text-indigo-700'
                          : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {cell.getDate()}
                </button>
              );
            })}
          </div>

          {/* Time Picker Row */}
          <div className="mt-3.5 border-t border-slate-100 pt-3">
            <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold text-slate-600">
              <Clock className="h-3.5 w-3.5 text-indigo-600" /> Publishing Time
            </div>
            <div className="flex items-center gap-2">
              <select
                value={hour12}
                onChange={(e) => setHour12(Number(e.target.value), isPM)}
                className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-xs font-semibold text-slate-800"
              >
                {Array.from({ length: 12 }, (_, i) => i + 1).map((h) => (
                  <option key={h} value={h}>
                    {String(h).padStart(2, '0')}
                  </option>
                ))}
              </select>
              <span className="font-bold text-slate-400">:</span>
              <select
                value={minutes - (minutes % 5)}
                onChange={(e) => setMinute(Number(e.target.value))}
                className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-xs font-semibold text-slate-800"
              >
                {Array.from({ length: 12 }, (_, i) => i * 5).map((m) => (
                  <option key={m} value={m}>
                    {String(m).padStart(2, '0')}
                  </option>
                ))}
              </select>
              <div className="flex overflow-hidden rounded-lg border border-slate-200">
                <button
                  type="button"
                  onClick={() => setHour12(hour12, false)}
                  className={`px-2.5 py-1.5 text-xs font-bold ${
                    !isPM ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600'
                  }`}
                >
                  AM
                </button>
                <button
                  type="button"
                  onClick={() => setHour12(hour12, true)}
                  className={`px-2.5 py-1.5 text-xs font-bold ${
                    isPM ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600'
                  }`}
                >
                  PM
                </button>
              </div>
            </div>
          </div>

          {/* Optional Timezone Selector */}
          {onTimezoneChange && (
            <div className="mt-3 flex items-center gap-2 border-t border-slate-100 pt-2.5">
              <Globe className="h-3.5 w-3.5 text-slate-400" />
              <select
                value={timezone}
                onChange={(e) => onTimezoneChange(e.target.value)}
                className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11.5px] font-medium text-slate-700"
              >
                {TIMEZONES.map((tz) => (
                  <option key={tz} value={tz}>
                    {tz}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="mt-3 flex justify-end">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
