<?php

namespace App\Http\Controllers;

use App\Models\Booking;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

class ComplaintController extends Controller
{
    public function store(Request $request, Booking $booking): RedirectResponse
    {
        Gate::authorize('complain', $booking);
        $data = $request->validate([
            'category' => ['required', 'string', 'max:60'],
            'severity' => ['required', Rule::in(['low', 'medium', 'high'])],
            'body' => ['required', 'string', 'min:15', 'max:2000'],
        ]);

        $booking->complaints()->create([...$data, 'reporter_id' => $request->user()->id]);

        return $this->done('complaint_sent');
    }
}
