<?php

namespace App\Support;

use App\Models\Area;
use App\Models\Category;
use App\Models\Need;
use Illuminate\Support\Facades\Cache;

/** Area, kebutuhan, dan kategori. Dikirim sekali, lalu diingat browser antar halaman. */
class Reference
{
    private const KEY = 'reference';

    /** Nama baru yang belum tercatat di database lama. */
    private const RENAMED = [
        'transport' => ['name_en' => 'Escort to hospital', 'name_id' => 'Antar ke rumah sakit'],
        'childdev' => ['name_id' => 'Rutinitas anak dan bantuan PR sekolah'],
    ];

    /** @return array<string, mixed> */
    public static function all(): array
    {
        $reference = Cache::remember(self::KEY, 600, self::load(...));
        $reference['needs'] = array_map(fn (array $need): array => [...$need, ...self::RENAMED[$need['id']] ?? []], $reference['needs']);

        return $reference;
    }

    /** Dipanggil setelah kategori diubah. */
    public static function forget(): void
    {
        Cache::forget(self::KEY);
    }

    /** @return array<string, mixed> */
    private static function load(): array
    {
        return [
            'areas' => Area::all(['id', 'name'])->toArray(),
            'needs' => Need::all(['id', 'name_en', 'name_id', 'icon'])->toArray(),
            'categories' => Category::query()->with('needs:id')->get()->map(fn (Category $c): array => [
                ...$c->only(['id', 'name_en', 'name_id', 'blurb_en', 'blurb_id', 'icon', 'active']),
                'needs' => $c->needs->modelKeys(),
            ])->all(),
        ];
    }
}
