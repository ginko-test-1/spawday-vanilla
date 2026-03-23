import { createClient } from '@/lib/supabase/server';
import { formatSlotDisplay, formatDuration } from '@/lib/availability';
import { BUSINESS_TIMEZONE } from '@/lib/constants';
import LogoutButton from '@/components/admin/LogoutButton';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const supabase = await createClient();
  const timezone = BUSINESS_TIMEZONE;

  // Fetch today's appointments in UTC range
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
  const todayEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).toISOString();

  const { data: appointments } = await supabase
    .from('appointments')
    .select('*, services(*), groomers(*)')
    .gte('starts_at', todayStart)
    .lt('starts_at', todayEnd)
    .order('starts_at');

  const today = now.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    timeZone: timezone,
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Today&apos;s Schedule</h1>
          <p className="text-gray-500 text-sm mt-1">{today}</p>
        </div>
        <LogoutButton />
      </div>

      {!appointments || appointments.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-4xl mb-3">📅</p>
          <p className="text-lg">No appointments today.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-3 font-semibold text-gray-600">Time</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600">Service</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600">Dog</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600">Customer</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600">Phone</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600">Groomer</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {appointments.map((appt) => (
                <tr key={appt.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900 whitespace-nowrap">
                    {formatSlotDisplay(appt.starts_at, timezone)}
                    <span className="text-gray-400 font-normal ml-1">
                      ({formatDuration(appt.services?.duration ?? 0)})
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-700">{appt.services?.name}</td>
                  <td className="px-4 py-3 text-gray-700">
                    {appt.dog_name}
                    {appt.dog_breed && <span className="text-gray-400 ml-1">({appt.dog_breed})</span>}
                  </td>
                  <td className="px-4 py-3 text-gray-700">{appt.customer_name}</td>
                  <td className="px-4 py-3 text-gray-700">{appt.customer_phone}</td>
                  <td className="px-4 py-3 text-gray-700">{appt.groomers?.name}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${
                        appt.status === 'confirmed'
                          ? 'bg-green-100 text-green-700'
                          : appt.status === 'completed'
                          ? 'bg-gray-100 text-gray-600'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {appt.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="text-xs text-gray-400 mt-4 text-center">
        {appointments?.length ?? 0} appointment{appointments?.length !== 1 ? 's' : ''} today &nbsp;·&nbsp;
        <a href="/book" className="underline hover:text-gray-600">Customer booking page</a>
      </p>
    </div>
  );
}
