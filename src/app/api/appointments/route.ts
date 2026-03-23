import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { findFreeGroomer } from '@/lib/availability';
import { addMinutes, parseISO } from 'date-fns';

export const dynamic = 'force-dynamic';

type BookingBody = {
  serviceId: string;
  slotIso: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  dogName: string;
  dogBreed?: string;
  notes?: string;
};

export async function POST(req: NextRequest) {
  let body: BookingBody;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const { serviceId, slotIso, customerName, customerEmail, customerPhone, dogName, dogBreed, notes } = body;

  // Validate required fields
  if (!serviceId || !slotIso || !customerName || !customerEmail || !customerPhone || !dogName) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
  }

  // Validate email format
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
    return NextResponse.json({ error: 'Invalid email address' }, { status: 400 });
  }

  const supabase = await createClient();

  // Fetch service
  const { data: service, error: serviceError } = await supabase
    .from('services')
    .select('id, duration')
    .eq('id', serviceId)
    .eq('active', true)
    .single();

  if (serviceError || !service) {
    return NextResponse.json({ error: 'Service not found' }, { status: 404 });
  }

  const slotStartUtc = parseISO(slotIso);
  const slotEndUtc = addMinutes(slotStartUtc, service.duration);

  // Ensure slot is in the future
  if (slotStartUtc <= new Date()) {
    return NextResponse.json({ error: 'Selected time slot is in the past' }, { status: 400 });
  }

  // Fetch active groomers
  const { data: groomers } = await supabase
    .from('groomers')
    .select('id')
    .eq('active', true);

  if (!groomers || groomers.length === 0) {
    return NextResponse.json({ error: 'No groomers available' }, { status: 503 });
  }

  // Fetch overlapping appointments to check availability
  const { data: existingAppointments } = await supabase
    .from('appointments')
    .select('groomer_id, starts_at, ends_at')
    .neq('status', 'cancelled')
    .lt('starts_at', slotEndUtc.toISOString())
    .gt('ends_at', slotStartUtc.toISOString());

  const groomerId = findFreeGroomer({
    slotStartUtc,
    serviceDuration: service.duration,
    groomers,
    existingAppointments: existingAppointments ?? [],
  });

  if (!groomerId) {
    return NextResponse.json(
      { error: 'That time slot was just taken. Please select another time.' },
      { status: 409 }
    );
  }

  // Insert appointment
  const { data: appointment, error: insertError } = await supabase
    .from('appointments')
    .insert({
      service_id: serviceId,
      groomer_id: groomerId,
      customer_name: customerName.trim(),
      customer_email: customerEmail.trim().toLowerCase(),
      customer_phone: customerPhone.trim(),
      dog_name: dogName.trim(),
      dog_breed: dogBreed?.trim() || null,
      notes: notes?.trim() || null,
      starts_at: slotStartUtc.toISOString(),
      ends_at: slotEndUtc.toISOString(),
      status: 'confirmed',
    })
    .select('booking_ref')
    .single();

  if (insertError) {
    // GIST constraint violation = double booking race condition
    if (insertError.code === '23P01' || insertError.code === '23505') {
      return NextResponse.json(
        { error: 'That time slot was just taken. Please select another time.' },
        { status: 409 }
      );
    }
    console.error('Insert error:', insertError);
    return NextResponse.json({ error: 'Failed to create booking' }, { status: 500 });
  }

  return NextResponse.json({ bookingRef: appointment.booking_ref }, { status: 201 });
}
