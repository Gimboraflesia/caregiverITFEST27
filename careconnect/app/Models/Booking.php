<?php

namespace App\Models;

use App\Enums\BookingStatus;
use App\Enums\PaymentStatus;
use App\Enums\Role;
use App\Enums\Weekday;
use App\Support\Jakarta;
use Database\Factories\BookingFactory;
use Illuminate\Database\Eloquent\Attributes\Guarded;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Support\Carbon;

/**
 * Hanya diisi dari app/Actions, tidak pernah langsung dari request.
 *
 * @property int $id
 * @property int $seeker_id
 * @property int $caregiver_id
 * @property string $seeker_name
 * @property string $recipient_name
 * @property Carbon $start_date
 * @property BookingStatus $status
 * @property list<string> $days
 * @property list<string>|null $needs
 * @property int $weeks
 * @property-read string $code
 * @property-read User $seeker
 * @property-read Caregiver $caregiver
 * @property-read Payment $payment
 * @property-read CarePlan|null $carePlan
 */
#[Guarded(['id'])]
class Booking extends Model
{
    /** @use HasFactory<BookingFactory> */
    use HasFactory;

    protected $appends = ['code'];

    /** @return array<string, string> */
    protected function casts(): array
    {
        return ['status' => BookingStatus::class, 'days' => 'array', 'needs' => 'array', 'start_date' => 'date:Y-m-d'];
    }

    public function getCodeAttribute(): string
    {
        return 'b-'.(1000 + $this->id);
    }

    /** @param  Builder<self>  $query */
    #[Scope]
    protected function visibleTo(Builder $query, User $user): void
    {
        match ($user->role) {
            Role::Admin => null,
            Role::Seeker => $query->where('seeker_id', $user->id),
            Role::Caregiver => $query->where('caregiver_id', $user->caregiver?->id),
        };
    }

    /**
     * Chat, rencana, laporan, dan serah terima baru terbuka setelah lunas. Perawatan yang sudah
     * berjalan atau selesai tidak ikut terkunci.
     */
    public function careIsOpen(): bool
    {
        return $this->status->isOpen() && ! $this->awaitsPayment();
    }

    public function awaitsPayment(): bool
    {
        return $this->status === BookingStatus::Confirmed && $this->payment->status !== PaymentStatus::Paid;
    }

    /**
     * Tanggal semua kunjungan yang dipesan. Aturan yang sama dipakai visitsOn di resources/js/lib/booking.ts.
     *
     * @return list<string>
     */
    public function visitDates(): array
    {
        $dates = [];
        for ($i = 0; $i < $this->weeks * 7; $i++) {
            $date = $this->start_date->copy()->addDays($i);
            if (in_array(Weekday::cases()[$date->dayOfWeekIso - 1]->value, $this->days, true)) {
                $dates[] = $date->toDateString();
            }
        }

        return $dates;
    }

    /**
     * Kunjungan yang belum punya laporan: yang sudah lewat, dan yang hari ini atau nanti.
     *
     * @return array{past: list<string>, ahead: list<string>}
     */
    public function visitsWithoutReport(): array
    {
        $reported = $this->reports()->get(['report_date'])->map(fn (DailyReport $r): string => $r->report_date->toDateString())->all();
        $missing = array_diff($this->visitDates(), $reported);
        $today = Jakarta::today()->toDateString();

        return [
            'past' => array_values(array_filter($missing, fn (string $date): bool => $date < $today)),
            'ahead' => array_values(array_filter($missing, fn (string $date): bool => $date >= $today)),
        ];
    }

    /** @param  Builder<self>  $query */
    #[Scope]
    protected function whereCareIsOpen(Builder $query): void
    {
        $query->where(fn (Builder $q) => $q->whereIn('status', [BookingStatus::Active, BookingStatus::Completed])
            ->orWhere(fn (Builder $q) => $q->where('status', BookingStatus::Confirmed)
                ->whereHas('payment', fn (Builder $p) => $p->where('status', PaymentStatus::Paid))));
    }

    /** Posisi pengguna di booking ini. Admin tidak termasuk salah satu pihak. */
    public function sideOf(User $user): ?Role
    {
        return match (true) {
            $this->seeker_id === $user->id => Role::Seeker,
            $user->caregiver !== null && $user->caregiver->id === $this->caregiver_id && $user->caregiver->suspended_at === null => Role::Caregiver,
            default => null,
        };
    }

    public function log(BookingStatus $status, string $actor, string $note = ''): void
    {
        $this->events()->create(['status' => $status, 'actor_name' => $actor, 'note' => $note]);
    }

    /** @return BelongsTo<User, $this> */
    public function seeker(): BelongsTo
    {
        return $this->belongsTo(User::class, 'seeker_id');
    }

    /** @return BelongsTo<Caregiver, $this> */
    public function caregiver(): BelongsTo
    {
        return $this->belongsTo(Caregiver::class);
    }

    /** @return HasMany<BookingEvent, $this> */
    public function events(): HasMany
    {
        return $this->hasMany(BookingEvent::class);
    }

    /** @return HasOne<Payment, $this> */
    public function payment(): HasOne
    {
        return $this->hasOne(Payment::class);
    }

    /** @return HasMany<Message, $this> */
    public function messages(): HasMany
    {
        return $this->hasMany(Message::class);
    }

    /** @return HasOne<CarePlan, $this> */
    public function carePlan(): HasOne
    {
        return $this->hasOne(CarePlan::class);
    }

    /** @return HasMany<DailyReport, $this> */
    public function reports(): HasMany
    {
        return $this->hasMany(DailyReport::class);
    }

    /** @return HasMany<Handover, $this> */
    public function handovers(): HasMany
    {
        return $this->hasMany(Handover::class);
    }

    /** @return HasOne<Feedback, $this> */
    public function feedback(): HasOne
    {
        return $this->hasOne(Feedback::class);
    }

    /** @return HasMany<Complaint, $this> */
    public function complaints(): HasMany
    {
        return $this->hasMany(Complaint::class);
    }
}
