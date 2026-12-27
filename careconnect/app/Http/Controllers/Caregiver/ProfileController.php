<?php

namespace App\Http\Controllers\Caregiver;

use App\Actions\Caregiver\SaveCaregiverProfile;
use App\Enums\ApplicationStatus;
use App\Enums\BookingStatus;
use App\Enums\CheckKind;
use App\Enums\CheckStatus;
use App\Http\Controllers\Controller;
use App\Models\Caregiver;
use App\Support\BookingView;
use App\Support\CaregiverRules;
use App\Support\CaregiverView;
use App\Support\Refuse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Inertia\Inertia;
use Inertia\Response;

class ProfileController extends Controller
{
    public function edit(Request $request): Response
    {
        return Inertia::render('caregiver/profile', ['caregiver' => CaregiverView::passport($request->user()->caregiver()->firstOrFail())]);
    }

    /** Status pendaftaran: menunggu, perlu diperbaiki, atau disetujui. */
    public function application(Request $request): Response
    {
        $caregiver = $request->user()->caregiver()->firstOrFail();

        return Inertia::render('caregiver/application', [
            'caregiver' => CaregiverView::card($caregiver),
            'application' => $caregiver->only(['application_status', 'application_note', 'submitted_at']),
        ]);
    }

    public function schedule(Request $request): Response
    {
        $caregiver = $request->user()->caregiver()->firstOrFail();

        return Inertia::render('caregiver/schedule', [
            'availability' => (object) $caregiver->availability,
            'bookings' => $caregiver->bookings()->with(['caregiver', 'payment'])->whereIn('status', [BookingStatus::Pending, BookingStatus::Confirmed, BookingStatus::Active])
                ->get()->map(BookingView::summary(...)),
        ]);
    }

    public function availability(Request $request): RedirectResponse
    {
        $data = $request->validate(Arr::only(CaregiverRules::profile(), ['availability', 'availability.*', 'availability.*.*']));
        $request->user()->caregiver()->firstOrFail()->update(['availability' => $data['availability']]);

        return $this->done('availability_saved');
    }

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
