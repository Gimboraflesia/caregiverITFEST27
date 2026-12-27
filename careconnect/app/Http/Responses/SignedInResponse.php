<?php

namespace App\Http\Responses;

use App\Enums\Role;
use Illuminate\Http\RedirectResponse;
use Laravel\Fortify\Contracts\LoginResponse;
use Laravel\Fortify\Contracts\RegisterResponse;

/**
 * Keluarga yang belum pernah mengisi kebutuhan atau memesan mulai dari halaman kebutuhan.
 * Yang datang dari tombol Pesan diteruskan ke sana, lalu diarahkan lewat kebutuhan juga.
 */
class SignedInResponse implements LoginResponse, RegisterResponse
{
    public function toResponse($request): RedirectResponse
    {
        $user = $request->user();

        if ($user->role === Role::Caregiver && $user->wasRecentlyCreated) {
            return redirect()->route('caregiver.application');
        }

        $isNew = $user->role === Role::Seeker && $user->assessment()->doesntExist() && $user->bookings()->doesntExist();
        $wanted = parse_url((string) $request->session()->get('url.intended'), PHP_URL_PATH);

        return $isNew && ! preg_match('#^/caregivers/\d+/book$#', (string) $wanted)
            ? redirect()->route('assessment.edit')
            : redirect()->intended(route('dashboard'));
    }
}
