<?php

namespace App\Http\Controllers;

use App\Models\Booking;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $user = $request->user();

        return Inertia::render('dashboard', [
            'bookings' => Booking::query()->visibleTo($user)->latest('id')->limit(20)
                ->with('caregiver:id,display_name')
                ->get(['id', 'caregiver_id', 'seeker_name', 'recipient_name', 'start_date', 'est_cost', 'status']),
            'application' => $user->caregiver?->only(['application_status', 'application_note']),
        ]);
    }
}
