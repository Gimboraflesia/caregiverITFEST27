<?php

namespace App\Http\Controllers;

use App\Actions\Care\AssignHandover;
use App\Models\Booking;
use App\Models\Handover;
use App\Notifications\CareNotice;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

class HandoverController extends Controller
{
    public function store(Request $request, Booking $booking, AssignHandover $assign): RedirectResponse
    {
        Gate::authorize('handOver', $booking);
        $notes = ['rhythm', 'works', 'avoid', 'health', 'family', 'open_items'];
        $data = $request->validate([
            'to_caregiver_id' => ['nullable', 'integer', Rule::notIn([$booking->caregiver_id]), 'exists:caregivers,id'],
            'reason' => ['required', 'string', 'max:255'],
            ...array_fill_keys($notes, ['nullable', 'string', 'max:2000']),
            'rhythm' => ['nullable', 'required_without_all:works,avoid,health,family,open_items', 'string', 'max:2000'],
        ]);

        $user = $request->user();
        $to = Arr::pull($data, 'to_caregiver_id');

        DB::transaction(function () use ($booking, $user, $data, $to, $assign): void {
            $handover = $booking->handovers()->create([
                ...array_map(fn (mixed $value): mixed => $value ?? '', $data),
                'from_caregiver_id' => $booking->caregiver_id,
                'created_by' => $user->id,
            ]);

            if ($to !== null) {
                $assign($user, $handover, (int) $to);
            }
            if ($booking->seeker_id !== $user->id) {
                $booking->seeker->notify(new CareNotice('handover_written', [
                    'caregiver' => $booking->caregiver->display_name, 'recipient' => $booking->recipient_name,
                ], $booking));
            }
        });

        return $this->done('handover_saved');
    }

    public function assign(Request $request, Handover $handover, AssignHandover $assign): RedirectResponse
    {
        Gate::authorize('assign', $handover);
        $data = $request->validate(['to_caregiver_id' => ['required', 'integer', Rule::notIn([$handover->from_caregiver_id]), 'exists:caregivers,id']]);
        $assign($request->user(), $handover, (int) $data['to_caregiver_id']);

        return $this->done('handover_assigned');
    }

    public function acknowledge(Handover $handover): RedirectResponse
    {
        Gate::authorize('acknowledge', $handover);
        $handover->update(['acknowledged_at' => now()]);

        return $this->done('handover_acknowledged');
    }
}
