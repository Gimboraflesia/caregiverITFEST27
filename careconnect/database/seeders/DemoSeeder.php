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

            $maya = $caregivers['cg-05'];
            $maya->user()->associate($this->user(Role::Caregiver, $maya->display_name, 'maya@careconnect.test', 'tebet'))->save();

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

        $old = $this->booking($dewi, $maya, 'Pak Hartono', -75, [...$weekdays, 'sat'], 8, BookingStatus::Completed, 'Pendamping pertama. Pindah ke kota lain.');
        $old->feedback()->create([
            'caregiver_id' => $maya->id, 'author_name' => $dewi->name, 'punctuality' => 5, 'communication' => 5, 'care' => 5, 'compatibility' => 5,
            'accuracy' => 'close', 'comment' => 'Maya baik sekali dengan ayah saya. Skornya memang pas.',
        ]);

        $current = $this->booking($dewi, $ratna, 'Pak Hartono', -18, $weekdays, 12, BookingStatus::Active, 'Demensia tahap awal dan radang sendi lutut. Tolong jaga rutinitas pagi tetap sama.');
        $goals = ['Rutinitas pagi yang tenang dan tetap', 'Jalan kaki minimal 10 menit tiap hari', 'Minum obat tepat waktu dengan nyaman'];
        $plan = $current->carePlan()->create([
            'version' => 2, 'recipient_name' => 'Pak Hartono', 'recipient_age' => 78, 'goals' => $goals,
            'updated_by' => $dewi->name, 'acknowledged_by' => $ratna->display_name, 'acknowledged_at' => now()->subDays(4),
        ]);
        $plan->versions()->create(['version' => 1, 'goals' => array_slice($goals, 0, 2), 'note' => 'Rencana dibuat', 'author_name' => $dewi->name, 'created_at' => now()->subDays(17)]);
        $plan->versions()->create(['version' => 2, 'goals' => $goals, 'note' => 'Menambah tujuan soal obat', 'author_name' => $dewi->name, 'created_at' => now()->subDays(5)]);

        $reports = [
            [4, 'Melihat album pernikahan dan cerita masa sekolah', 'Pagi berjalan baik. Sempat bingung pukul 10.45, tenang lagi setelah mendengar musik.'],
            [3, 'Mendengar keroncong sambil melipat baju', 'Hari ini lebih diam. Sarapan sedikit, tetapi minumnya cukup.', 'Terpeleset di lantai kamar mandi yang basah saat berbalik. Sempat saya pegang, tidak cedera. Keset dipindah ke depan pintu.'],
            [4, 'Jalan santai di taman, 12 menit', 'Ceria, dua kali menanyakan Dewi.'],
            [5, 'Main domino 20 menit', 'Ingatannya bagus hari ini, ingat nama tetangga.'],
        ];
        foreach ($reports as $i => $report) {
            $current->reports()->create([
                'report_date' => Jakarta::today()->subDays(4 - $i), 'mood' => $report[0], 'activities' => $report[1], 'note' => $report[2],
                'incident_severity' => isset($report[3]) ? 'minor' : null, 'incident_text' => $report[3] ?? '',
            ]);
        }

        $current->handovers()->create([
            'from_caregiver_id' => $maya->id, 'to_caregiver_id' => $ratna->id, 'created_by' => $dewi->id, 'reason' => 'Pendamping sebelumnya pindah kota',
            'rhythm' => 'Bangun sekitar 06.30. Sarapan 08.00. Paling tenang di pagi hari, bisa gelisah setelah 11.00.',
            'works' => 'Musik keroncong, teh manis, dan cerita masa beliau mengajar. Beri petunjuk pelan, satu per satu.',
            'avoid' => 'Terburu-buru, mengoreksi di depan orang lain, dan TV yang terlalu keras.',
            'health' => 'Hati-hati lantai kamar mandi, pernah terpeleset. Lutut lebih sakit setelah hujan. Alergi penisilin.',
            'family' => 'Dewi lebih suka catatan singkat tiap hari dan ditelepon bila ada yang tidak biasa.',
            'open_items' => 'Masih menimbang pegangan di kamar mandi.', 'acknowledged_at' => now()->subDays(17),
        ]);

        $this->booking($hendra, $ratna, 'Ibu Marta', 5, ['tue', 'thu'], 4, BookingStatus::Pending, 'Perlu bantuan berpindah dan pengingat obat siang.');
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
