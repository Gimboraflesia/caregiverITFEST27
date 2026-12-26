<?php

namespace App\Http\Controllers;

use App\Http\Middleware\SetLanguage;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class LanguageController extends Controller
{
    public function update(Request $request): RedirectResponse
    {
        $data = $request->validate(['language' => ['required', Rule::in(SetLanguage::LANGUAGES)]]);
        $request->user()?->update($data);

        return back()->withCookie(cookie()->forever(SetLanguage::COOKIE, $data['language']));
    }
}
