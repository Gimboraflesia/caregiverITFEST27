<?php

namespace Database\Seeders;

use App\Enums\ApplicationStatus;
use App\Enums\BookingStatus;
use App\Enums\PaymentMethod;
use App\Enums\PaymentStatus;
use App\Enums\Role;
use App\Models\Booking;
use App\Models\Caregiver;
use App\Models\User;
use App\Support\Jakarta;
use Illuminate\Database\Seeder;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use RuntimeException;

/** Orang, pendamping, dan pemesanan fiktif dari prototipe lama. Tanggalnya mengikuti hari seeder dijalankan. */
class DemoSeeder extends Seeder
{
    private string $password;

    public function run(): void
    {
        if (Caregiver::query()->exists()) {
            return;
        }

        $password = config('app.demo_password');

        if (! is_string($password) || $password === '') {
            throw new RuntimeException('Isi DEMO_PASSWORD di .env dulu. Kata sandi ini dipakai semua akun demo.');
        }

        $this->password = $password;

        DB::transaction(function (): void {
            $caregivers = $this->caregivers();
            $dewi = $this->user(Role::Seeker, 'Dewi Anggraini', 'keluarga@careconnect.test', 'tebet');
            $hendra = $this->user(Role::Seeker, 'Hendra Tanoto', 'hendra@careconnect.test', 'menteng');
            $this->user(Role::Admin, 'Care Team Admin', 'admin@careconnect.test');
            $ratna = $caregivers['cg-02'];
            $ratna->user()->associate($this->user(Role::Caregiver, $ratna->display_name, 'pendamping@careconnect.test', 'tebet'))->save();

            $this->bookings($dewi, $hendra, $caregivers);
        });
    }

    private function user(Role $role, string $name, string $email, ?string $area = null): User
    {
        $user = new User(['name' => $name, 'email' => $email, 'password' => $this->password, 'phone' => '+62 812 5550 0142', 'area_id' => $area]);
        $user->role = $role;
        $user->save();

        return $user;
    }

    /** @return array<string, Caregiver> */
    private function caregivers(): array
    {
        $caregivers = [];

        foreach (File::json(database_path('data/caregivers.json')) as $row) {
            $caregiver = (new Caregiver)->forceFill([
                ...Arr::except($row, ['key', 'categories', 'skills', 'areas', 'checks']),
                'application_status' => ApplicationStatus::Approved,
                'reviewed_at' => now(),
            ]);
            $caregiver->save();
            $caregiver->categories()->sync($row['categories']);
            $caregiver->skills()->sync($row['skills']);
            $caregiver->areas()->sync($row['areas']);
            foreach ($row['checks'] as $kind => $status) {
                $caregiver->checks()->create(['kind' => $kind, 'status' => $status]);
            }
            $caregivers[$row['key']] = $caregiver;
        }

        return $caregivers;
    }

    /** @param  array<string, Caregiver>  $caregivers */
    private function bookings(User $dewi, User $hendra, array $caregivers): void
    {
        $ratna = $caregivers['cg-02'];
        $maya = $caregivers['cg-05'];
        $weekdays = ['mon', 'tue', 'wed', 'thu', 'fri'];

        $old = $this->booking($dewi, $maya, 'Pak Hartono', -75, [...$weekdays, 'sat'], 8, BookingStatus::Completed, 'First caregiver. Moved to another city.');
        $old->feedback()->create([
            'caregiver_id' => $maya->id, 'author_name' => $dewi->name, 'punctuality' => 5, 'communication' => 5, 'care' => 5, 'compatibility' => 5,
            'accuracy' => 'close', 'comment' => 'Maya was wonderful with my father. The score predicted it well.',
        ]);

        $current = $this->booking($dewi, $ratna, 'Pak Hartono', -18, $weekdays, 12, BookingStatus::Active, 'Early-stage dementia, knee arthritis. Please keep the morning routine consistent.');
        $goals = ['Keep a calm, predictable morning routine', 'Walk at least 10 minutes every day', 'Take medication on time without distress'];
        $plan = $current->carePlan()->create([
            'version' => 2, 'recipient_name' => 'Pak Hartono', 'recipient_age' => 78, 'goals' => $goals,
            'updated_by' => $dewi->name, 'acknowledged_by' => $ratna->display_name, 'acknowledged_at' => now()->subDays(4),
        ]);
        $plan->versions()->create(['version' => 1, 'goals' => array_slice($goals, 0, 2), 'note' => 'Plan created', 'author_name' => $dewi->name, 'created_at' => now()->subDays(17)]);
        $plan->versions()->create(['version' => 2, 'goals' => $goals, 'note' => 'Added medication goal', 'author_name' => $dewi->name, 'created_at' => now()->subDays(5)]);

        $reports = [
            [4, 'Looked at wedding album and talked about school days', 'Good morning overall. A little confused at 10:45, settled with music.'],
            [3, 'Listened to keroncong while folding laundry', 'Quiet today. Ate less breakfast but drank well.', 'Slipped on a wet bathroom tile while turning. Held him, no injury. Mat moved to the doorway.'],
            [4, 'Short walk in the garden, 12 minutes', 'Cheerful, asked about Dewi twice.'],
            [5, 'Played dominoes for 20 minutes', 'Very sharp today, remembered the neighbour’s name.'],
        ];
        foreach ($reports as $i => $report) {
            $current->reports()->create([
                'report_date' => Jakarta::today()->subDays(4 - $i), 'mood' => $report[0], 'activities' => $report[1], 'note' => $report[2],
                'incident_severity' => isset($report[3]) ? 'minor' : null, 'incident_text' => $report[3] ?? '',
            ]);
        }

        $current->handovers()->create([
            'from_caregiver_id' => $maya->id, 'to_caregiver_id' => $ratna->id, 'created_by' => $dewi->id, 'reason' => 'Previous caregiver relocated',
            'rhythm' => 'Wakes around 06:30. Breakfast at 08:00. Calmest in the morning, can become anxious after 11:00.',
            'works' => 'Keroncong music, sweet tea, asking about his years as a teacher. Slow, one-step instructions.',
            'avoid' => 'Rushing, correcting him in front of others, the TV on loud.',
            'health' => 'Watch the bathroom floor: he slipped once. Knee pain is worse after rain. Penicillin allergy.',
            'family' => 'Dewi prefers a short written note each day and a call for anything unusual.',
            'open_items' => 'Still deciding on a grab rail in the bathroom.', 'acknowledged_at' => now()->subDays(17),
        ]);

        $this->booking($hendra, $ratna, 'Ibu Marta', 5, ['tue', 'thu'], 4, BookingStatus::Pending, 'Needs help with transfers and afternoon medication reminders.');
    }

    /** @param  list<string>  $days */
    private function booking(User $seeker, Caregiver $caregiver, string $recipient, int $startsIn, array $days, int $weeks, BookingStatus $status, string $notes): Booking
    {
        $booking = Booking::create([
            'seeker_id' => $seeker->id, 'seeker_name' => $seeker->name, 'seeker_phone' => $seeker->phone, 'address' => 'Jl. Contoh No. 1, Jakarta (fiktif)',
            'caregiver_id' => $caregiver->id, 'category_id' => 'elderly', 'recipient_name' => $recipient, 'start_date' => Jakarta::today()->addDays($startsIn),
            'days' => $days, 'shift' => 'morning', 'start_time' => '07:00', 'hours' => 4, 'weeks' => $weeks, 'area_id' => $seeker->area_id, 'notes' => $notes,
            'rate' => $caregiver->rate, 'est_cost' => $caregiver->rate * 4 * count($days) * $weeks, 'status' => $status,
        ]);

        $path = match ($status) {
            BookingStatus::Completed => [BookingStatus::Pending, BookingStatus::Confirmed, BookingStatus::Active, BookingStatus::Completed],
            BookingStatus::Active => [BookingStatus::Pending, BookingStatus::Confirmed, BookingStatus::Active],
            default => [BookingStatus::Pending],
        };
        foreach ($path as $step) {
            $booking->log($step, $step === BookingStatus::Pending ? $seeker->name : $caregiver->display_name);
        }

        $booking->payment()->create($status === BookingStatus::Pending ? [] : [
            'status' => PaymentStatus::Paid, 'method' => PaymentMethod::Transfer, 'reference' => 'CC-DEMO-'.(1000 + $booking->id), 'recorded_at' => now(), 'paid_at' => now(),
        ]);

        return $booking;
    }
}
