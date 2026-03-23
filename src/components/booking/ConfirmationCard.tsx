import type { Appointment } from '@/lib/types';
import { formatSlotDisplay, formatDateDisplay, formatDuration, formatPrice } from '@/lib/availability';
import { BUSINESS_TIMEZONE } from '@/lib/constants';
import Link from 'next/link';

type Props = {
  appointment: Appointment;
};

export default function ConfirmationCard({ appointment }: Props) {
  const timezone = BUSINESS_TIMEZONE;
  const service = appointment.services!;

  return (
    <div className="text-center">
      <div className="text-5xl mb-4">🎉</div>
      <h2 className="text-2xl font-bold text-gray-900 mb-1">You&apos;re booked!</h2>
      <p className="text-gray-500 mb-8">We&apos;ll see {appointment.dog_name} soon.</p>

      <div className="bg-white border-2 border-gray-100 rounded-2xl p-6 text-left mb-6">
        <div className="flex items-center justify-between mb-4 pb-4 border-b border-gray-100">
          <span className="text-sm text-gray-500">Booking Reference</span>
          <span className="font-mono font-bold text-lg tracking-widest text-amber-600">
            {appointment.booking_ref}
          </span>
        </div>

        <dl className="space-y-3 text-sm">
          <div className="flex justify-between">
            <dt className="text-gray-500">Service</dt>
            <dd className="font-medium text-gray-900">{service.name}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-gray-500">Duration</dt>
            <dd className="font-medium text-gray-900">{formatDuration(service.duration)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-gray-500">Price</dt>
            <dd className="font-medium text-gray-900">{formatPrice(service.price_cents)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-gray-500">Date</dt>
            <dd className="font-medium text-gray-900">
              {formatDateDisplay(appointment.starts_at.split('T')[0])}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-gray-500">Time</dt>
            <dd className="font-medium text-gray-900">
              {formatSlotDisplay(appointment.starts_at, timezone)}
            </dd>
          </div>
          <div className="border-t border-gray-100 pt-3 flex justify-between">
            <dt className="text-gray-500">Dog</dt>
            <dd className="font-medium text-gray-900">
              {appointment.dog_name}
              {appointment.dog_breed ? ` (${appointment.dog_breed})` : ''}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-gray-500">Contact</dt>
            <dd className="font-medium text-gray-900">{appointment.customer_name}</dd>
          </div>
        </dl>
      </div>

      <p className="text-xs text-gray-400 mb-6">
        Please save your booking reference or take a screenshot of this page.
        <br />
        To cancel or reschedule, please call us directly.
      </p>

      <Link
        href="/book"
        className="inline-block py-3 px-6 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-semibold text-sm transition-colors"
      >
        Book Another Appointment
      </Link>
    </div>
  );
}
