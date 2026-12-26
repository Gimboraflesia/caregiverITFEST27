<?php

namespace App\Actions\Caregiver;

use App\Models\Caregiver;
use App\Models\User;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;

class SaveCaregiverProfile
{
    /** @param  array<string, mixed>  $data  sudah divalidasi */
    public function __invoke(User $user, array $data): Caregiver
    {
        $fields = Arr::only($data, ['photo_url', 'headline', 'bio', 'rate', 'years_exp', 'languages', 'availability', 'style', 'communication', 'routine', 'boundaries', 'certs', 'refs']);

        foreach (['photo_url', 'style', 'communication'] as $optional) {
            if (array_key_exists($optional, $fields)) {
                $fields[$optional] ??= '';
            }
        }

        return DB::transaction(function () use ($user, $data, $fields): Caregiver {
            $caregiver = $user->caregiver()->firstOrNew();
            $caregiver->fill([...$fields, 'display_name' => $user->name])->save();
            $caregiver->categories()->sync($data['categories']);
            $caregiver->skills()->sync($data['skills']);
            $caregiver->areas()->sync($data['areas']);

            return $caregiver;
        });
    }
}
