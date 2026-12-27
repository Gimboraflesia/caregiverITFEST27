<?php

namespace App\Http\Middleware;

use App\Models\Message;
use App\Models\User;
use App\Support\Reference;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Inertia\Inertia;
use Inertia\Middleware;
use Inertia\OnceProp;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    /** @return array<string, OnceProp> */
    public function shareOnce(Request $request): array
    {
        // Admin yang sedang mengatur kategori harus selalu melihat data terbaru.
        return ['reference' => Inertia::once(Reference::all(...))->until(600)->fresh($request->is('admin/categories*'))];
    }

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
            'chats' => fn () => $user === null || $user->isAdmin() ? [] : $this->unreadChats($user),
        ];
    }

    /**
     * Pesan yang belum dibuka, satu baris per percakapan.
     *
     * @return list<array<string, mixed>>
     */
    private function unreadChats(User $user): array
    {
        return array_values(Message::query()->unreadBy($user)->with('sender:id,name')->latest('id')->limit(100)->get()
            ->groupBy('booking_id')->map(fn (Collection $messages): array => [
                ...$messages->firstOrFail()->only(['id', 'booking_id', 'created_at']),
                'sender' => $messages->firstOrFail()->sender->name,
                'count' => $messages->count(),
            ])->all());
    }
}
