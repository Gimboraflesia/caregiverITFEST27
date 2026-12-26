<?php

namespace App\Policies;

use App\Models\Caregiver;
use App\Models\User;

class CaregiverPolicy
{
    /** Keluarga tetap bisa membuka profil pendamping yang pernah dipesan walau sudah nonaktif. */
    public function view(User $user, Caregiver $caregiver): bool
    {
        return $caregiver->isListed()
            || $user->isAdmin()
            || $caregiver->user_id === $user->id
            || $caregiver->bookings()->where('seeker_id', $user->id)->exists();
    }
}
