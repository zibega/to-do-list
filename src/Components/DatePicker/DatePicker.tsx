import { useEffect, useRef, useState } from 'react';
import moment from 'moment';
import './DatePicker.css';
import { Button, Input } from '..';
import { CalendarIcon } from '../Icons';

moment.locale('en');

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const MONTHS = moment.localeData('ru').monthsShort();
const DEFAULT_FORMAT = 'YYYY-MM-DD HH:mm:ss';

type ViewMode = 'days' | 'months' | 'years';

const parseDateValue = (val: string, format: string): moment.Moment | null => {
  if (!val.trim()) return null;
  const parsed = moment(val, [format, DEFAULT_FORMAT, 'YYYY-MM-DD', 'MMM D'], true);
  return parsed.isValid() ? parsed : null;
};

export interface DatepickerProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  placeholder?: string;
  error?: string;
  fullWidth?: boolean;
  disabled?: boolean;
  format?: string;
}

export const Datepicker = ({
  value,
  onChange,
  label,
  placeholder = 'Select date',
  error,
  fullWidth = false,
  disabled = false,
  format = DEFAULT_FORMAT,
}: DatepickerProps) => {
  const selectedDate = parseDateValue(value, format);
  const [isOpen, setIsOpen] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>('days');
  const [viewDate, setViewDate] = useState<moment.Moment>(() => selectedDate ?? moment());
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const year = viewDate.year();
  const month = viewDate.month();
  const startYear = Math.floor(year / 12) * 12;
  const yearsRange = Array.from({ length: 12 }, (_, i) => startYear + i);

  const firstDayIndex = (viewDate.clone().startOf('month').day() + 6) % 7;
  const daysInMonth = viewDate.daysInMonth();
  const cells: (number | null)[] = [
    ...Array(firstDayIndex).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const today = moment();
  const monthLabel = viewDate.clone().locale('ru').format('MMMM');

  const handleToggle = () => {
    if (disabled) return;
    if (!isOpen) {
      setViewDate(selectedDate ?? moment());
      setViewMode('days');
    }
    setIsOpen((prev) => !prev);
  };

  const handlePrev = () => {
    if (viewMode === 'days') {
      setViewDate((prev) => prev.clone().subtract(1, 'month'));
    } else if (viewMode === 'months') {
      setViewDate((prev) => prev.clone().subtract(1, 'year'));
    } else {
      setViewDate((prev) => prev.clone().subtract(12, 'year'));
    }
  };

  const handleNext = () => {
    if (viewMode === 'days') {
      setViewDate((prev) => prev.clone().add(1, 'month'));
    } else if (viewMode === 'months') {
      setViewDate((prev) => prev.clone().add(1, 'year'));
    } else {
      setViewDate((prev) => prev.clone().add(12, 'year'));
    }
  };

  const handleSelectDay = (day: number) => {
    const now = moment();
    const picked = viewDate
      .clone()
      .date(day)
      .hour(selectedDate ? selectedDate.hour() : now.hour())
      .minute(selectedDate ? selectedDate.minute() : now.minute())
      .second(selectedDate ? selectedDate.second() : now.second());

    const fullDate = picked.format(format);
    console.log('Selected date:', fullDate);
    onChange(fullDate);
    setIsOpen(false);
  };

  const handleSelectMonth = (monthIndex: number) => {
    setViewDate((prev) => prev.clone().month(monthIndex));
    setViewMode('days');
  };

  const handleSelectYear = (pickedYear: number) => {
    setViewDate((prev) => prev.clone().year(pickedYear));
    setViewMode('days');
  };

  const displayValue = selectedDate ? selectedDate.clone().locale('en').format('MMM D') : value;

  return (
    <div
      ref={containerRef}
      className={`datepicker-container ${fullWidth ? 'datepicker-container--full-width' : ''}`}
    >
      <Input
        readOnly
        disabled={disabled}
        label={label}
        placeholder={placeholder}
        error={error}
        fullWidth={fullWidth}
        value={displayValue}
        rightIcon={
          <span className="datepicker-icon-btn" onClick={handleToggle}>
            <CalendarIcon />
          </span>
        }
        className="datepicker-input-wrapper"
        onClick={handleToggle}
      />

      {isOpen && (
        <div className="datepicker-popup">
          <div className="datepicker-header">
            <Button
              variant="secondary"
              size="sm"
              className="datepicker-nav-btn"
              onClick={handlePrev}
              aria-label="Back"
            >
              ‹
            </Button>

            <div className="datepicker-header-selectors">
              <Button
                variant="secondary"
                size="sm"
                className="datepicker-header-btn"
                onClick={() => setViewMode(viewMode === 'months' ? 'days' : 'months')}
              >
                {monthLabel}
              </Button>

              <Button
                variant="secondary"
                size="sm"
                className="datepicker-header-btn"
                onClick={() => setViewMode(viewMode === 'years' ? 'days' : 'years')}
              >
                {year}
              </Button>
            </div>

            <Button
              variant="secondary"
              size="sm"
              className="datepicker-nav-btn"
              onClick={handleNext}
              aria-label="Continue"
            >
              ›
            </Button>
          </div>

          {viewMode === 'days' && (
            <div className="datepicker-grid">
              {WEEKDAYS.map((day) => (
                <span key={day} className="datepicker-weekday">
                  {day}
                </span>
              ))}

              {cells.map((day, index) => {
                if (!day) return <span key={`empty-${index}`} />;

                const cellDate = viewDate.clone().date(day);
                const isSelected = Boolean(selectedDate && cellDate.isSame(selectedDate, 'day'));
                const isToday = cellDate.isSame(today, 'day');

                const dayClasses = [
                  'datepicker-day-btn',
                  isToday ? 'datepicker-day-btn--today' : '',
                  isSelected ? 'datepicker-day-btn--selected' : '',
                ]
                  .filter(Boolean)
                  .join(' ');

                return (
                  <Button
                    key={day}
                    variant="secondary"
                    size="sm"
                    className={dayClasses}
                    onClick={() => handleSelectDay(day)}
                  >
                    {day}
                  </Button>
                );
              })}
            </div>
          )}

          {viewMode === 'months' && (
            <div className="datepicker-grid datepicker-grid--picker">
              {MONTHS.map((name, index) => (
                <Button
                  key={name}
                  variant="secondary"
                  size="sm"
                  className={`datepicker-picker-btn ${
                    index === month ? 'datepicker-picker-btn--selected' : ''
                  }`}
                  onClick={() => handleSelectMonth(index)}
                >
                  {name}
                </Button>
              ))}
            </div>
          )}

          {viewMode === 'years' && (
            <div className="datepicker-grid datepicker-grid--picker">
              {yearsRange.map((y) => (
                <Button
                  key={y}
                  variant="secondary"
                  size="sm"
                  className={`datepicker-picker-btn ${
                    y === year ? 'datepicker-picker-btn--selected' : ''
                  }`}
                  onClick={() => handleSelectYear(y)}
                >
                  {y}
                </Button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
