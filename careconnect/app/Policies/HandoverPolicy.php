<?php

namespace App\Policies;

use App\Enums\Role;
use App\Models\Handover;
use App\Models\User;
use App\Support\SamePerson;

class HandoverPolicy
{
    /** Keluarga, penulisnya, dan pendamping yang dipesan untuk orang yang sama sesudah catatan ini. */
    public function view(User $user, Handover $handover): bool
    {
        if ($handover->created_by === $user->id || $handover->booking->sideOf($user) === Role::Seeker) {
            return true;
        }

        $caregiver = $user->caregiver;

        return $caregiver !== null && $caregiver->suspended_at === null
            // Yang digantikan tidak ikut membaca catatan yang ditulis keluarga.
            && $caregiver->id !== $handover->from_caregiver_id
            && SamePerson::since($handover->booking, $caregiver->id) !== null;
    }

    public function acknowledge(User $user, Handover $handover): bool
    {
        return $handover->to_caregiver_id !== null
            && $handover->acknowledged_at === null
            && $handover->to_caregiver_id === $user->caregiver?->id
            && $this->view($user, $handover);
    }

    /** Penerima boleh ditentukan atau diganti selama catatannya belum dibaca. */
    public function assign(User $user, Handover $handover): bool
    {
        return $handover->acknowledged_at === null
            && ($handover->booking->sideOf($user) === Role::Seeker
                || ($handover->created_by === $user->id && $handover->booking->sideOf($user) !== null));
    }
}
