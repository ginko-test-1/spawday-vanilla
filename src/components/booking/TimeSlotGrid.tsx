'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

type Slot = { iso: string; display: string };

type Props = {
  serviceId: string;
  date: string;
};

export default function TimeSlotGrid({ serviceId, date }: Props) {
  const router = useRouter();
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    fetch(`/api/slots?serviceId=${serviceId}&date=${date}`)
      .then((r) => r.json())
      .then((data) => {
        setSlots(data.slots ?? []);
        setLoading(false);
      })
      .catch(() => {
        setError('Failed to load available times. Please try again.');
        setLoading(false);
      });
  }, [serviceId, date]);

  if (loading) {
    return (
      <div className="grid grid-cols-3 gap-3">
        {Array.from({ length: 9 }).map((_, i) => (
          <div key={i} className="h-12 rounded-xl bg-gray-100 animate-pulse" />
        ))}
      </div>
    );
  }

  if (error) {
    return <p className="text-red-500 text-center py-8">{error}</p>;
  }

  if (slots.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 text-lg">No available times on this date.</p>
        <p className="text-gray-400 text-sm mt-2">Please go back and choose a different day.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-3 gap-3">
      {slots.map((slot) => (
        <button
          key={slot.iso}
          onClick={() =>
            router.push(
              `/book/details?serviceId=${serviceId}&date=${date}&slot=${encodeURIComponent(slot.iso)}`
            )
          }
          className="py-3 px-2 rounded-xl border-2 border-gray-200 text-sm font-medium text-gray-700 hover:border-amber-400 hover:bg-amber-50 hover:text-amber-800 transition-all focus:outline-none focus:ring-2 focus:ring-amber-500"
        >
          {slot.display}
        </button>
      ))}
    </div>
  );
}
