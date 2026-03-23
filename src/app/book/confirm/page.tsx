import { createClient } from '@/lib/supabase/server';
import { notFound } from 'next/navigation';
import ConfirmationCard from '@/components/booking/ConfirmationCard';
import ProgressBar from '@/components/booking/ProgressBar';

export const dynamic = 'force-dynamic';

type Props = {
  searchParams: Promise<{ ref?: string }>;
};

export default async function ConfirmPage({ searchParams }: Props) {
  const { ref } = await searchParams;

  if (!ref) return notFound();

  const supabase = await createClient();
  const { data: appointment } = await supabase
    .from('appointments')
    .select('*, services(*), groomers(*)')
    .eq('booking_ref', ref)
    .single();

  if (!appointment) return notFound();

  return (
    <div>
      <ProgressBar current={5} />
      <ConfirmationCard appointment={appointment} />
    </div>
  );
}
