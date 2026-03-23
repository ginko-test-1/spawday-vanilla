import { createClient } from '@/lib/supabase/server';
import ServiceCard from '@/components/booking/ServiceCard';
import ProgressBar from '@/components/booking/ProgressBar';

export const dynamic = 'force-dynamic';

export default async function ServicesPage() {
  const supabase = await createClient();
  const { data: services } = await supabase
    .from('services')
    .select('*')
    .eq('active', true)
    .order('sort_order');

  return (
    <div>
      <ProgressBar current={1} />
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Choose a Service</h1>
      <p className="text-gray-500 mb-6">Select the grooming service for your pup.</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {services?.map((service) => (
          <ServiceCard key={service.id} service={service} />
        ))}
      </div>
    </div>
  );
}
