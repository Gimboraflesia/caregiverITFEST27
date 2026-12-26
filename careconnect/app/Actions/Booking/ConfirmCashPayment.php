<?php

namespace App\Actions\Booking;

use App\Enums\PaymentStatus;
use App\Models\Booking;
use App\Notifications\CareNotice;
use App\Support\Refuse;
use Illuminate\Support\Facades\DB;

class ConfirmCashPayment
{
    public function __invoke(Booking $booking): void
    {
        DB::transaction(function () use ($booking): void {
            $updated = $booking->payment()->where('status', PaymentStatus::CashDue)
                ->update(['status' => PaymentStatus::Paid, 'paid_at' => now()]);

            if ($updated === 0) {
                Refuse::because('no_cash_due');
            }

            $booking->seeker->notify(new CareNotice('cash_confirmed', ['recipient' => $booking->recipient_name], $booking));
        });
    }
}
