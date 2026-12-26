<?php

namespace App\Http\Controllers;

use App\Actions\Care\SaveCarePlan;
use App\Models\Booking;
use App\Support\Refuse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class CarePlanController extends Controller
{
    public function update(Request $request, Booking $booking, SaveCarePlan $save): RedirectResponse
    {
        Gate::authorize('editPlan', $booking);
        $save($request->user(), $booking, $request->validate([
            'recipient_name' => ['required', 'string', 'max:120'],
            'recipient_age' => ['nullable', 'integer', 'between:0,110'],
            'goals' => ['required', 'array', 'min:1', 'max:20'],
            'goals.*' => ['required', 'string', 'max:300'],
            'note' => ['nullable', 'string', 'max:500'],
        ]));

        return $this->done('plan_saved');
    }

    /** Versi ikut dikirim supaya pendamping tidak menyetujui versi yang belum dia lihat. */
    public function acknowledge(Request $request, Booking $booking): RedirectResponse
    {
        Gate::authorize('acknowledgePlan', $booking);
        $data = $request->validate(['version' => ['required', 'integer']]);

        $updated = $booking->carePlan()->where('version', $data['version'])
            ->update(['acknowledged_by' => $request->user()->name, 'acknowledged_at' => now()]);

        if ($updated === 0) {
            Refuse::because('plan_changed', 'version');
        }

        return $this->done('plan_acknowledged');
    }
}
