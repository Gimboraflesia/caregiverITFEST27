<?php

namespace App\Actions\Caregiver;

use App\Enums\CheckKind;
use App\Enums\CheckStatus;
use App\Models\Caregiver;
use App\Notifications\CareNotice;
use App\Support\Refuse;
use Illuminate\Support\Facades\DB;

class ReviewCheck
{
    public function __invoke(Caregiver $caregiver, CheckKind $kind, bool $approve, string $note = ''): void
    {
        DB::transaction(function () use ($caregiver, $kind, $approve, $note): void {
            $updated = $caregiver->checks()->where(['kind' => $kind, 'status' => CheckStatus::Pending])
                ->update(['status' => $approve ? CheckStatus::Verified : CheckStatus::Rejected]);

            if ($updated === 0) {
                Refuse::because('nothing_to_review', 'check');
            }

            $caregiver->notice(new CareNotice('check_reviewed', ['check' => $kind->value, 'ok' => $approve, 'note' => $note]));
        });
    }
}
