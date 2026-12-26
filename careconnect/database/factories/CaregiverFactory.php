<?php

namespace Database\Factories;

use App\Enums\ApplicationStatus;
use App\Models\Caregiver;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Caregiver> */
class CaregiverFactory extends Factory
{
    /** @return array<string, mixed> */
    public function definition(): array
    {
        return [
            'display_name' => fake()->name(),
            'headline' => 'Home caregiver',
            'bio' => 'Calm and patient home caregiver.',
            'rate' => 80000,
            'years_exp' => 5,
            'availability' => ['mon' => ['morning']],
            'application_status' => ApplicationStatus::Approved,
        ];
    }
}
