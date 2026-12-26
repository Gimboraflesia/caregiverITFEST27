<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $version
 * @property list<string> $goals
 * @property string|null $acknowledged_by
 * @property Carbon|null $acknowledged_at
 */
#[Fillable(['booking_id', 'version', 'recipient_name', 'recipient_age', 'goals', 'updated_by', 'acknowledged_by', 'acknowledged_at'])]
class CarePlan extends Model
{
    /** @return array<string, string> */
    protected function casts(): array
    {
        return ['goals' => 'array', 'acknowledged_at' => 'datetime'];
    }

    /** @return BelongsTo<Booking, $this> */
    public function booking(): BelongsTo
    {
        return $this->belongsTo(Booking::class);
    }

    /** @return HasMany<CarePlanVersion, $this> */
    public function versions(): HasMany
    {
        return $this->hasMany(CarePlanVersion::class);
    }
}
