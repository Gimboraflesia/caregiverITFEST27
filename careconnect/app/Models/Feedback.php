<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property int $id
 * @property int $punctuality
 * @property int $communication
 * @property int $care
 * @property int $compatibility
 * @property string $accuracy
 * @property bool $hidden
 */
#[Fillable(['booking_id', 'caregiver_id', 'author_name', 'punctuality', 'communication', 'care', 'compatibility', 'accuracy', 'comment'])]
class Feedback extends Model
{
    protected $table = 'feedback';

    /** @return array<string, string> */
    protected function casts(): array
    {
        return ['hidden' => 'boolean'];
    }

    /** @return BelongsTo<Booking, $this> */
    public function booking(): BelongsTo
    {
        return $this->belongsTo(Booking::class);
    }

    /** @return BelongsTo<Caregiver, $this> */
    public function caregiver(): BelongsTo
    {
        return $this->belongsTo(Caregiver::class);
    }
}
