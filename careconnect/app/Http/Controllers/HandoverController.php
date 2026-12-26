<?php

namespace App\Http\Controllers;

use App\Models\Booking;
use App\Models\Handover;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

class HandoverController extends Controller
{
    public function store(Request $request, Booking $booking): RedirectResponse
    {
        Gate::authorize('handOver', $booking);
        $notes = ['rhythm', 'works', 'avoid', 'health', 'family', 'open_items'];
        $data = $request->validate([
            'to_caregiver_id' => ['nullable', 'integer', Rule::notIn([$booking->caregiver_id]), 'exists:caregivers,id'],
            'reason' => ['required', 'string', 'max:255'],
            ...array_fill_keys($notes, ['nullable', 'string', 'max:2000']),
            'rhythm' => ['nullable', 'required_without_all:works,avoid,health,family,open_items', 'string', 'max:2000'],
        ]);

        $booking->handovers()->create([
            ...array_map(fn (mixed $value): mixed => $value ?? '', $data),
            'to_caregiver_id' => $data['to_caregiver_id'] ?? null,
            'from_caregiver_id' => $booking->caregiver_id,
            'created_by' => $request->user()->id,
        ]);

        return $this->done('handover_saved');
    }

    public function acknowledge(Handover $handover): RedirectResponse
    {
        Gate::authorize('acknowledge', $handover);
        $handover->update(['acknowledged_at' => now()]);

        return $this->done('handover_acknowledged');
    }
}
