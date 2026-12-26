<?php

namespace App\Actions\Caregiver;

use App\Models\Caregiver;
use App\Models\User;
use Illuminate\Support\Facades\DB;

/** Akun dan profil pendampingnya selalu disuspend bersama. */
class SetSuspension
{
    public function __invoke(?User $user, ?Caregiver $caregiver, bool $suspended): void
    {
        DB::transaction(function () use ($user, $caregiver, $suspended): void {
            $at = $suspended ? now() : null;
            $user?->forceFill(['suspended_at' => $at])->save();
            $caregiver?->forceFill(['suspended_at' => $at])->save();
        });
    }
}
