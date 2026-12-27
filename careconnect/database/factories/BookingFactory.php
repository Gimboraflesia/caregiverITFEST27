<?php

namespace Database\Factories;

use App\Enums\BookingStatus;
use App\Models\Booking;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Booking> */
class BookingFactory extends Factory
{
    /** @return array<string, mixed> */
    public function definition(): array
    {
        return [
            'seeker_id' => User::factory(),
            'seeker_name' => 'Dewi',
            'seeker_phone' => '+62 812 5550 0100',
            'address' => 'Jl. Contoh 1, Jakarta',
            'caregiver_id' => fn () => User::factory()->caregiver()->create()->caregiver?->id,
            'category_id' => 'elderly',
            'recipient_name' => 'Pak Hartono',
            'recipient_age' => 78,
            'needs' => ['meals'],
            'start_date' => now()->addDays(3)->toDateString(),
            'days' => ['mon', 'wed'],
            'shift' => 'morning',
            'start_time' => '07:00',
            'hours' => 4,
            'weeks' => 2,
            'rate' => 80000,
            'est_cost' => 1280000,
            'status' => BookingStatus::Pending,
        ];
    }

    public function configure(): static
    {
        return $this->afterCreating(fn (Booking $booking) => $booking->payment()->create());
    }
}
