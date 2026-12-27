<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Support\Reference;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class CategoryController extends Controller
{
    /** Membuat atau mengubah kategori. Kategori lama dinonaktifkan, tidak dihapus, karena dipakai riwayat booking. */
    public function save(Request $request, string $id): RedirectResponse
    {
        $request->merge(['id' => $id]);
        $data = $request->validate([
            'id' => ['required', 'string', 'max:40', 'regex:/^[a-z0-9]+(-[a-z0-9]+)*$/'],
            'name_en' => ['required', 'string', 'max:80'],
            'name_id' => ['required', 'string', 'max:80'],
            'blurb_en' => ['nullable', 'string', 'max:255'],
            'blurb_id' => ['nullable', 'string', 'max:255'],
            'icon' => ['nullable', 'string', 'max:40'],
            'active' => ['required', 'boolean'],
            'needs' => ['required', 'array', 'min:1'],
            'needs.*' => ['distinct', 'exists:needs,id'],
        ]);

        DB::transaction(function () use ($id, $data, $request): void {
            $category = Category::query()->updateOrCreate(['id' => $id], [
                'name_en' => $data['name_en'], 'name_id' => $data['name_id'],
                'blurb_en' => $data['blurb_en'] ?? '', 'blurb_id' => $data['blurb_id'] ?? '',
                'icon' => $data['icon'] ?? 'heart', 'active' => $request->boolean('active'),
            ]);
            $category->setNeeds($data['needs']);
        });
        Reference::forget();

        return $this->done('category_saved');
    }
}
