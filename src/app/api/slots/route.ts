import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { computeAvailableSlots, formatSlotDisplay } from '@/lib/availability';
import { BUSINESS_TIMEZONE } from '@/lib/constants';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const serviceId = searchParams.get('serviceId');
  const date = searchParams.get('date');

  if (!serviceId || !date) {
    return NextResponse.json({ error: 'serviceId and date are required' }, { status: 400 });
  }

  // Validate date format
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json({ error: 'Invalid date format' }, { status: 400 });
  }

  const supabase = await createClient();

  // Fetch service duration
  const { data: service, error: serviceError } = await supabase
    .from('services')
    .select('duration')
    .eq('id', serviceId)
    .eq('active', true)
    .single();

  if (serviceError || !service) {
    return NextResponse.json({ error: 'Service not found' }, { status: 404 });
  }

  // Determine day of week (0=Sun..6=Sat)
  const [year, month, day] = date.split('-').map(Number);
  const localDate = new Date(year, month - 1, day);
  const dayOfWeek = localDate.getDay();

  // Fetch business hours for this day
  const { data: hours, error: hoursError } = await supabase
    .from('business_hours')
    .select('open_time, close_time, is_closed')
    .eq('day_of_week', dayOfWeek)
    .single();

  if (hoursError || !hours) {
    return NextResponse.json({ slots: [] });
  }

  if (hours.is_closed) {
    return NextResponse.json({ slots: [] });
  }

  // Fetch active groomers
  const { data: groomers, error: groomersError } = await supabase
    .from('groomers')
    .select('id')
    .eq('active', true);

  if (groomersError || !groomers || groomers.length === 0) {
    return NextResponse.json({ slots: [] });
  }

  // Fetch appointments for the day (with a window to catch overlaps)
  const dayStart = new Date(Date.UTC(year, month - 1, day) - 24 * 60 * 60 * 1000).toISOString();
  const dayEnd = new Date(Date.UTC(year, month - 1, day) + 2 * 24 * 60 * 60 * 1000).toISOString();

  const { data: appointments, error: apptError } = await supabase
    .from('appointments')
    .select('groomer_id, starts_at, ends_at')
    .neq('status', 'cancelled')
    .gte('ends_at', dayStart)
    .lte('starts_at', dayEnd);

  if (apptError) {
    return NextResponse.json({ error: 'Failed to fetch appointments' }, { status: 500 });
  }

  const timezone = BUSINESS_TIMEZONE;

  const availableIso = computeAvailableSlots({
    date,
    serviceDuration: service.duration,
    groomers,
    hours,
    existingAppointments: appointments ?? [],
    timezone,
  });

  const slots = availableIso.map((iso) => ({
    iso,
    display: formatSlotDisplay(iso, timezone),
  }));

  return NextResponse.json({ slots });
}
