<?php

namespace App\Support;

use App\Models\Caregiver;
use App\Models\CaregiverCheck;
use App\Models\Feedback;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;
use Illuminate\Support\Str;

/** Data pendamping untuk tampilan. Email, telepon, dan catatan admin sengaja tidak ikut. */
class CaregiverView
{
    private const RELATIONS = ['categories:id', 'skills:id', 'areas:id', 'checks', 'feedback'];

    /** @return Collection<int, array<string, mixed>> */
    public static function listed(): Collection
    {
        return self::query()->listed()->orderBy('id')->get()->map(self::card(...))->toBase();
    }

    /** @return Builder<Caregiver> */
    public static function query(): Builder
    {
        return Caregiver::query()->with(self::RELATIONS);
    }

    /** @return array<string, mixed> */
    public static function card(Caregiver $caregiver): array
    {
        $caregiver->loadMissing(self::RELATIONS);

        return [
            ...$caregiver->only(['id', 'display_name', 'photo_url', 'headline', 'rate', 'years_exp', 'languages']),
            'availability' => (object) $caregiver->availability,
            'categories' => $caregiver->categories->modelKeys(),
            'skills' => $caregiver->skills->modelKeys(),
            'areas' => $caregiver->areas->modelKeys(),
            'checks' => (object) $caregiver->checks->mapWithKeys(fn (CaregiverCheck $c): array => [$c->kind->value => $c->status->value])->all(),
            'listed' => $caregiver->isListed(),
            'has_account' => $caregiver->user_id !== null,
            ...$caregiver->rating(),
        ];
    }

    /** @return array<string, mixed> */
    public static function passport(Caregiver $caregiver): array
    {
        return [
            ...self::card($caregiver),
            ...$caregiver->only(['bio', 'style', 'communication', 'routine', 'boundaries', 'certs', 'refs']),
            'recent_reviews' => $caregiver->feedback->where('hidden', false)->where('comment', '!=', '')->sortByDesc('id')->take(6)
                ->map(fn (Feedback $f): array => [
                    'id' => $f->id,
                    'author' => self::initialed($f->author_name),
                    'stars' => (int) round(($f->punctuality + $f->communication + $f->care + $f->compatibility) / 4),
                    'comment' => $f->comment,
                    'created_at' => $f->created_at,
                ])->values(),
        ];
    }

    /** "Dewi Anggraini" menjadi "Dewi A." supaya nama lengkap keluarga tidak terbuka. */
    private static function initialed(string $name): string
    {
        $parts = explode(' ', trim($name));

        return count($parts) > 1 ? $parts[0].' '.Str::upper(Str::substr($parts[1], 0, 1)).'.' : $parts[0];
    }
}
