<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property int $id
 * @property int $version
 * @property list<string> $goals
 */
#[Fillable(['version', 'goals', 'note', 'author_name', 'created_at'])]
class CarePlanVersion extends Model
{
    public const UPDATED_AT = null;

    /** @return array<string, string> */
    protected function casts(): array
    {
        return ['goals' => 'array'];
    }

    /** @return BelongsTo<CarePlan, $this> */
    public function plan(): BelongsTo
    {
        return $this->belongsTo(CarePlan::class, 'care_plan_id');
    }
}
