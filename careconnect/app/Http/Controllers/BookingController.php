<?php

namespace App\Http\Controllers;

use App\Actions\Booking\ChangeBookingStatus;
use App\Actions\Booking\CreateBooking;
use App\Enums\BookingStatus;
use App\Models\Booking;
use App\Models\Caregiver;
use App\Support\BookingView;
use App\Support\CaregiverView;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class BookingController extends Controller
{
    private const GROUPS = [
        'pending' => [BookingStatus::Pending],
        'confirmed' => [BookingStatus::Confirmed],
        'active' => [BookingStatus::Active],
        'completed' => [BookingStatus::Completed],
        'closed' => [BookingStatus::Declined, BookingStatus::Cancelled],
    ];

    public function index(Request $request): Response
    {
        $visible = Booking::query()->visibleTo($request->user());
        $group = $request->string('status')->toString();
        $group = isset(self::GROUPS[$group]) ? $group : 'all';

        $byStatus = $visible->clone()->toBase()->selectRaw('status, count(*) as total')->groupBy('status')->pluck('total', 'status');
        $count = fn (array $statuses): int => (int) $byStatus->only(array_column($statuses, 'value'))->sum();

        return Inertia::render('bookings/index', [
            'group' => $group,
            'counts' => ['all' => (int) $byStatus->sum(), ...array_map($count, self::GROUPS)],
            'bookings' => $visible->clone()->when($group !== 'all', fn (Builder $q) => $q->whereIn('status', self::GROUPS[$group] ?? []))
                ->with(['caregiver', 'payment'])->latest('id')->paginate(15)->withQueryString()->through(BookingView::summary(...)),
        ]);
    }

    /** Tiap pemesanan dimulai dari kebutuhan orang yang akan didampingi. */
    public function create(Request $request, Caregiver $caregiver): Response|RedirectResponse
    {
        Gate::authorize('view', $caregiver);
        $assessment = $request->user()->assessmentForBooking();

        if ($assessment === null && $caregiver->isListed()) {
            return redirect()->route('assessment.edit', ['caregiver' => $caregiver->id]);
        }

        return Inertia::render('bookings/create', [
            'caregiver' => CaregiverView::card($caregiver),
            'assessment' => $assessment,
        ]);
    }

    public function show(Request $request, Booking $booking): Response
    {
        Gate::authorize('view', $booking);

        return Inertia::render('bookings/show', ['booking' => BookingView::detail($booking, $request->user())]);
    }

    public function store(Request $request, Caregiver $caregiver, CreateBooking $create): RedirectResponse
    {
        if ($caregiver->isListed() && $request->user()->assessmentForBooking() === null) {
            return redirect()->route('assessment.edit', ['caregiver' => $caregiver->id]);
        }

        $data = $request->validate([
            'seeker_phone' => ['required', 'string', 'max:30', 'regex:/^\+?[0-9 ()\-]{8,}$/'],
            'address' => ['required', 'string', 'max:500'],
            'category_id' => ['required', Rule::exists('categories', 'id')->where('active', true)],
            'area_id' => ['nullable', 'exists:areas,id'],
            'notes' => ['nullable', 'string', 'max:2000'],
        ]);

        $booking = $create($request->user(), $caregiver, $data);

        return $this->done('booking_sent', route('bookings.show', $booking));
    }

    public function updateStatus(Request $request, Booking $booking, ChangeBookingStatus $change): RedirectResponse
    {
        Gate::authorize('changeStatus', $booking);
        $data = $request->validate([
            'status' => ['required', Rule::enum(BookingStatus::class)],
            'note' => ['nullable', 'string', 'max:500'],
        ]);

        $change($request->user(), $booking, BookingStatus::from($data['status']), $data['note'] ?? '');

        return $this->done('status_updated');
    }
}
