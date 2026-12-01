'use client';

import { useMemo, useState } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import type { Trip } from '@/lib/types';
import { items, money } from '@/lib/types';
import { useRouter } from 'next/navigation';
import { LoaderCircle } from 'lucide-react';

const schema = z.object({
  CustomerName: z.string().min(2, 'Please enter your name.'),
  Email: z.email('Enter a valid email.'),
  Phone: z.string().min(7, 'Enter a valid phone number.').max(20),
  TravelDate: z.string().min(1, 'Choose a departure date.'),
  NumberOfTravellers: z.number().int().min(1).max(30),
  BudgetPerPersonINR: z.number().positive(),
  SpecialRequests: z.string().max(1000),
});

type Fields = z.infer<typeof schema>;

export function BookingForm({ trip }: { trip: Trip }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const dates = useMemo(() => items(trip.AvailableDates), [trip.AvailableDates]);
  const { register, handleSubmit, watch, formState: { errors } } = useForm<Fields>({
    resolver: zodResolver(schema),
    defaultValues: {
      NumberOfTravellers: 1,
      BudgetPerPersonINR: Number(trip.PackagePricePerPersonINR),
      SpecialRequests: '',
    },
  });
  const count = Number(watch('NumberOfTravellers')) || 1;

  const submit: SubmitHandler<Fields> = async (values) => {
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'createBooking', ...values, TripID: trip.TripID }),
      });
      const data = await response.json();
      if (!response.ok || data.success !== true) {
        throw new Error((data as { message?: string }).message || 'The travel service did not confirm your request.');
      }
      const booking = data.booking || data.data || data;
      sessionStorage.setItem('findmytrip-booking', JSON.stringify(booking));
      router.push(`/confirmation/${encodeURIComponent(booking.BookingID || booking.bookingId || 'request')}`);
    } catch (cause: unknown) {
      setError(cause instanceof Error ? cause.message : 'Unable to submit your request.');
    } finally {
      setBusy(false);
    }
  };

  return <form onSubmit={handleSubmit(submit)} className="space-y-5 border border-[var(--line)] bg-white p-6 md:p-8">
    <div className="grid gap-4 sm:grid-cols-2">
      {([['CustomerName', 'Full name', 'text'], ['Email', 'Email address', 'email'], ['Phone', 'Phone number', 'tel']] as const).map(([key, label, type]) => (
        <label key={key} className="block text-xs sm:col-span-1">
          {label}<input className="field mt-2" type={type} {...register(key)} />
          <FieldError text={errors[key]?.message} />
        </label>
      ))}
      <label className="block text-xs">Travel date
        <select className="field mt-2" {...register('TravelDate')}>
          <option value="">Choose a departure</option>
          {dates.map((date, index) => <option key={index} value={date}>{date}</option>)}
        </select>
        <FieldError text={errors.TravelDate?.message} />
      </label>
      <label className="block text-xs">Number of travellers
        <input className="field mt-2" type="number" min={1} max={Number(trip.AvailableSeats) || 30} {...register('NumberOfTravellers', { valueAsNumber: true })} />
        <FieldError text={errors.NumberOfTravellers?.message} />
      </label>
      <label className="block text-xs">Your budget per person (₹)
        <input className="field mt-2" type="number" min={0} {...register('BudgetPerPersonINR', { valueAsNumber: true })} />
        <FieldError text={errors.BudgetPerPersonINR?.message} />
      </label>
    </div>
    <label className="block text-xs">Special requests
      <textarea className="field mt-2 min-h-28" placeholder="Anything that would make this journey yours?" {...register('SpecialRequests')} />
      <FieldError text={errors.SpecialRequests?.message} />
    </label>
    <div className="flex items-center justify-between bg-[var(--ivory)] p-4">
      <div><p className="eyebrow">Estimated package total</p><p className="mt-1 text-xs text-[var(--muted)]">{count} × {money(trip.PackagePricePerPersonINR)} per person</p></div>
      <p className="serif text-2xl text-[var(--green)]">{money(Number(trip.PackagePricePerPersonINR) * count)}</p>
    </div>
    {error && <p role="alert" className="border border-[#ba1a1a]/30 p-3 text-sm text-[#ba1a1a]">{error}</p>}
    <button disabled={busy || dates.length === 0} className="btn w-full">
      {busy ? <><LoaderCircle className="animate-spin" size={16} /> Sending request…</> : 'Send booking request'}
    </button>
    {dates.length === 0 && <p className="text-xs text-[#ba1a1a]">No available departure dates are currently listed.</p>}
  </form>;
}

function FieldError({ text }: { text?: string }) {
  return text ? <span className="mt-1 block text-[11px] text-[#ba1a1a]">{text}</span> : null;
}
