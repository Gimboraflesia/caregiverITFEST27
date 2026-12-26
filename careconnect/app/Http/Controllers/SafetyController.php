<?php

namespace App\Http\Controllers;

use App\Models\Booking;
use App\Models\Complaint;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SafetyController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();

        return Inertia::render('safety', [
            'done' => $user->safetyChecks()->pluck('item'),
            'bookings' => $user->isAdmin() ? [] : Booking::query()->visibleTo($user)->with('caregiver')->latest('id')->get()
                ->map(fn (Booking $b): array => [
                    'id' => $b->id, 'code' => $b->code, 'other' => $b->seeker_id === $user->id ? $b->caregiver->display_name : $b->seeker_name,
                ]),
            'complaints' => Complaint::query()->where('reporter_id', $user->id)->latest('id')->get(['id', 'category', 'body', 'status', 'resolution', 'created_at']),
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $data = $request->validate(['item' => ['required', 'integer', 'between:0,6'], 'done' => ['required', 'boolean']]);
        $checks = $request->user()->safetyChecks();
        $request->boolean('done')
            ? $checks->firstOrCreate(['item' => $data['item']])
            : $checks->where('item', $data['item'])->delete();

        return back();
    }
}
