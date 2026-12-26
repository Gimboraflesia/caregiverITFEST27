<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/** Bahasa akun lebih dulu, lalu pilihan di browser, lalu Indonesia. */
class SetLanguage
{
    public const COOKIE = 'cc-language';

    public const LANGUAGES = ['id', 'en'];

    /** @param  Closure(Request): Response  $next */
    public function handle(Request $request, Closure $next): Response
    {
        $language = $request->user()->language ?? $request->cookie(self::COOKIE);
        app()->setLocale(in_array($language, self::LANGUAGES, true) ? $language : 'id');

        return $next($request);
    }
}
