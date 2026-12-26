<?php

namespace App\Support;

use App\Models\Area;
use App\Models\Category;
use App\Models\Need;

/** Area, kebutuhan, dan kategori. Dikirim sekali, lalu diingat browser antar halaman. */
class Reference
{
    /** @return array<string, mixed> */
    public static function all(): array
    {
        return [
            'areas' => Area::all(['id', 'name']),
            'needs' => Need::all(['id', 'name_en', 'name_id', 'icon']),
            'categories' => Category::query()->with('needs:id')->get()->map(fn (Category $c): array => [
                ...$c->only(['id', 'name_en', 'name_id', 'blurb_en', 'blurb_id', 'icon', 'active']),
                'needs' => $c->needs->modelKeys(),
            ]),
        ];
    }
}
