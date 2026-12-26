<?php

namespace App\Http\Responses;

use App\Enums\Role;
use Illuminate\Http\RedirectResponse;
use Laravel\Fortify\Contracts\RegisterResponse;

/** Keluarga lanjut ke asesmen, pendamping ke status pendaftarannya. */
class RegisteredResponse implements RegisterResponse
{
    public function toResponse($request): RedirectResponse
    {
        return $request->user()->role === Role::Caregiver
            ? redirect()->route('caregiver.application')
            : redirect()->intended(route('assessment.edit'));
    }
}
