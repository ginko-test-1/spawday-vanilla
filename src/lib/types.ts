export type Service = {
  id: string;
  name: string;
  duration: number; // minutes
  price_cents: number;
  sort_order: number;
};

export type Groomer = {
  id: string;
  name: string;
};

export type BusinessHours = {
  day_of_week: number;
  open_time: string | null;
  close_time: string | null;
  is_closed: boolean;
};

export type Appointment = {
  id: string;
  booking_ref: string;
  service_id: string;
  groomer_id: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  dog_name: string;
  dog_breed: string | null;
  notes: string | null;
  starts_at: string;
  ends_at: string;
  status: 'confirmed' | 'cancelled' | 'completed';
  created_at: string;
  services?: Service;
  groomers?: Groomer;
};

export type SlotTime = {
  iso: string;
  display: string;
};

export type BookingDraft = {
  serviceId: string;
  date: string;
  slotIso: string;
};
