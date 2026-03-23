'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { formatSlotDisplay, formatDateDisplay, formatDuration, formatPrice } from '@/lib/availability';
import { BUSINESS_TIMEZONE } from '@/lib/constants';
import type { Service } from '@/lib/types';

type Props = {
  service: Service;
  date: string;
  slotIso: string;
};

export default function CustomerForm({ service, date, slotIso }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    dogName: '',
    dogBreed: '',
    notes: '',
  });

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          serviceId: service.id,
          slotIso,
          customerName: form.customerName,
          customerEmail: form.customerEmail,
          customerPhone: form.customerPhone,
          dogName: form.dogName,
          dogBreed: form.dogBreed || undefined,
          notes: form.notes || undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (res.status === 409) {
          setError(data.error + ' Please go back and choose another time.');
        } else {
          setError(data.error ?? 'Something went wrong. Please try again.');
        }
        setLoading(false);
        return;
      }

      router.push(`/book/confirm?ref=${data.bookingRef}`);
    } catch {
      setError('Network error. Please check your connection and try again.');
      setLoading(false);
    }
  }

  const timezone = BUSINESS_TIMEZONE;

  return (
    <div>
      {/* Booking summary */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6 text-sm">
        <div className="font-semibold text-amber-900 mb-1">{service.name}</div>
        <div className="text-amber-700">{formatDateDisplay(date)}</div>
        <div className="text-amber-700">
          {formatSlotDisplay(slotIso, timezone)} &nbsp;·&nbsp; {formatDuration(service.duration)}
        </div>
        <div className="text-amber-700 font-medium mt-1">{formatPrice(service.price_cents)}</div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <fieldset>
          <legend className="text-sm font-semibold text-gray-700 mb-3">Your Information</legend>
          <div className="space-y-3">
            <div>
              <label className="block text-sm text-gray-600 mb-1" htmlFor="customerName">
                Full Name *
              </label>
              <input
                id="customerName"
                name="customerName"
                type="text"
                required
                autoComplete="name"
                value={form.customerName}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1" htmlFor="customerEmail">
                Email *
              </label>
              <input
                id="customerEmail"
                name="customerEmail"
                type="email"
                required
                autoComplete="email"
                value={form.customerEmail}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1" htmlFor="customerPhone">
                Phone Number *
              </label>
              <input
                id="customerPhone"
                name="customerPhone"
                type="tel"
                required
                autoComplete="tel"
                value={form.customerPhone}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
          </div>
        </fieldset>

        <fieldset>
          <legend className="text-sm font-semibold text-gray-700 mb-3">Your Dog</legend>
          <div className="space-y-3">
            <div>
              <label className="block text-sm text-gray-600 mb-1" htmlFor="dogName">
                Dog&apos;s Name *
              </label>
              <input
                id="dogName"
                name="dogName"
                type="text"
                required
                value={form.dogName}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1" htmlFor="dogBreed">
                Breed <span className="text-gray-400">(optional)</span>
              </label>
              <input
                id="dogBreed"
                name="dogBreed"
                type="text"
                value={form.dogBreed}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1" htmlFor="notes">
                Special notes <span className="text-gray-400">(optional)</span>
              </label>
              <textarea
                id="notes"
                name="notes"
                rows={3}
                value={form.notes}
                onChange={handleChange}
                placeholder="Any special care instructions or concerns..."
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 resize-none"
              />
            </div>
          </div>
        </fieldset>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-sm">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-semibold text-base transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {loading ? 'Booking…' : 'Confirm Booking'}
        </button>
      </form>
    </div>
  );
}
