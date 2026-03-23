import { createClient } from '@/lib/supabase/server';
import { notFound } from 'next/navigation';
import DatePicker from '@/components/booking/DatePicker';
import ProgressBar from '@/components/booking/ProgressBar';
import Link from 'next/link';
import { formatDuration, formatPrice } from '@/lib/availability';

export const dynamic = 'force-dynamic';

type Props = {
  searchParams: Promise<{ serviceId?: string }>;
};

export default async function DatePage({ searchParams }: Props) {
  const { serviceId } = await searchParams;

  if (!serviceId) return notFound();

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
      <ProgressBar current={2} />
      <div className="flex items-center gap-3 mb-6">
        <Link href="/book" className="text-gray-400 hover:text-gray-600 text-sm">← Back</Link>
      </div>
      <h1 className="text-2xl font-bold text-gray-900 mb-1">Pick a Date</h1>
      <p className="text-gray-500 mb-2">
        {service.name} · {formatDuration(service.duration)} · {formatPrice(service.price_cents)}
      </p>
      <p className="text-gray-400 text-sm mb-6">Select a day to see available times.</p>
      <DatePicker serviceId={serviceId} />
    </div>
  );
}
