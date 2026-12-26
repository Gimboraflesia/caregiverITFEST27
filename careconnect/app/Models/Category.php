<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

/**
 * @property string $id
 * @property bool $active
 */
#[Fillable(['id', 'name_en', 'name_id', 'blurb_en', 'blurb_id', 'icon', 'active'])]
class Category extends Model
{
    public $timestamps = false;

    public $incrementing = false;

    protected $keyType = 'string';

    /** @return array<string, string> */
    protected function casts(): array
    {
        return ['active' => 'boolean'];
    }

    /** @return BelongsToMany<Need, $this> */
    public function needs(): BelongsToMany
    {
        return $this->belongsToMany(Need::class)->withPivot('position')->orderByPivot('position');
    }

    /** @param  array<int, string>  $needs  id kebutuhan, sesuai urutan tampil */
    public function setNeeds(array $needs): void
    {
        $rows = [];
        foreach (array_values($needs) as $position => $need) {
            $rows[$need] = ['position' => $position];
        }
        $this->needs()->sync($rows);
    }
}
