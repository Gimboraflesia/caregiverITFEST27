<?php

namespace App\Models;

use App\Support\Jakarta;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $recipient_name
 * @property list<string> $needs
 * @property list<string> $days
 * @property list<string> $shifts
 * @property string|null $start_time
 * @property int $hours
 * @property int|null $weeks
 * @property Carbon|null $start_date
 * @property int|null $recipient_age
 * @property string $recovery_other
 * @property string|null $address
 */
#[Fillable(['category_id', 'recipient_name', 'recipient_age', 'relation', 'needs', 'recovery_other', 'days', 'shifts', 'start_time', 'hours', 'weeks', 'start_date', 'area_id', 'address', 'budget_max', 'notes'])]
class Assessment extends Model
{
    /** @return array<string, string> */
    protected function casts(): array
    {
        return ['needs' => 'array', 'days' => 'array', 'shifts' => 'array', 'start_date' => 'date:Y-m-d'];
    }

    /** Alamat dan jadwalnya lengkap dan tanggal mulainya belum lewat, jadi bisa langsung dipesan. */
    public function isBookable(): bool
    {
        return $this->address !== null && $this->start_time !== null && $this->weeks !== null
            && $this->start_date !== null && $this->start_date->toDateString() > Jakarta::today()->toDateString();
    }

    /** @return BelongsTo<User, $this> */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
