import { createClient } from '@/lib/supabase/server';
import { notFound } from 'next/navigation';
import CustomerForm from '@/components/booking/CustomerForm';
import ProgressBar from '@/components/booking/ProgressBar';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

type Props = {
  searchParams: Promise<{ serviceId?: string; date?: string; slot?: string }>;
};

export default async function DetailsPage({ searchParams }: Props) {
  const { serviceId, date, slot } = await searchParams;

  if (!serviceId || !date || !slot) return notFound();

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
      <ProgressBar current={4} />
      <div className="flex items-center gap-3 mb-6">
        <Link
          href={`/book/time?serviceId=${serviceId}&date=${date}`}
          className="text-gray-400 hover:text-gray-600 text-sm"
        >
          ← Back
        </Link>
      </div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Your Details</h1>
      <CustomerForm service={service} date={date} slotIso={decodeURIComponent(slot)} />
    </div>
  );
}
