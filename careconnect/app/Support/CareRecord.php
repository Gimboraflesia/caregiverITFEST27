<?php

namespace App\Support;

use App\Enums\Role;
use App\Models\Booking;
use App\Models\BookingEvent;
use App\Models\CarePlanVersion;
use App\Models\DailyReport;
use App\Models\Handover;
use App\Models\User;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Gate;

/**
 * Catatan perawatan satu orang. Keluarga melihat semuanya. Pendamping melihat pemesanannya sendiri,
 * ditambah laporan harian dan serah terima dari sebelum dia dipesan.
 */
class CareRecord
{
    /** @return array<string, mixed> */
    public static function for(Booking $booking, User $user): array
    {
        $isFamily = $booking->sideOf($user) === Role::Seeker;
        $all = SamePerson::bookings($booking);
        $related = $isFamily
            ? $all->filter(fn (Booking $b): bool => $b->careIsOpen())
            : $all->filter(fn (Booking $b): bool => $b->id === $booking->id || ($b->id < $booking->id && $b->careIsOpen()));
        $related->load(['reports', 'events', 'carePlan.versions', 'feedback']);
        $plan = $related->firstOrFail('id', $booking->id)->carePlan;
        $handovers = Handover::query()->whereIn('booking_id', $all->modelKeys())
            ->with(['fromCaregiver:id,display_name', 'toCaregiver:id,display_name', 'booking'])->latest('id')->get();

        return [
            'plan' => $plan ? [
                ...$plan->only(['version', 'recipient_name', 'recipient_age', 'goals', 'updated_by', 'updated_at', 'acknowledged_by', 'acknowledged_at']),
            ] : null,
            'related' => $related->map(function (Booking $b) use ($booking, $isFamily): array {
                // Ulasan, rencana, dan status milik pendamping lain bukan untuk pendamping berikutnya.
                $whole = $isFamily || $b->id === $booking->id;

                return [
                    'id' => $b->id,
                    'code' => $b->code,
                    'caregiver' => $b->caregiver->display_name,
                    'reports' => $b->reports->map(self::report(...)),
                    'events' => $whole ? $b->events->map(fn (BookingEvent $e): array => $e->only(['id', 'status', 'actor_name', 'note', 'created_at'])) : [],
                    'versions' => $whole && $b->carePlan ? $b->carePlan->versions->map(fn (CarePlanVersion $v): array => $v->only(['id', 'version', 'note', 'author_name', 'created_at'])) : [],
                    'feedback' => $whole ? $b->feedback?->only(['comment', 'created_at']) : null,
                ];
            })->values(),
            'next' => self::next($booking, $all, $handovers),
            'handovers' => $handovers
                ->filter(fn (Handover $h): bool => Gate::forUser($user)->allows('view', $h))
                ->map(fn (Handover $h): array => [
                    ...$h->only(['id', 'booking_id', 'reason', 'rhythm', 'works', 'avoid', 'health', 'family', 'open_items', 'acknowledged_at', 'created_at']),
                    'from' => $h->fromCaregiver->display_name,
                    'from_id' => $h->from_caregiver_id,
                    'to' => $h->toCaregiver?->display_name,
                    'to_id' => $h->to_caregiver_id,
                    'to_can_read' => $all->contains(fn (Booking $b): bool => $b->caregiver_id === $h->to_caregiver_id && $b->id >= $h->booking_id),
                    'can_acknowledge' => Gate::forUser($user)->allows('acknowledge', $h),
                    'can_assign' => Gate::forUser($user)->allows('assign', $h),
                ])->values(),
        ];
    }

    /**
     * Pendamping berikutnya. Tanggalnya kosong kalau baru dipilih di catatan dan belum lunas dipesan.
     *
     * @param  Collection<int, Booking>  $all
     * @param  Collection<int, Handover>  $handovers
     * @return array{caregiver_id: int, caregiver: string, start_date: string|null}|null
     */
    private static function next(Booking $booking, Collection $all, Collection $handovers): ?array
    {
        $next = $all->first(fn (Booking $b): bool => $b->id > $booking->id && $b->caregiver_id !== $booking->caregiver_id && $b->careIsOpen());
        if ($next !== null) {
            return ['caregiver_id' => $next->caregiver_id, 'caregiver' => $next->caregiver->display_name, 'start_date' => $next->start_date->toDateString()];
        }

        $chosen = $handovers->first(fn (Handover $h): bool => $h->booking_id === $booking->id && $h->from_caregiver_id === $booking->caregiver_id)?->toCaregiver;

        return $chosen ? ['caregiver_id' => $chosen->id, 'caregiver' => $chosen->display_name, 'start_date' => null] : null;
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
}
