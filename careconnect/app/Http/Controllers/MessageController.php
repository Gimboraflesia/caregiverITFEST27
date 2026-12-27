<?php

namespace App\Http\Controllers;

use App\Models\Booking;
use App\Models\Message;
use App\Support\BookingView;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class MessageController extends Controller
{
    /** Halaman ini memuat ulang pesannya sendiri setiap beberapa detik. */
    public function index(Request $request, Booking $booking): Response
    {
        Gate::authorize('message', $booking);
        $booking->messages()->whereNull('read_at')->where('sender_id', '!=', $request->user()->id)->update(['read_at' => now()]);

        return Inertia::render('bookings/chat', [
            'booking' => BookingView::summary($booking),
            'messages' => fn () => $booking->messages()->with('sender:id,name')->latest('id')->limit(200)->get()->reverse()->values()
                ->map(fn (Message $m): array => [
                    ...$m->only(['id', 'body', 'created_at']), 'sender' => $m->sender->name, 'mine' => $m->sender_id === $request->user()->id,
                ]),
        ]);
    }

    public function store(Request $request, Booking $booking): RedirectResponse
    {
        Gate::authorize('message', $booking);
        $data = $request->validate(['body' => ['required', 'string', 'max:2000']]);

        $booking->messages()->create([...$data, 'sender_id' => $request->user()->id]);

        return back();
    }
}
