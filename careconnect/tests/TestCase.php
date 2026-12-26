<?php

namespace Tests;

use App\Enums\BookingStatus;
use App\Models\Booking;
use App\Models\Caregiver;
use App\Models\User;
use Database\Seeders\ReferenceSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Foundation\Testing\TestCase as BaseTestCase;

abstract class TestCase extends BaseTestCase
{
    use RefreshDatabase;

    protected string $seeder = ReferenceSeeder::class;

    protected bool $seed = true;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
    }

    protected function booking(BookingStatus $status = BookingStatus::Confirmed): Booking
    {
        return Booking::factory()->create(['status' => $status]);
    }

    protected function caregiverOf(Booking $booking): User
    {
        return User::query()->findOrFail($booking->caregiver->user_id);
    }

    protected function caregiver(): Caregiver
    {
        return User::factory()->caregiver()->createOne()->caregiver()->firstOrFail();
    }
}
