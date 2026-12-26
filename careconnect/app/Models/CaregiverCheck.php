<?php

namespace App\Models;

use App\Enums\CheckKind;
use App\Enums\CheckStatus;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property int $id
 * @property CheckKind $kind
 * @property CheckStatus $status
 */
#[Fillable(['caregiver_id', 'kind', 'status'])]
class CaregiverCheck extends Model
{
    /** @return array<string, string> */
    protected function casts(): array
    {
        return ['kind' => CheckKind::class, 'status' => CheckStatus::class];
    }

    /** @return BelongsTo<Caregiver, $this> */
    public function caregiver(): BelongsTo
    {
        return $this->belongsTo(Caregiver::class);
    }
}
