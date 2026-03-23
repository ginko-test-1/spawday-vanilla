import { createClient } from '@/lib/supabase/server';
import { notFound } from 'next/navigation';
import TimeSlotGrid from '@/components/booking/TimeSlotGrid';
import ProgressBar from '@/components/booking/ProgressBar';
import Link from 'next/link';
import { formatDateDisplay, formatDuration, formatPrice } from '@/lib/availability';

export const dynamic = 'force-dynamic';

type Props = {
  searchParams: Promise<{ serviceId?: string; date?: string }>;
};

export default async function TimePage({ searchParams }: Props) {
  const { serviceId, date } = await searchParams;

  if (!serviceId || !date) return notFound();

  const supabase = await createClient();
  const { data: service } = await supabase
    .from('services')
    .select('*')
    .eq('id', serviceId)
    .eq('active', true)
    .single();

  if (!service) return notFound();

  return (
    <div>
      <ProgressBar current={3} />
      <div className="flex items-center gap-3 mb-6">
        <Link href={`/book/date?serviceId=${serviceId}`} className="text-gray-400 hover:text-gray-600 text-sm">
          ← Back
        </Link>
      </div>
      <h1 className="text-2xl font-bold text-gray-900 mb-1">Pick a Time</h1>
      <p className="text-gray-500 mb-1">
        {service.name} · {formatDuration(service.duration)} · {formatPrice(service.price_cents)}
      </p>
      <p className="text-gray-400 text-sm mb-6">{formatDateDisplay(date)}</p>
      <TimeSlotGrid serviceId={serviceId} date={date} />
    </div>
  );
}
