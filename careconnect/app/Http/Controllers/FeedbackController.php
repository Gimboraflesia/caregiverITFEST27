<?php

namespace App\Http\Controllers;

use App\Enums\BookingStatus;
use App\Models\Booking;
use App\Support\BookingView;
use App\Support\CaregiverView;
use App\Support\Refuse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class FeedbackController extends Controller
{
    public function index(Request $request): Response
    {
        $bookings = $request->user()->bookings()->whereIn('status', [BookingStatus::Active, BookingStatus::Completed])
            ->with(['caregiver', 'feedback'])->latest('id')->get();
        $selected = $bookings->firstWhere('id', $request->integer('booking'))
            ?? $bookings->first(fn (Booking $b): bool => $b->feedback === null) ?? $bookings->first();

        return Inertia::render('feedback', [
            'selected' => $selected?->id,
            'bookings' => $bookings->map(fn (Booking $b): array => [
                ...BookingView::summary($b),
                'feedback' => $b->feedback?->only(['punctuality', 'communication', 'care', 'compatibility', 'accuracy', 'comment', 'hidden', 'created_at']),
            ]),
            'caregiver' => $selected ? CaregiverView::card($selected->caregiver) : null,
            'assessment' => $request->user()->assessment,
        ]);
    }

    public function store(Request $request, Booking $booking): RedirectResponse
    {
        Gate::authorize('giveFeedback', $booking);
        $data = $request->validate([
            ...array_fill_keys(['punctuality', 'communication', 'care', 'compatibility'], ['required', 'integer', 'between:1,5']),
            'accuracy' => ['required', Rule::in(['close', 'roughly', 'off'])],
            'comment' => ['nullable', 'string', 'max:1000'],
        ]);

        $feedback = $booking->feedback()->firstOrCreate([], [
            ...$data,
            'comment' => $data['comment'] ?? '',
            'caregiver_id' => $booking->caregiver_id,
            'author_name' => $booking->seeker_name,
        ]);

        if (! $feedback->wasRecentlyCreated) {
            Refuse::because('feedback_already_sent');
        }

        return $this->done('feedback_sent');
    }
}
