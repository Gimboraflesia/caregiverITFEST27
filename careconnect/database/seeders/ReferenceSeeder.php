<?php

namespace Database\Seeders;

use App\Models\Area;
use App\Models\Category;
use App\Models\Need;
use Illuminate\Database\Seeder;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\File;

/** Area, kebutuhan, dan kategori. Aman dijalankan ulang: yang sudah ada tidak ditimpa. */
class ReferenceSeeder extends Seeder
{
    public function run(): void
    {
        $data = File::json(database_path('data/reference.json'));

        foreach ($data['areas'] as $area) {
            Area::query()->firstOrCreate(['id' => $area['id']], $area);
        }
        foreach ($data['needs'] as $need) {
            Need::query()->firstOrCreate(['id' => $need['id']], $need);
        }
        foreach ($data['categories'] as $row) {
            $category = Category::query()->firstOrCreate(['id' => $row['id']], Arr::except($row, 'needs'));
            if ($category->wasRecentlyCreated) {
                $category->setNeeds($row['needs']);
            }
        }
    }
}
