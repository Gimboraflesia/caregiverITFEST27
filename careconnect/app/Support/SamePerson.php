<?php

namespace App\Support;

use App\Enums\BookingStatus;
use App\Models\Booking;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Str;

/**
 * Pemesanan satu keluarga untuk orang yang sama, dikenali dari namanya dan urut dari yang dibuat
 * paling awal. Pendamping berikutnya adalah yang dipesan sesudahnya, saat pemesanan lama masih
 * berjalan ataupun sudah selesai.
 */
class SamePerson
{
    /**
     * Yang ditolak atau dibatalkan tidak ikut.
     *
     * @return Collection<int, Booking>
     */
    public static function bookings(Booking $booking): Collection
    {
        $name = fn (Booking $b): string => Str::lower(trim($b->recipient_name));

        return Booking::query()->where('seeker_id', $booking->seeker_id)
            ->whereNotIn('status', [BookingStatus::Declined, BookingStatus::Cancelled])
            ->with(['caregiver', 'payment'])->orderBy('id')->get()
            ->filter(fn (Booking $b): bool => $name($b) === $name($booking))->values();
    }

    /**
     * Perawatan yang sudah terbuka sebelum pemesanan ini dibuat.
     *
     * @return Collection<int, Booking>
     */
    public static function before(Booking $booking): Collection
    {
        return self::bookings($booking)->filter(fn (Booking $b): bool => $b->id < $booking->id && $b->careIsOpen())->values();
    }

    /** Pendamping yang digantikan oleh pemesanan ini. Kosong kalau pendampingnya tetap sama. */
    public static function replaced(Booking $booking): ?Booking
    {
        $last = self::before($booking)->last();

        return $last?->caregiver_id === $booking->caregiver_id ? null : $last;
    }

    /** Pemesanan pendamping ini untuk orang yang sama, sejak pemesanan yang dimaksud. Ini yang membuka catatannya. */
    public static function since(Booking $booking, int $caregiverId): ?Booking
    {
        return self::bookings($booking)->last(fn (Booking $b): bool => $b->caregiver_id === $caregiverId && $b->id >= $booking->id);
    }
}
