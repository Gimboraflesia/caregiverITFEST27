<?php

namespace App\Policies;

use App\Enums\BookingStatus;
use App\Enums\Role;
use App\Models\Booking;
use App\Models\Handover;
use App\Models\User;
use Illuminate\Support\Str;

class HandoverPolicy
{
    public function view(User $user, Handover $handover): bool
    {
        if ($handover->created_by === $user->id || $handover->booking->sideOf($user) === Role::Seeker) {
            return true;
        }

        $caregiver = $user->caregiver;

        if ($caregiver === null || $caregiver->suspended_at !== null) {
            return false;
        }

        // Tanpa penerima, catatannya terbuka untuk pendamping lain dari orang yang sama.
        return $handover->to_caregiver_id === null
            ? $this->caresForSamePerson($caregiver->id, $handover->booking)
            : $handover->to_caregiver_id === $caregiver->id;
    }

    public function acknowledge(User $user, Handover $handover): bool
    {
        return $handover->to_caregiver_id !== null
            && $handover->acknowledged_at === null
            && $user->caregiver?->suspended_at === null
            && $handover->to_caregiver_id === $user->caregiver?->id;
    }

    private function caresForSamePerson(int $caregiverId, Booking $booking): bool
    {
        $name = fn (string $value): string => Str::lower(trim($value));

        return Booking::query()
            ->where('caregiver_id', $caregiverId)
            ->where('seeker_id', $booking->seeker_id)
            ->whereIn('status', BookingStatus::open())
            ->pluck('recipient_name')
            ->contains(fn (string $recipient): bool => $name($recipient) === $name($booking->recipient_name));
    }
}
