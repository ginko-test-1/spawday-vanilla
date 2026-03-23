import { fromZonedTime } from 'date-fns-tz';
import { addMinutes, isAfter, isBefore, parseISO } from 'date-fns';
import { SLOT_INTERVAL_MINUTES } from './constants';

export type AppointmentSlot = {
  groomer_id: string;
  starts_at: string; // ISO timestamptz
  ends_at: string;   // ISO timestamptz
};

export type BusinessHoursInput = {
  open_time: string | null;  // "09:00"
  close_time: string | null; // "17:00"
  is_closed: boolean;
};

export type GroomerInput = { id: string };

function parseTimeToMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

/**
 * Computes available slot start times for a given date and service duration.
 * All time math is done in the business timezone.
 * Returns an array of ISO timestamps (UTC) representing available slot starts.
 */
export function computeAvailableSlots(params: {
  date: string;                         // "YYYY-MM-DD"
  serviceDuration: number;              // minutes
  groomers: GroomerInput[];
  hours: BusinessHoursInput;
  existingAppointments: AppointmentSlot[];
  timezone: string;
  nowUtc?: Date;                        // injectable for testing
}): string[] {
  const { date, serviceDuration, groomers, hours, existingAppointments, timezone } = params;
  const nowUtc = params.nowUtc ?? new Date();

  if (hours.is_closed || !hours.open_time || !hours.close_time) {
    return [];
  }

  const openMinutes = parseTimeToMinutes(hours.open_time);
  const closeMinutes = parseTimeToMinutes(hours.close_time);

  // Generate candidate slot start times (as minutes from midnight in local tz)
  const candidates: number[] = [];
  for (
    let m = openMinutes;
    m + serviceDuration <= closeMinutes;
    m += SLOT_INTERVAL_MINUTES
  ) {
    candidates.push(m);
  }

  const available: string[] = [];

  for (const startMinutes of candidates) {
    const endMinutes = startMinutes + serviceDuration;

    // Build UTC timestamps for this slot
    const [year, month, day] = date.split('-').map(Number);
    const slotStartLocal = new Date(year, month - 1, day, Math.floor(startMinutes / 60), startMinutes % 60);
    const slotEndLocal = new Date(year, month - 1, day, Math.floor(endMinutes / 60), endMinutes % 60);

    // Convert to UTC using the business timezone
    const slotStartUtc = fromZonedTime(slotStartLocal, timezone);
    const slotEndUtc = fromZonedTime(slotEndLocal, timezone);

    // Skip slots in the past
    if (!isAfter(slotStartUtc, nowUtc)) {
      continue;
    }

    // Check if at least one groomer is free
    const anyFree = groomers.some((groomer) => {
      const conflicts = existingAppointments.filter((appt) => {
        if (appt.groomer_id !== groomer.id) return false;
        const apptStart = parseISO(appt.starts_at);
        const apptEnd = parseISO(appt.ends_at);
        // Overlap: apptStart < slotEnd AND apptEnd > slotStart
        return isBefore(apptStart, slotEndUtc) && isAfter(apptEnd, slotStartUtc);
      });
      return conflicts.length === 0;
    });

    if (anyFree) {
      available.push(slotStartUtc.toISOString());
    }
  }

  return available;
}

/**
 * Given a slot start time, finds the first free groomer.
 * Returns null if none available (slot was taken since last check).
 */
export function findFreeGroomer(params: {
  slotStartUtc: Date;
  serviceDuration: number;
  groomers: GroomerInput[];
  existingAppointments: AppointmentSlot[];
}): string | null {
  const { slotStartUtc, serviceDuration, groomers, existingAppointments } = params;
  const slotEndUtc = addMinutes(slotStartUtc, serviceDuration);

  for (const groomer of groomers) {
    const conflicts = existingAppointments.filter((appt) => {
      if (appt.groomer_id !== groomer.id) return false;
      const apptStart = parseISO(appt.starts_at);
      const apptEnd = parseISO(appt.ends_at);
      return isBefore(apptStart, slotEndUtc) && isAfter(apptEnd, slotStartUtc);
    });
    if (conflicts.length === 0) {
      return groomer.id;
    }
  }

  return null;
}

/**
 * Format an ISO timestamp for display in a given timezone.
 */
export function formatSlotDisplay(isoUtc: string, timezone: string): string {
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone: timezone,
  }).format(new Date(isoUtc));
}

export function formatDateDisplay(dateStr: string): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  const d = new Date(year, month - 1, day);
  return d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h} hr` : `${h} hr ${m} min`;
}

export function formatPrice(cents: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(cents / 100);
}
