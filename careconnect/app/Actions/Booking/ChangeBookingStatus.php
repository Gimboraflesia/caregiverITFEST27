<?php

namespace App\Actions\Booking;

use App\Actions\Care\ReplaceCaregiver;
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
    public function __construct(private ReplaceCaregiver $replace) {}

    public function __invoke(User $actor, Booking $booking, BookingStatus $next, string $note = '', bool $early = false): void
    {
        DB::transaction(function () use ($actor, $booking, $next, $note, $early): void {
            $booking = Booking::query()->lockForUpdate()->findOrFail($booking->id);
            $side = $actor->isAdmin() ? Role::Admin : $booking->sideOf($actor);

            if ($side === null || ! $booking->status->canMoveTo($next, $side)) {
                Refuse::because('transition_not_allowed');
            }

            if ($booking->status->startsCare($next) && $booking->payment->status !== PaymentStatus::Paid) {
                Refuse::because('payment_required');
            }

            // Pendamping baru bisa menyelesaikan setelah tiap kunjungan dilaporkan. Kalau berhenti lebih awal,
            // yang boleh kosong hanya kunjungan yang belum terjadi.
            if ($side === Role::Caregiver && $next === BookingStatus::Completed) {
                $missing = $booking->visitsWithoutReport();
                if ($missing['past'] !== [] || ($missing['ahead'] !== [] && ! $early)) {
                    Refuse::because('reports_missing');
                }
            }

            // Dibaca sebelum statusnya berubah, selagi pemesanan ini masih dihitung sebagai pengganti.
            if ($next === BookingStatus::Cancelled && $booking->status === BookingStatus::Confirmed && $booking->careIsOpen()) {
                $this->replace->cancelled($booking);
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
