<?php

namespace App\Enums;

enum BookingStatus: string
{
    case Pending = 'pending';
    case Confirmed = 'confirmed';
    case Active = 'active';
    case Completed = 'completed';
    case Declined = 'declined';
    case Cancelled = 'cancelled';

    /** Chat, pembayaran, dan rencana perawatan terbuka setelah booking diterima. */
    public function isOpen(): bool
    {
        return in_array($this, self::open(), true);
    }

    /** @return list<self> */
    public static function open(): array
    {
        return [self::Confirmed, self::Active, self::Completed];
    }

    /** Aturan yang sama dipakai di resources/js/lib/booking.ts untuk menampilkan tombol. */
    public function canMoveTo(self $next, Role $by): bool
    {
        return $next !== $this && match ($by) {
            Role::Admin => true,
            Role::Seeker => $next === self::Cancelled && in_array($this, [self::Pending, self::Confirmed], true),
            Role::Caregiver => match ($this) {
                self::Pending => in_array($next, [self::Confirmed, self::Declined], true),
                self::Confirmed => $next === self::Active,
                self::Active => $next === self::Completed,
                default => false,
            },
        };
    }
}
