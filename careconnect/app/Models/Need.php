<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

/** @property string $id */
#[Fillable(['id', 'name_en', 'name_id', 'icon'])]
class Need extends Model
{
    public $timestamps = false;

    public $incrementing = false;

    protected $keyType = 'string';
}
