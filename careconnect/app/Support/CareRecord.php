<?php

namespace App\Support;

use App\Enums\BookingStatus;
use App\Enums\Role;
use App\Models\Booking;
use App\Models\BookingEvent;
use App\Models\CarePlanVersion;
use App\Models\DailyReport;
use App\Models\Handover;
use App\Models\User;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Str;

/**
 * Catatan perawatan satu orang. Keluarga melihat semua pemesanan untuk orang yang sama,
 * pendamping hanya pemesanannya sendiri.
 */
class CareRecord
{
    /** @return array<string, mixed> */
    public static function for(Booking $booking, User $user): array
    {
        $samePerson = self::samePerson($booking);
        $related = $booking->sideOf($user) === Role::Seeker ? $samePerson : $samePerson->only([$booking->id]);
        $related->load(['caregiver:id,display_name', 'reports', 'events', 'carePlan.versions', 'feedback']);
        $plan = $related->firstOrFail('id', $booking->id)->carePlan;

        return [
            'plan' => $plan ? [
                ...$plan->only(['version', 'recipient_name', 'recipient_age', 'goals', 'updated_by', 'updated_at', 'acknowledged_by', 'acknowledged_at']),
            ] : null,
            'related' => $related->map(fn (Booking $b): array => [
                'id' => $b->id,
                'code' => $b->code,
                'caregiver' => $b->caregiver->display_name,
                'reports' => $b->reports->map(self::report(...)),
                'events' => $b->events->map(fn (BookingEvent $e): array => $e->only(['id', 'status', 'actor_name', 'note', 'created_at'])),
                'versions' => $b->carePlan ? $b->carePlan->versions->map(fn (CarePlanVersion $v): array => $v->only(['id', 'version', 'note', 'author_name', 'created_at'])) : [],
                'feedback' => $b->feedback?->only(['comment', 'created_at']),
            ])->values(),
            'handovers' => Handover::query()->whereIn('booking_id', $samePerson->modelKeys())
                ->with(['fromCaregiver:id,display_name', 'toCaregiver:id,display_name', 'booking'])->latest('id')->get()
                ->filter(fn (Handover $h): bool => Gate::forUser($user)->allows('view', $h))
                ->map(fn (Handover $h): array => [
                    ...$h->only(['id', 'booking_id', 'reason', 'rhythm', 'works', 'avoid', 'health', 'family', 'open_items', 'acknowledged_at', 'created_at']),
                    'from' => $h->fromCaregiver->display_name,
                    'to' => $h->toCaregiver?->display_name,
                    'can_acknowledge' => Gate::forUser($user)->allows('acknowledge', $h),
                ])->values(),
        ];
    }

    /** @return array<string, mixed> */
    public static function report(DailyReport $report): array
    {
        return [
            ...$report->only(['id', 'visit_type', 'mood', 'activities', 'note', 'incident_severity', 'incident_text']),
            'report_date' => $report->report_date->toDateString(),
            'has_photo' => $report->photo_path !== null,
        ];
    }

    /** @return Collection<int, Booking> */
    private static function samePerson(Booking $booking): Collection
    {
        $name = fn (Booking $b): string => Str::lower(trim($b->recipient_name));

        return Booking::query()->where('seeker_id', $booking->seeker_id)->whereIn('status', BookingStatus::open())->get()
            ->filter(fn (Booking $b): bool => $name($b) === $name($booking));
    }
}
