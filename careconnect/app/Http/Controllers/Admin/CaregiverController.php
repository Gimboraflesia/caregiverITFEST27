<?php

namespace App\Http\Controllers\Admin;

use App\Actions\Caregiver\ReviewApplication;
use App\Actions\Caregiver\ReviewCheck;
use App\Actions\Caregiver\SetSuspension;
use App\Enums\CheckKind;
use App\Http\Controllers\Controller;
use App\Models\Caregiver;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class CaregiverController extends Controller
{
    public function review(Request $request, Caregiver $caregiver, ReviewApplication $review): RedirectResponse
    {
        [$approve, $note] = $this->decision($request);
        $review($caregiver, $approve, $note);

        return $this->done('review_saved');
    }

    public function reviewCheck(Request $request, Caregiver $caregiver, CheckKind $kind, ReviewCheck $review): RedirectResponse
    {
        [$approve, $note] = $this->decision($request);
        $review($caregiver, $kind, $approve, $note);

        return $this->done('review_saved');
    }

    public function suspend(Request $request, Caregiver $caregiver, SetSuspension $set): RedirectResponse
    {
        $request->validate(['suspended' => ['required', 'boolean']]);
        $set($caregiver->user, $caregiver, $request->boolean('suspended'));

        return $this->done('suspension_saved');
    }

    public function suspendUser(Request $request, User $user, SetSuspension $set): RedirectResponse
    {
        abort_if($user->is($request->user()), 403);
        $request->validate(['suspended' => ['required', 'boolean']]);
        $set($user, $user->caregiver, $request->boolean('suspended'));

        return $this->done('suspension_saved');
    }

    /** @return array{bool, string} */
    private function decision(Request $request): array
    {
        $data = $request->validate([
            'approve' => ['required', 'boolean'],
            'note' => ['nullable', 'required_if_declined:approve', 'string', 'max:1000'], // alasan wajib saat menolak
        ]);

        return [$request->boolean('approve'), $data['note'] ?? ''];
    }
}
