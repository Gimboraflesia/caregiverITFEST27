<?php

namespace App\Support;

use App\Enums\BookingStatus;
use App\Enums\Role;
use App\Models\Booking;
use App\Models\User;
use Illuminate\Support\Facades\Gate;

/** Data pemesanan untuk tampilan. */
class BookingView
{
    /** @return array<string, mixed> */
    public static function summary(Booking $booking): array
    {
        return [
            ...$booking->only(['id', 'code', 'seeker_name', 'recipient_name', 'category_id', 'start_date', 'days', 'shift', 'start_time', 'hours', 'weeks', 'area_id', 'est_cost', 'status', 'created_at']),
            'start_date' => $booking->start_date->toDateString(),
            'payment_status' => $booking->payment->status,
            'caregiver' => [
                ...$booking->caregiver->only(['id', 'display_name', 'photo_url']),
                'has_account' => $booking->caregiver->user_id !== null,
            ],
        ];
    }

    /** @return array<string, mixed> */
    public static function detail(Booking $booking, User $user): array
    {
        $gate = Gate::forUser($user);

        return [
            ...self::summary($booking),
            ...$booking->only(['seeker_phone', 'address', 'notes', 'rate', 'recipient_age', 'needs', 'recovery_other']),
            'payment' => $booking->payment->only(['status', 'method', 'reference', 'paid_at']),
            'events' => $booking->events()->latest('id')->get(['id', 'status', 'actor_name', 'note', 'created_at']),
            // Hanya untuk pendamping, sebagai syarat menyelesaikan perawatan.
            'visits' => $booking->status === BookingStatus::Active && $booking->sideOf($user) === Role::Caregiver
                ? ['total' => count($booking->visitDates()), ...$booking->visitsWithoutReport()] : null,
            'can' => [
                'message' => $gate->allows('message', $booking),
                'pay' => $gate->allows('pay', $booking),
                'confirmCash' => $gate->allows('confirmCash', $booking),
                'readCare' => $gate->allows('readCare', $booking) && $booking->careIsOpen(),
                'previewCare' => $gate->allows('previewCare', $booking),
                'giveFeedback' => $gate->allows('giveFeedback', $booking) && $booking->feedback()->doesntExist(),
            ],
        ];
    }
}
