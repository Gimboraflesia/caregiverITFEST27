<?php

namespace Database\Factories;

use App\Enums\Role;
use App\Models\Caregiver;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\Hash;

/** @extends Factory<User> */
class UserFactory extends Factory
{
    protected static ?string $password;

    /** @return array<string, mixed> */
    public function definition(): array
    {
        return [
            'name' => fake()->name(),
            'email' => fake()->unique()->safeEmail(),
            'password' => static::$password ??= Hash::make('password'),
            'phone' => '+62 812 5550 0100',
            'role' => Role::Seeker,
        ];
    }

    public function admin(): static
    {
        return $this->state(['role' => Role::Admin]);
    }

    /** Akun pendamping lengkap dengan profil yang sudah disetujui. */
    public function caregiver(): static
    {
        return $this->state(['role' => Role::Caregiver])->has(Caregiver::factory());
    }
}
