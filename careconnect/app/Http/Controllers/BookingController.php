<?php

namespace App\Http\Controllers;

use App\Actions\Booking\ChangeBookingStatus;
use App\Actions\Booking\CreateBooking;
use App\Enums\BookingStatus;
use App\Enums\Shift;
use App\Enums\Weekday;
use App\Models\Booking;
use App\Models\Caregiver;
use App\Support\BookingView;
use App\Support\CaregiverView;
use App\Support\Jakarta;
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

        return Inertia::render('bookings/index', [
            'group' => $group,
            'counts' => ['all' => $visible->count(), ...array_map(fn (array $statuses): int => $visible->clone()->whereIn('status', $statuses)->count(), self::GROUPS)],
            'bookings' => $visible->clone()->when($group !== 'all', fn (Builder $q) => $q->whereIn('status', self::GROUPS[$group] ?? []))
                ->with('caregiver')->latest('id')->paginate(15)->withQueryString()->through(BookingView::summary(...)),
        ]);
    }

    public function create(Request $request, Caregiver $caregiver): Response
    {
        Gate::authorize('view', $caregiver);

        return Inertia::render('bookings/create', [
            'caregiver' => CaregiverView::card($caregiver),
            'assessment' => $request->user()->assessment,
        ]);
    }

    public function show(Request $request, Booking $booking): Response
    {
        Gate::authorize('view', $booking);

        return Inertia::render('bookings/show', ['booking' => BookingView::detail($booking, $request->user())]);
    }

    public function store(Request $request, Caregiver $caregiver, CreateBooking $create): RedirectResponse
    {
        $data = $request->validate([
            'seeker_phone' => ['required', 'string', 'max:30', 'regex:/^\+?[0-9 ()\-]{8,}$/'],
            'address' => ['required', 'string', 'max:500'],
            'category_id' => ['required', Rule::exists('categories', 'id')->where('active', true)],
            'recipient_name' => ['required', 'string', 'max:120'],
            'start_date' => ['required', 'date_format:Y-m-d', 'after:'.Jakarta::today()->toDateString()],
            'days' => ['required', 'array', 'min:1'],
            'days.*' => ['distinct', Rule::enum(Weekday::class)],
            'shift' => ['required', Rule::enum(Shift::class)],
            'start_time' => ['required', 'date_format:H:i'],
            'hours' => ['required', 'integer', 'between:1,12'],
            'weeks' => ['required', 'integer', 'between:1,12'],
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
