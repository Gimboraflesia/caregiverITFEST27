<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $booking_id
 * @property int $created_by
 * @property int $from_caregiver_id
 * @property int|null $to_caregiver_id
 * @property Carbon|null $acknowledged_at
 * @property-read Booking $booking
 * @property-read Caregiver $fromCaregiver
 * @property-read Caregiver|null $toCaregiver
 */
#[Fillable(['from_caregiver_id', 'to_caregiver_id', 'created_by', 'reason', 'rhythm', 'works', 'avoid', 'health', 'family', 'open_items', 'acknowledged_at'])]
class Handover extends Model
{
    /** @return array<string, string> */
    protected function casts(): array
    {
        return ['acknowledged_at' => 'datetime'];
    }

    /** @return BelongsTo<Booking, $this> */
    public function booking(): BelongsTo
    {
        return $this->belongsTo(Booking::class);
    }

    /** @return BelongsTo<Caregiver, $this> */
    public function fromCaregiver(): BelongsTo
    {
        return $this->belongsTo(Caregiver::class, 'from_caregiver_id');
    }

    /** @return BelongsTo<Caregiver, $this> */
    public function toCaregiver(): BelongsTo
    {
        return $this->belongsTo(Caregiver::class, 'to_caregiver_id');
    }
}
