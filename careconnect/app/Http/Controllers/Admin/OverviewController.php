<?php

namespace App\Http\Controllers\Admin;

use App\Enums\ApplicationStatus;
use App\Enums\CheckStatus;
use App\Enums\Role;
use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Caregiver;
use App\Models\Category;
use App\Models\Complaint;
use App\Models\Feedback;
use App\Models\User;
use App\Support\CaregiverView;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

/** Halaman admin. Perubahannya ada di controller masing-masing. */
class OverviewController extends Controller
{
    public function users(Request $request): Response
    {
        $filters = ['q' => $request->string('q')->trim()->toString(), 'role' => Role::tryFrom($request->string('role')->toString())->value ?? ''];

        return Inertia::render('admin/users', [
            'filters' => $filters,
            'users' => User::query()->with('caregiver:id,user_id,application_status')
                ->when($filters['role'], fn (Builder $q, string $role) => $q->where('role', $role))
                ->when($filters['q'], fn (Builder $q, string $text) => $q->whereAny(['name', 'email'], $this->like(), "%{$text}%"))
                ->orderBy('id')->paginate(20)->withQueryString()
                ->through(fn (User $u): array => [
                    ...$u->only(['id', 'name', 'email', 'role']),
                    'suspended' => $u->suspended_at !== null,
                    'application' => $u->caregiver?->application_status,
                ]),
        ]);
    }

    /** Postgres membedakan huruf besar pada LIKE, SQLite tidak. */
    private function like(): string
    {
        return DB::getDriverName() === 'pgsql' ? 'ilike' : 'like';
    }

    public function caregivers(Request $request): Response
    {
        $tab = in_array($request->query('tab'), ['applications', 'checks'], true) ? $request->query('tab') : 'all';
        $applications = Caregiver::query()->where('application_status', ApplicationStatus::Pending);
        $checks = Caregiver::query()->whereRelation('checks', 'status', CheckStatus::Pending);
        $query = match ($tab) {
            'applications' => $applications->clone()->oldest('submitted_at'),
            'checks' => $checks->clone()->oldest('id'),
            default => Caregiver::query()->orderBy('id'),
        };

        return Inertia::render('admin/caregivers', [
            'tab' => $tab,
            'counts' => ['applications' => $applications->count(), 'checks' => $checks->count()],
            'caregivers' => $query->with(['categories:id', 'skills:id', 'areas:id', 'checks', 'feedback', 'user:id,email,phone'])->paginate(20)->withQueryString()
                ->through(fn (Caregiver $c): array => [
                    ...CaregiverView::card($c),
                    ...$c->only(['bio', 'certs', 'application_status', 'submitted_at']),
                    'suspended' => $c->suspended_at !== null,
                    'email' => $c->user?->email,
                    'phone' => $c->user?->phone,
                ]),
        ]);
    }

    public function moderation(Request $request): Response
    {
        $tab = $request->query('tab') === 'feedback' ? 'feedback' : 'complaints';

        return Inertia::render('admin/moderation', [
            'tab' => $tab,
            'open' => Complaint::query()->whereNot('status', 'resolved')->count(),
            'items' => $tab === 'complaints'
                ? Complaint::query()->with(['reporter:id,name', 'booking.caregiver:id,display_name'])
                    ->orderByRaw("case when status = 'resolved' then 1 else 0 end")->latest('id')->paginate(20)->withQueryString()
                    ->through(fn (Complaint $c): array => [
                        ...$c->only(['id', 'category', 'severity', 'body', 'status', 'resolution', 'created_at']),
                        'reporter' => $c->reporter->name, 'caregiver' => $c->booking->caregiver->display_name, 'booking' => $c->booking->only(['id', 'code']),
                    ])
                : Feedback::query()->with('caregiver:id,display_name')->latest('id')->paginate(20)->withQueryString()
                    ->through(fn (Feedback $f): array => [
                        ...$f->only(['id', 'author_name', 'accuracy', 'comment', 'hidden', 'created_at']),
                        'caregiver' => $f->caregiver->display_name,
                        'stars' => ($f->punctuality + $f->communication + $f->care + $f->compatibility) / 4,
                    ]),
        ]);
    }

    public function categories(): Response
    {
        return Inertia::render('admin/categories', [
            'usage' => Category::query()->get('id')->mapWithKeys(fn (Category $c): array => [$c->id => [
                'caregivers' => Caregiver::query()->whereRelation('categories', 'id', $c->id)->count(),
                'bookings' => Booking::query()->where('category_id', $c->id)->count(),
            ]]),
        ]);
    }
}
