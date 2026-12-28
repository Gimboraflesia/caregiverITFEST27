<?php

namespace Tests;

use App\Enums\BookingStatus;
use App\Enums\PaymentMethod;
use App\Enums\PaymentStatus;
use App\Models\Booking;
use App\Models\Caregiver;
use App\Models\User;
use App\Support\Jakarta;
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

    /** Pemesanan yang sudah lunas, kecuali diminta sebaliknya. */
    protected function booking(BookingStatus $status = BookingStatus::Confirmed, bool $paid = true): Booking
    {
        $booking = Booking::factory()->create(['status' => $status]);
        if ($paid) {
            $booking->payment()->update(['status' => PaymentStatus::Paid, 'method' => PaymentMethod::Transfer, 'paid_at' => now()]);
        }

        return $booking;
    }

    /** Keluarga yang sudah mengisi kebutuhan, jadi siap memesan. */
    protected function familyWithNeeds(string $recipient = 'Pak Hartono'): User
    {
        $user = User::factory()->createOne();
        $user->assessment()->create([
            'category_id' => 'elderly', 'recipient_name' => $recipient, 'recipient_age' => 78, 'relation' => 'parent', 'needs' => ['meals'],
            'days' => ['mon', 'wed'], 'shifts' => ['morning'], 'start_time' => '07:30', 'hours' => 4, 'weeks' => 3,
            'start_date' => Jakarta::today()->addDay()->toDateString(), 'area_id' => 'tebet', 'address' => 'Jl. Contoh 1', 'budget_max' => 0,
        ]);

        return $user;
    }

    protected function reportEveryVisit(Booking $booking): void
    {
        foreach ($booking->visitDates() as $date) {
            $booking->reports()->create(['report_date' => $date, 'mood' => 4, 'activities' => 'Jalan pagi', 'note' => '', 'incident_text' => '']);
        }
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
