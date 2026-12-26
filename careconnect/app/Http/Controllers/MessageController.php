<?php

namespace App\Http\Controllers;

use App\Models\Booking;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class MessageController extends Controller
{
    public function store(Request $request, Booking $booking): RedirectResponse
    {
        Gate::authorize('message', $booking);
        $data = $request->validate(['body' => ['required', 'string', 'max:2000']]);

        $booking->messages()->create([...$data, 'sender_id' => $request->user()->id]);

        return back();
    }
}
