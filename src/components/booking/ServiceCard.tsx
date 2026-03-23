'use client';

import { Service } from '@/lib/types';
import { formatDuration, formatPrice } from '@/lib/availability';
import { useRouter } from 'next/navigation';

const SERVICE_ICONS: Record<string, string> = {
  'Nail Trim': '✂️',
  'Bath & Brush': '🛁',
  'Full Groom': '⭐',
  'Puppy Groom': '🐾',
};

export default function ServiceCard({ service }: { service: Service }) {
  const router = useRouter();

  return (
    <button
      onClick={() => router.push(`/book/date?serviceId=${service.id}`)}
      className="group w-full text-left bg-white border-2 border-gray-200 rounded-2xl p-6 hover:border-amber-400 hover:shadow-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-2"
    >
      <div className="text-3xl mb-3">{SERVICE_ICONS[service.name] ?? '🐕'}</div>
      <h3 className="text-lg font-bold text-gray-900 group-hover:text-amber-700 transition-colors">
        {service.name}
      </h3>
      <p className="text-gray-500 text-sm mt-1">{formatDuration(service.duration)}</p>
      <p className="text-amber-600 font-semibold text-lg mt-3">{formatPrice(service.price_cents)}</p>
    </button>
  );
}
