<?php

namespace App\Actions\Booking;

use App\Actions\Care\ReplaceCaregiver;
use App\Enums\BookingStatus;
use App\Enums\PaymentMethod;
use App\Enums\PaymentStatus;
use App\Models\Booking;
use App\Notifications\CareNotice;
use App\Support\Refuse;
use Illuminate\Support\Facades\DB;

/** Simulasi: tidak ada uang yang berpindah dan tidak ada data rekening yang diminta. */
class RecordDemoPayment
{
    public function __construct(private ReplaceCaregiver $replace) {}

    public function __invoke(Booking $booking, PaymentMethod $method): void
    {
        DB::transaction(function () use ($booking, $method): void {
            $cash = $method === PaymentMethod::Cash;
            // Tunai yang belum diterima masih boleh diganti, supaya pemesanan tidak buntu di tahap ini.
            $from = $cash ? [PaymentStatus::Unpaid] : [PaymentStatus::Unpaid, PaymentStatus::CashDue];
            $updated = $booking->payment()->whereIn('status', $from)->update([
                'status' => $cash ? PaymentStatus::CashDue : PaymentStatus::Paid,
                'method' => $method,
                'reference' => 'CC-DEMO-'.(1000 + $booking->id),
                'recorded_at' => now(),
                'paid_at' => $cash ? null : now(),
            ]);

            if ($updated === 0) {
                Refuse::because('payment_already_recorded');
            }

            $booking->caregiver->notice(new CareNotice('payment_recorded', [
                'method' => $method->value, 'seeker' => $booking->seeker_name, 'recipient' => $booking->recipient_name,
            ], $booking));

            // Perawatan yang sudah berjalan atau selesai tidak lagi mengabari siapa pun soal pergantian.
            if (! $cash && $booking->status === BookingStatus::Confirmed) {
                $this->replace->settled($booking->refresh());
            }
        });
    }
}
