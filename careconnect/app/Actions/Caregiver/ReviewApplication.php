<?php

namespace App\Actions\Caregiver;

use App\Enums\ApplicationStatus;
use App\Models\Caregiver;
use App\Notifications\CareNotice;
use App\Support\Refuse;
use Illuminate\Support\Facades\DB;

class ReviewApplication
{
    public function __invoke(Caregiver $caregiver, bool $approve, string $note = ''): void
    {
        DB::transaction(function () use ($caregiver, $approve, $note): void {
            $updated = Caregiver::query()->whereKey($caregiver->id)->where('application_status', ApplicationStatus::Pending)->update([
                'application_status' => $approve ? ApplicationStatus::Approved : ApplicationStatus::Rejected,
                'application_note' => $approve ? '' : $note,
                'reviewed_at' => now(),
            ]);

            if ($updated === 0) {
                Refuse::because('nothing_to_review', 'application');
            }

            $caregiver->notice(new CareNotice('application_reviewed', ['ok' => $approve, 'note' => $note]));
        });
    }
}
