<?php

namespace App\Http\Controllers;

use App\Models\Booking;
use App\Support\Refuse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

class FeedbackController extends Controller
{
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
