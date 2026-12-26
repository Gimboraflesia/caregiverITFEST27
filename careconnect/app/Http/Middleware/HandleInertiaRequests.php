<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    /** @return array<string, mixed> */
    public function share(Request $request): array
    {
        $user = $request->user();

        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'language' => app()->getLocale(),
            'auth' => ['user' => $user?->only(['id', 'name', 'email', 'phone', 'area_id', 'role'])],
            'notifications' => fn () => $user?->notifications()->limit(20)->get(['id', 'data', 'read_at', 'created_at']) ?? [],
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
        ];
    }
}
