<?php

namespace App\Http\Controllers;

use App\Actions\Booking\ConfirmCashPayment;
use App\Actions\Booking\RecordDemoPayment;
use App\Enums\PaymentMethod;
use App\Models\Booking;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

class PaymentController extends Controller
{
    public function store(Request $request, Booking $booking, RecordDemoPayment $record): RedirectResponse
    {
        Gate::authorize('pay', $booking);
        $data = $request->validate(['method' => ['required', Rule::enum(PaymentMethod::class)]]);

        $record($booking, PaymentMethod::from($data['method']));

        return $this->done('payment_recorded');
    }

    public function confirmCash(Booking $booking, ConfirmCashPayment $confirm): RedirectResponse
    {
        Gate::authorize('confirmCash', $booking);
        $confirm($booking);

        return $this->done('cash_confirmed');
    }
}
