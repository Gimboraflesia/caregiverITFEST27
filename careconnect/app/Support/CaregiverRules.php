<?php

namespace App\Support;

use App\Enums\Shift;
use App\Enums\Weekday;
use Illuminate\Validation\Rule;

/** Dipakai saat mendaftar dan saat mengubah profil. */
class CaregiverRules
{
    /** @return array<string, array<int, mixed>> */
    public static function profile(): array
    {
        return [
            'photo_url' => ['nullable', 'url:https', 'max:255'],
            'headline' => ['required', 'string', 'max:110'],
            'bio' => ['required', 'string', 'min:20', 'max:2000'],
            'rate' => ['required', 'integer', 'between:30000,300000'],
            'years_exp' => ['required', 'integer', 'between:0,50'],
            'languages' => ['sometimes', 'array', 'min:1', 'max:10'],
            'languages.*' => ['string', 'max:40', 'distinct'],
            'availability' => ['required', 'array:'.implode(',', array_column(Weekday::cases(), 'value')), 'min:1'],
            'availability.*' => ['array', 'min:1'],
            'availability.*.*' => [Rule::enum(Shift::class)],
            'categories' => ['required', 'array', 'min:1'],
            'categories.*' => ['string', 'distinct', Rule::exists('categories', 'id')->where('active', true)],
            'skills' => ['required', 'array', 'min:1'],
            'skills.*' => ['string', 'distinct', 'exists:needs,id'],
            'areas' => ['required', 'array', 'min:1'],
            'areas.*' => ['string', 'distinct', 'exists:areas,id'],
        ];
    }

    /** @return array<string, array<int, mixed>> */
    public static function passport(): array
    {
        return [
            'style' => ['nullable', 'string', 'max:1000'],
            'communication' => ['nullable', 'string', 'max:1000'],
            'routine' => ['sometimes', 'array', 'max:12'],
            'routine.*' => ['string', 'max:200'],
            'boundaries' => ['sometimes', 'array', 'max:12'],
            'boundaries.*' => ['string', 'max:200'],
            // Sertifikat: [nama, penerbit, tahun]. Referensi: [siapa, kata mereka].
            'certs' => ['sometimes', 'array', 'max:12'],
            'certs.*' => ['array', 'size:3'],
            'certs.*.0' => ['required', 'string', 'max:120'],
            'certs.*.1' => ['required', 'string', 'max:120'],
            'certs.*.2' => ['required', 'integer', 'between:1960,'.Jakarta::today()->year],
            'refs' => ['sometimes', 'array', 'max:12'],
            'refs.*' => ['array', 'size:2'],
            'refs.*.0' => ['required', 'string', 'max:120'],
            'refs.*.1' => ['required', 'string', 'max:500'],
        ];
    }
}
