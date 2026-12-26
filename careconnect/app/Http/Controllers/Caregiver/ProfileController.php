<?php

namespace App\Http\Controllers\Caregiver;

use App\Actions\Caregiver\SaveCaregiverProfile;
use App\Enums\ApplicationStatus;
use App\Enums\CheckKind;
use App\Enums\CheckStatus;
use App\Http\Controllers\Controller;
use App\Models\Caregiver;
use App\Support\CaregiverRules;
use App\Support\Refuse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class ProfileController extends Controller
{
    public function update(Request $request, SaveCaregiverProfile $save): RedirectResponse
    {
        $save($request->user(), $request->validate([...CaregiverRules::profile(), ...CaregiverRules::passport()]));

        return $this->done('profile_saved');
    }

    /** Kirim ulang pendaftaran setelah diminta memperbaiki. */
    public function resubmit(Request $request): RedirectResponse
    {
        $updated = Caregiver::query()->where('user_id', $request->user()->id)->where('application_status', ApplicationStatus::Rejected)
            ->update(['application_status' => ApplicationStatus::Pending, 'application_note' => '', 'submitted_at' => now(), 'reviewed_at' => null]);

        if ($updated === 0) {
            Refuse::because('nothing_to_resubmit', 'application');
        }

        return $this->done('application_resubmitted');
    }

    /** Berkas tidak diunggah di versi demo; ini hanya menandai siap ditinjau. */
    public function submitCheck(Request $request, CheckKind $kind): RedirectResponse
    {
        $check = $request->user()->caregiver()->firstOrFail()->checks()->firstOrCreate(['kind' => $kind], ['status' => CheckStatus::None]);

        if (! in_array($check->status, [CheckStatus::None, CheckStatus::Rejected], true)) {
            Refuse::because('check_already_sent', 'check');
        }

        $check->update(['status' => CheckStatus::Pending]);

        return $this->done('check_sent');
    }
}
