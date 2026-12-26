<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $booking_id
 * @property Carbon $report_date
 * @property string|null $photo_path
 * @property string|null $incident_severity
 * @property-read Booking $booking
 */
#[Fillable(['report_date', 'visit_type', 'mood', 'activities', 'note', 'photo_path', 'incident_severity', 'incident_text'])]
class DailyReport extends Model
{
    /** @return array<string, string> */
    protected function casts(): array
    {
        return ['report_date' => 'date:Y-m-d'];
    }

    /** @return BelongsTo<Booking, $this> */
    public function booking(): BelongsTo
    {
        return $this->belongsTo(Booking::class);
    }
}
