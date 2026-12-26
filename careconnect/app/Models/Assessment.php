<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property int $id
 * @property list<string> $needs
 * @property list<string> $days
 * @property list<string> $shifts
 */
#[Fillable(['category_id', 'recipient_name', 'recipient_age', 'relation', 'needs', 'recovery_other', 'days', 'shifts', 'hours', 'start_date', 'area_id', 'budget_max', 'notes'])]
class Assessment extends Model
{
    /** @return array<string, string> */
    protected function casts(): array
    {
        return ['needs' => 'array', 'days' => 'array', 'shifts' => 'array', 'start_date' => 'date:Y-m-d'];
    }

    /** @return BelongsTo<User, $this> */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
