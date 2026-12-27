<?php

namespace App\Http\Controllers;

use App\Enums\ApplicationStatus;
use App\Enums\BookingStatus;
use App\Enums\CheckStatus;
use App\Enums\PaymentStatus;
use App\Enums\Role;
use App\Models\Booking;
use App\Models\Caregiver;
use App\Models\CaregiverCheck;
use App\Models\Complaint;
use App\Models\Feedback;
use App\Models\User;
use App\Support\BookingView;
use App\Support\CaregiverView;
use App\Support\CareRecord;
use App\Support\Jakarta;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response|RedirectResponse
    {
        $user = $request->user();

        return match ($user->role) {
            Role::Seeker => $this->seeker($user),
            Role::Caregiver => $this->caregiver($user),
            Role::Admin => $this->admin(),
        };
    }

    private function seeker(User $user): Response
    {
        $bookings = $user->bookings()->with(['caregiver', 'payment'])->withExists(['carePlan', 'reports', 'feedback'])->latest('id')->get();
        $live = $bookings->whereIn('status', [BookingStatus::Active, BookingStatus::Confirmed]);
        $current = $live->firstWhere('status', BookingStatus::Active) ?? $live->first() ?? $bookings->first();
        $open = $bookings->filter(fn (Booking $b): bool => $b->status->isOpen());
        $assessment = $user->assessment;

        return Inertia::render('dashboard/family', [
            'current' => $current ? BookingView::summary($current) : null,
            'toPay' => $bookings->filter(fn (Booking $b): bool => $b->awaitsPayment() && $b->payment->status === PaymentStatus::Unpaid)
                ->map(fn (Booking $b): array => $b->only(['id', 'recipient_name']))->values(),
            'reports' => $current ? $current->reports()->latest('report_date')->limit(10)->get()->map(CareRecord::report(...))->reverse()->values() : [],
            'counts' => ['live' => $live->count(), 'contacts' => $user->careContacts()->count()],
            'steps' => [
                'assessment' => $assessment !== null,
                'booking' => $bookings->isNotEmpty(),
                'confirmed' => $open->isNotEmpty(),
                'paid' => $open->contains(fn (Booking $b): bool => $b->careIsOpen()),
                'plan' => $open->contains('care_plan_exists', true),
                'report' => $open->contains('reports_exists', true),
                'feedback' => $open->contains('feedback_exists', true),
            ],
            'assessment' => $assessment,
            'caregivers' => $assessment ? CaregiverView::listed() : [],
        ]);
    }

    private function caregiver(User $user): Response|RedirectResponse
    {
        $caregiver = $user->caregiver()->with(['checks', 'feedback'])->firstOrFail();
        if ($caregiver->application_status !== ApplicationStatus::Approved) {
            return redirect()->route('caregiver.application');
        }

        $today = Jakarta::today()->toDateString();
        $bookings = $caregiver->bookings()->with(['caregiver', 'carePlan', 'payment'])
            ->whereIn('status', [BookingStatus::Pending, BookingStatus::Confirmed, BookingStatus::Active])->oldest('start_date')->get();

        return Inertia::render('dashboard/caregiver', [
            'caregiver' => CaregiverView::passport($caregiver),
            'bookings' => $bookings->map(BookingView::summary(...)),
            'reportedToday' => $caregiver->bookings()->whereHas('reports', fn ($q) => $q->whereDate('report_date', $today))->pluck('id'),
            'unreadPlans' => $bookings->filter(fn (Booking $b): bool => $b->careIsOpen() && $b->carePlan !== null && $b->carePlan->acknowledged_at === null)->values()->modelKeys(),
        ]);
    }

    private function admin(): Response
    {
        $pendingChecks = CaregiverCheck::query()->where('status', CheckStatus::Pending);

        return Inertia::render('dashboard/admin', [
            'counts' => [
                'users' => User::query()->count(),
                'bookings' => Booking::query()->count(),
                'applications' => Caregiver::query()->where('application_status', ApplicationStatus::Pending)->count(),
                'checks' => $pendingChecks->clone()->count(),
                'complaints' => Complaint::query()->whereNot('status', 'resolved')->count(),
                'feedback' => Feedback::query()->count(),
            ],
            'byStatus' => Booking::query()->toBase()->selectRaw('status, count(*) as total')->groupBy('status')->pluck('total', 'status'),
            'byCategory' => Booking::query()->toBase()->selectRaw('category_id, count(*) as total')->groupBy('category_id')->pluck('total', 'category_id'),
            'checkQueue' => $pendingChecks->with('caregiver:id,display_name')->oldest('updated_at')->limit(6)->get()
                ->map(fn (CaregiverCheck $c): array => ['id' => $c->id, 'kind' => $c->kind, 'caregiver' => $c->caregiver->display_name]),
            'complaints' => Complaint::query()->whereNot('status', 'resolved')->with(['reporter:id,name', 'booking.caregiver:id,display_name'])->latest('id')->limit(6)->get()
                ->map(fn (Complaint $c): array => [
                    ...$c->only(['id', 'category', 'severity', 'status']), 'reporter' => $c->reporter->name, 'caregiver' => $c->booking->caregiver->display_name,
                ]),
        ]);
    }
}
