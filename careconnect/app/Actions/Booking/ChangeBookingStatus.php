<?php

namespace App\Actions\Booking;

use App\Enums\BookingStatus;
use App\Enums\PaymentStatus;
use App\Enums\Role;
use App\Models\Booking;
use App\Models\User;
use App\Notifications\CareNotice;
use App\Support\Refuse;
use Illuminate\Support\Facades\DB;

class ChangeBookingStatus
{
    public function __invoke(User $actor, Booking $booking, BookingStatus $next, string $note = ''): void
    {
        DB::transaction(function () use ($actor, $booking, $next, $note): void {
            $booking = Booking::query()->lockForUpdate()->findOrFail($booking->id);
            $side = $actor->isAdmin() ? Role::Admin : $booking->sideOf($actor);

            if ($side === null || ! $booking->status->canMoveTo($next, $side)) {
                Refuse::because('transition_not_allowed');
            }

            if ($booking->status->startsCare($next) && $booking->payment->status !== PaymentStatus::Paid) {
                Refuse::because('payment_required');
            }

            $booking->update(['status' => $next]);
            $booking->log($next, $actor->name, $note);
            $notice = new CareNotice('booking_status', ['status' => $next->value, 'actor' => $actor->name, 'recipient' => $booking->recipient_name], $booking);

            if ($side !== Role::Seeker) {
                $booking->seeker->notify($notice);
            }
            if ($side !== Role::Caregiver) {
                $booking->caregiver->notice($notice);
            }
        });
    }
}
