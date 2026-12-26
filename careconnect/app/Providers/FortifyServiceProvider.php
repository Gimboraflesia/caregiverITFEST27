<?php

namespace App\Providers;

use App\Actions\Fortify\CreateNewUser;
use App\Models\Area;
use App\Models\Category;
use App\Models\Need;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Laravel\Fortify\Fortify;

class FortifyServiceProvider extends ServiceProvider
{
    public function boot(): void
    {
        Fortify::createUsersUsing(CreateNewUser::class);
        Fortify::loginView(fn () => Inertia::render('auth/login'));
        Fortify::registerView(fn () => Inertia::render('auth/register', [
            'passwordRules' => Password::defaults()->toPasswordRulesString(),
            'areas' => Area::all(),
            'categories' => Category::query()->where('active', true)->get(['id', 'name_en', 'name_id']),
            'needs' => Need::query()->whereKeyNot('other')->get(['id', 'name_en', 'name_id']),
        ]));

        RateLimiter::for('login', fn (Request $request) => Limit::perMinute(5)->by(
            Str::transliterate(Str::lower($request->string(Fortify::username())->toString()).'|'.$request->ip()),
        ));
    }
}
