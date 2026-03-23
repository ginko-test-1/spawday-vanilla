'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

type Props = {
  serviceId: string;
};

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function isClosedDay(dayOfWeek: number): boolean {
  return dayOfWeek === 0; // Sunday closed
}

function isSaturday(dayOfWeek: number): boolean {
  return dayOfWeek === 6;
}

export default function DatePicker({ serviceId }: Props) {
  const router = useRouter();
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());

  const firstDay = new Date(viewYear, viewMonth, 1);
  const startOffset = firstDay.getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const cells: (number | null)[] = [
    ...Array(startOffset).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  // Pad to full weeks
  while (cells.length % 7 !== 0) cells.push(null);

  function prevMonth() {
    if (viewMonth === 0) {
      setViewYear(viewYear - 1);
      setViewMonth(11);
    } else {
      setViewMonth(viewMonth - 1);
    }
  }

  function nextMonth() {
    if (viewMonth === 11) {
      setViewYear(viewYear + 1);
      setViewMonth(0);
    } else {
      setViewMonth(viewMonth + 1);
    }
  }

  function selectDate(day: number) {
    const date = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    router.push(`/book/time?serviceId=${serviceId}&date=${date}`);
  }

  const maxDate = new Date(today);
  maxDate.setMonth(maxDate.getMonth() + 3); // Allow booking up to 3 months out

  // Don't allow going back before current month
  const canGoPrev =
    viewYear > today.getFullYear() ||
    (viewYear === today.getFullYear() && viewMonth > today.getMonth());

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6 max-w-sm mx-auto">
      {/* Month navigation */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={prevMonth}
          disabled={!canGoPrev}
          className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed"
          aria-label="Previous month"
        >
          ‹
        </button>
        <h2 className="font-semibold text-gray-900">
          {MONTHS[viewMonth]} {viewYear}
        </h2>
        <button
          onClick={nextMonth}
          className="p-2 rounded-lg hover:bg-gray-100"
          aria-label="Next month"
        >
          ›
        </button>
      </div>

      {/* Day headers */}
      <div className="grid grid-cols-7 mb-2">
        {DAYS.map((d) => (
          <div key={d} className="text-center text-xs font-medium text-gray-400 py-1">
            {d}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-1">
        {cells.map((day, i) => {
          if (!day) return <div key={i} />;

          const cellDate = new Date(viewYear, viewMonth, day);
          const dayOfWeek = cellDate.getDay();
          const isPast = cellDate < today;
          const isClosed = isClosedDay(dayOfWeek);
          const isTooFar = cellDate > maxDate;
          const disabled = isPast || isClosed || isTooFar;

          return (
            <button
              key={i}
              onClick={() => !disabled && selectDate(day)}
              disabled={disabled}
              title={isClosed ? 'Closed' : isSaturday(dayOfWeek) ? 'Sat 9–2' : undefined}
              className={`
                aspect-square rounded-lg text-sm font-medium transition-colors
                ${disabled
                  ? 'text-gray-300 cursor-not-allowed'
                  : 'hover:bg-amber-100 hover:text-amber-800 cursor-pointer text-gray-700'
                }
                ${isSaturday(dayOfWeek) && !disabled ? 'text-blue-600' : ''}
              `}
            >
              {day}
            </button>
          );
        })}
      </div>

      <p className="text-xs text-gray-400 mt-4 text-center">
        Mon–Fri 9am–5pm &nbsp;|&nbsp; <span className="text-blue-500">Sat</span> 9am–2pm &nbsp;|&nbsp; Sun closed
      </p>
    </div>
  );
}
