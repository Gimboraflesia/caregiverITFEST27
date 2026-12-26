<?php

namespace App\Models;

use App\Enums\PaymentMethod;
use App\Enums\PaymentStatus;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property PaymentStatus $status
 * @property PaymentMethod|null $method
 * @property string|null $reference
 * @property Carbon|null $paid_at
 */
#[Fillable(['booking_id', 'status', 'method', 'reference', 'recorded_at', 'paid_at'])]
class Payment extends Model
{
    public $timestamps = false;

    /** @return array<string, string> */
    protected function casts(): array
    {
        return ['status' => PaymentStatus::class, 'method' => PaymentMethod::class, 'recorded_at' => 'datetime', 'paid_at' => 'datetime'];
    }

    /** @return BelongsTo<Booking, $this> */
    public function booking(): BelongsTo
    {
        return $this->belongsTo(Booking::class);
    }
}
