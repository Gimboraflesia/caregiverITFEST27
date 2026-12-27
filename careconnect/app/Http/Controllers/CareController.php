<?php

namespace App\Http\Controllers;

use App\Enums\BookingStatus;
use App\Models\Booking;
use App\Models\Caregiver;
use App\Models\User;
use App\Support\BookingView;
use App\Support\CareRecord;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class CareController extends Controller
{
    /** Membuka perawatan yang sedang berjalan lebih dulu. */
    public function index(Request $request): Response|RedirectResponse
    {
        $first = $this->open($request->user())->first();

        return $first
            ? redirect()->route('bookings.care', ['booking' => $first, ...$request->only('tab')])
            : Inertia::render('care/empty');
    }

    public function show(Request $request, Booking $booking): Response|RedirectResponse
    {
        Gate::authorize('readCare', $booking);
        $user = $request->user();
        // Pendamping yang baru dipesan sudah boleh membaca catatan sebelumnya. Yang lain menunggu lunas.
        $preview = $user->can('previewCare', $booking);
        abort_unless($preview || $booking->status->isOpen(), 404);
        if (! $preview && $booking->awaitsPayment()) {
            return redirect()->route('bookings.show', $booking);
        }

        return Inertia::render('care/show', [
            'booking' => BookingView::summary($booking),
            'bookings' => $this->open($user)->map(fn (Booking $b): array => [
                ...$b->only(['id', 'recipient_name', 'status', 'seeker_name']), 'caregiver' => $b->caregiver->display_name,
            ]),
            ...CareRecord::for($booking, $user),
            'preview' => $preview,
            'can' => [
                'handOver' => $user->can('handOver', $booking),
                'editPlan' => $user->can('editPlan', $booking),
                'acknowledgePlan' => $user->can('acknowledgePlan', $booking),
                'report' => $user->can('report', $booking),
            ],
            'recipients' => Caregiver::query()->listed()->orderBy('display_name')->get(['id', 'display_name']),
        ]);
    }

    /** @return Collection<int, Booking> */
    private function open(User $user): Collection
    {
        $order = [BookingStatus::Active->value => 0, BookingStatus::Confirmed->value => 1, BookingStatus::Completed->value => 2];

        return Booking::query()->visibleTo($user)->whereCareIsOpen()->with('caregiver')->latest('id')->get()
            ->sortBy(fn (Booking $b): int => $order[$b->status->value] ?? 3)->values();
    }
}
