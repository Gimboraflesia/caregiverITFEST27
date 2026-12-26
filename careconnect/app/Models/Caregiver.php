<?php

namespace App\Models;

use App\Enums\ApplicationStatus;
use App\Notifications\CareNotice;
use Database\Factories\CaregiverFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int|null $user_id
 * @property string $display_name
 * @property int $rate
 * @property array<string, list<string>> $availability
 * @property ApplicationStatus $application_status
 * @property string $application_note
 * @property Carbon|null $suspended_at
 * @property float $base_rating
 * @property int $base_reviews
 * @property int $base_accuracy
 * @property-read User|null $user
 */
#[Fillable([
    'display_name', 'photo_url', 'headline', 'bio', 'rate', 'years_exp', 'languages', 'availability',
    'style', 'communication', 'routine', 'boundaries', 'certs', 'refs',
])]
class Caregiver extends Model
{
    /** @use HasFactory<CaregiverFactory> */
    use HasFactory;

    protected $attributes = [
        'application_status' => 'pending', 'application_note' => '',
        'languages' => '["Indonesian"]', 'availability' => '{}',
        'routine' => '[]', 'boundaries' => '[]', 'certs' => '[]', 'refs' => '[]',
        'base_rating' => 0, 'base_reviews' => 0, 'base_accuracy' => 0,
    ];

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'languages' => 'array', 'availability' => 'array', 'routine' => 'array', 'boundaries' => 'array',
            'certs' => 'array', 'refs' => 'array', 'base_rating' => 'float',
            'application_status' => ApplicationStatus::class,
            'submitted_at' => 'datetime', 'reviewed_at' => 'datetime', 'suspended_at' => 'datetime',
        ];
    }

    /** @return BelongsTo<User, $this> */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /** @return BelongsToMany<Category, $this> */
    public function categories(): BelongsToMany
    {
        return $this->belongsToMany(Category::class);
    }

    /** @return BelongsToMany<Need, $this> */
    public function skills(): BelongsToMany
    {
        return $this->belongsToMany(Need::class);
    }

    /** @return BelongsToMany<Area, $this> */
    public function areas(): BelongsToMany
    {
        return $this->belongsToMany(Area::class);
    }

    /** @return HasMany<CaregiverCheck, $this> */
    public function checks(): HasMany
    {
        return $this->hasMany(CaregiverCheck::class);
    }

    /** @return HasMany<Booking, $this> */
    public function bookings(): HasMany
    {
        return $this->hasMany(Booking::class);
    }

    /** @return HasMany<Feedback, $this> */
    public function feedback(): HasMany
    {
        return $this->hasMany(Feedback::class);
    }

    /** @param  Builder<self>  $query */
    #[Scope]
    protected function listed(Builder $query): void
    {
        $query->where('application_status', ApplicationStatus::Approved)->whereNull('suspended_at');
    }

    public function isListed(): bool
    {
        return $this->application_status === ApplicationStatus::Approved && $this->suspended_at === null;
    }

    /**
     * Nilai demo awal digabung dengan ulasan baru yang tidak disembunyikan.
     *
     * @return array{rating: float, reviews: int, accuracy: int}
     */
    public function rating(): array
    {
        $visible = $this->feedback->where('hidden', false);
        $reviews = $this->base_reviews + $visible->count();

        if ($reviews === 0) {
            return ['rating' => 0.0, 'reviews' => 0, 'accuracy' => 0];
        }

        $stars = $visible->sum(fn (Feedback $f): float => ($f->punctuality + $f->communication + $f->care + $f->compatibility) / 4);

        return [
            'rating' => round(($this->base_rating * $this->base_reviews + $stars) / $reviews, 1),
            'reviews' => $reviews,
            'accuracy' => (int) round(($this->base_accuracy * $this->base_reviews + 100 * $visible->where('accuracy', 'close')->count()) / $reviews),
        ];
    }

    /** Pendamping fiktif tidak punya akun, jadi tidak ada yang diberi tahu. */
    public function notice(CareNotice $notice): void
    {
        $this->user?->notify($notice);
    }
}
