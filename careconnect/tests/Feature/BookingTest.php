<?php

namespace Tests\Feature;

use App\Enums\BookingStatus;
use App\Models\Booking;
use App\Models\User;
use App\Support\Jakarta;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class BookingTest extends TestCase
{
    /** @return array<string, mixed> */
    private function input(): array
    {
        return [
            'seeker_phone' => '081255500142', 'category_id' => 'elderly',
        ];
    }

    /**
     * @param  array<string, mixed>  $changes
     * @return array<string, mixed>
     */
    private function needs(array $changes = []): array
    {
        return [
            'category_id' => 'elderly', 'recipient_name' => 'Pak Hartono', 'recipient_age' => 78, 'relation' => 'parent', 'needs' => ['meals'],
            'days' => ['wed', 'mon'], 'start_time' => '07:30', 'hours' => 4, 'weeks' => 3, 'start_date' => Jakarta::today()->addDays(2)->toDateString(), 'area_id' => 'tebet', 'address' => 'Jl. Contoh 1', 'budget_max' => 0,
            ...$changes,
        ];
    }

    public function test_a_booking_is_priced_by_the_server_and_notifies_the_caregiver(): void
    {
        $caregiver = $this->caregiver();
        $this->actingAs($seeker = $this->familyWithNeeds())
            ->post("/caregivers/{$caregiver->id}/bookings", [...$this->input(), 'rate' => 1, 'est_cost' => 1, 'status' => 'completed', 'hours' => 1, 'weeks' => 1, 'address' => 'Alamat lain', 'area_id' => null])->assertSessionHasNoErrors();

        $booking = Booking::query()->sole();
        $this->assertEquals([80000, 80000 * 4 * 2 * 3, BookingStatus::Pending, ['mon', 'wed'], $seeker->id], [$booking->rate, $booking->est_cost, $booking->status, $booking->days, $booking->seeker_id]);
        $this->assertSame(['07:30', 'morning', 78, ['meals']], [$booking->start_time, $booking->shift, $booking->recipient_age, $booking->needs]);
        $this->assertSame(['Jl. Contoh 1', 'tebet'], [$booking->address, $booking->area_id]);
        $this->actingAs($caregiver->user()->firstOrFail())->get("/bookings/{$booking->id}")
            ->assertInertia(fn ($page) => $page->where('booking.recipient_age', 78)->where('booking.needs', ['meals'])->where('booking.hours', 4));
        $this->assertSame('booking_requested', $caregiver->user?->notifications()->sole()->data['kind']);
    }

    public function test_today_in_jakarta_is_too_early(): void
    {
        $this->travelTo('2026-12-26 18:00:00'); // sudah 27 Desember di Jakarta
        $this->actingAs($this->familyWithNeeds())->put('/assessment', $this->needs(['start_date' => '2026-12-27']))->assertSessionHasErrors('start_date');
        $this->put('/assessment', $this->needs(['address' => '']))->assertSessionHasErrors('address');
        $this->put('/assessment', $this->needs(['start_date' => '2026-12-28']))->assertSessionHasNoErrors();
    }

    public function test_needs_that_are_incomplete_or_have_passed_must_be_filled_in_again(): void
    {
        $caregiver = $this->caregiver();
        $seeker = $this->familyWithNeeds();
        $book = fn () => $this->actingAs($seeker)->get("/caregivers/{$caregiver->id}/book");
        $book()->assertOk();
        foreach ([['address' => null], ['start_time' => null], ['weeks' => null], ['start_date' => null], ['start_date' => Jakarta::today()->toDateString()]] as $missing) {
            $before = $seeker->assessment()->firstOrFail();
            $seeker->assessment()->update($missing);
            $book()->assertRedirect("/assessment?caregiver={$caregiver->id}");
            $seeker->assessment()->update(['address' => $before->address, 'start_time' => $before->start_time, 'weeks' => $before->weeks, 'start_date' => $before->start_date?->toDateString()]);
        }
        $book()->assertOk();
    }

    #[DataProvider('startTimes')]
    public function test_the_part_of_the_day_follows_the_start_time(string $time, string $shift): void
    {
        $this->actingAs($seeker = User::factory()->createOne())->put('/assessment', $this->needs(['start_time' => $time]))->assertSessionHasNoErrors();
        $this->assertSame([$shift], $seeker->assessment()->firstOrFail()->shifts);
    }

    /** @return array<string, array{string, string}> */
    public static function startTimes(): array
    {
        return ['pagi' => ['06:00', 'morning'], 'siang' => ['11:00', 'afternoon'], 'sore' => ['18:30', 'evening'], 'malam' => ['19:00', 'night'], 'dini hari' => ['05:30', 'night']];
    }

    public function test_every_booking_starts_from_the_needs_of_the_person(): void
    {
        $caregiver = $this->caregiver();
        $book = "/caregivers/{$caregiver->id}/book";
        $store = "/caregivers/{$caregiver->id}/bookings";
        $needsFirst = "/assessment?caregiver={$caregiver->id}";
        $needs = $this->needs();
        $blocked = function () use ($book, $store, $needsFirst): void {
            $before = Booking::query()->count();
            $this->get($book)->assertRedirect($needsFirst);
            $this->post($store, $this->input())->assertRedirect($needsFirst);
            $this->assertSame($before, Booking::query()->count());
        };

        // Akun baru: kebutuhan dulu, lalu kembali ke pendamping yang tadi dipilih.
        $this->actingAs($seeker = User::factory()->createOne());
        $blocked();
        $this->get($needsFirst)->assertInertia(fn ($page) => $page->where('assessment', null)->where('caregiver.id', $caregiver->id));
        $this->put($needsFirst, $needs)->assertRedirect($book);
        $this->get($book)->assertOk();
        $this->travel(5)->seconds();
        $this->post($store, [...$this->input(), 'recipient_name' => 'Nama lain'])->assertSessionHasNoErrors();
        $this->assertSame('Pak Hartono', $seeker->bookings()->sole()->recipient_name);

        // Pemesanan berikutnya untuk orang yang sama: cukup dikonfirmasi tanpa perubahan.
        $this->travel(1)->minutes();
        $blocked();
        $this->put($needsFirst, $needs)->assertRedirect($book);
        $this->travel(5)->seconds();
        $this->post($store, $this->input())->assertSessionHasNoErrors();

        // Untuk orang lain. Pemesanan lama tetap memakai nama lamanya.
        $this->travel(1)->minutes();
        $blocked();
        $this->put('/assessment', [...$needs, 'recipient_name' => 'Ibu Sari'])->assertRedirect('/matches');
        $this->travel(5)->seconds();
        $this->post($store, $this->input())->assertSessionHasNoErrors();
        $this->assertSame(['Pak Hartono', 'Pak Hartono', 'Ibu Sari'], $seeker->bookings()->orderBy('id')->pluck('recipient_name')->all());
        $blocked();
    }

    public function test_only_families_can_book_and_only_listed_caregivers(): void
    {
        $caregiver = $this->caregiver();
        foreach ([User::factory()->admin()->createOne(), User::factory()->caregiver()->createOne()] as $user) {
            $this->actingAs($user)->post("/caregivers/{$caregiver->id}/bookings", $this->input())->assertForbidden();
        }
        $caregiver->forceFill(['application_status' => 'pending'])->save();
        $this->actingAs(User::factory()->createOne())->post("/caregivers/{$caregiver->id}/bookings", $this->input())->assertSessionHasErrors('booking');
        $this->assertDatabaseEmpty('bookings');
    }

    /** @return array<string, array{string, string, list<string>}> */
    public static function transitions(): array
    {
        $all = ['pending', 'confirmed', 'active', 'completed', 'declined', 'cancelled'];
        $allowed = [
            'seeker' => ['pending' => ['cancelled'], 'confirmed' => ['cancelled']],
            'caregiver' => ['pending' => ['confirmed', 'declined'], 'confirmed' => ['active'], 'active' => ['completed']],
        ];
        $cases = [];
        foreach ($all as $from) {
            foreach (['seeker', 'caregiver', 'admin'] as $role) {
                $cases["$role dari $from"] = [$role, $from, $role === 'admin' ? array_values(array_diff($all, [$from])) : $allowed[$role][$from] ?? []];
            }
        }

        return $cases;
    }

    /** @param  list<string>  $allowed */
    #[DataProvider('transitions')]
    public function test_status_rules(string $role, string $from, array $allowed): void
    {
        foreach (BookingStatus::cases() as $to) {
            $booking = $this->booking(BookingStatus::from($from));
            $this->reportEveryVisit($booking);
            $user = match ($role) {
                'seeker' => $booking->seeker, 'caregiver' => $this->caregiverOf($booking), default => User::factory()->admin()->createOne(),
            };
            $response = $this->actingAs($user)->patch("/bookings/{$booking->id}/status", ['status' => $to->value]);
            if (in_array($to->value, $allowed, true)) {
                $response->assertSessionHasNoErrors();
                $this->assertSame($to, $booking->refresh()->status);
                $this->assertSame($user->name, $booking->events()->sole()->actor_name);
            } else {
                $response->assertSessionHasErrors('booking');
                $this->assertSame($from, $booking->refresh()->status->value);
            }
        }
    }

    public function test_outsiders_cannot_touch_a_booking(): void
    {
        $booking = $this->booking();
        $calls = [
            ['patch', 'status', ['status' => 'cancelled']], ['post', 'payment', ['method' => 'cash']], ['post', 'payment/cash', []], ['post', 'messages', ['body' => 'halo']],
            ['put', 'plan', ['recipient_name' => 'X', 'goals' => ['Y']]], ['post', 'plan/acknowledge', ['version' => 1]],
            ['post', 'reports', []], ['post', 'handovers', []], ['post', 'feedback', []], ['post', 'complaints', []],
        ];
        foreach ([User::factory()->createOne(), User::factory()->caregiver()->createOne()] as $user) {
            foreach ($calls as [$method, $path, $data]) {
                $this->actingAs($user)->{$method}("/bookings/{$booking->id}/$path", $data)->assertForbidden();
            }
        }
        // Admin boleh mengubah status, tetapi tidak ikut chat, rencana, atau laporan.
        $this->actingAs(User::factory()->admin()->createOne());
        foreach (array_slice($calls, 1) as [$method, $path, $data]) {
            $this->{$method}("/bookings/{$booking->id}/$path", $data)->assertForbidden();
        }
    }

    public function test_demo_payment_flow(): void
    {
        $booking = $this->booking(paid: false);
        $caregiver = $this->caregiverOf($booking);
        $this->actingAs($caregiver)->post("/bookings/{$booking->id}/payment/cash")->assertSessionHasErrors('booking');
        $this->actingAs($booking->seeker)->post("/bookings/{$booking->id}/payment", ['method' => 'cash'])->assertSessionHasNoErrors();
        $this->assertSame('cash_due', $booking->payment()->sole()->status->value);
        $this->post("/bookings/{$booking->id}/payment", ['method' => 'cash'])->assertSessionHasErrors('booking');
        $this->post("/bookings/{$booking->id}/payment/cash")->assertForbidden();
        $this->actingAs($caregiver)->post("/bookings/{$booking->id}/payment/cash")->assertSessionHasNoErrors();
        $this->assertSame('paid', $booking->payment()->sole()->status->value);
        $this->actingAs($booking->seeker)->post("/bookings/{$booking->id}/payment", ['method' => 'transfer'])->assertSessionHasErrors('booking');

        // Tunai yang belum diterima boleh diganti ke cara lain.
        $transfer = $this->booking(paid: false);
        $this->actingAs($transfer->seeker)->post("/bookings/{$transfer->id}/payment", ['method' => 'cash'])->assertSessionHasNoErrors();
        $this->post("/bookings/{$transfer->id}/payment", ['method' => 'transfer'])->assertSessionHasNoErrors();
        $this->assertNotNull($transfer->payment()->sole()->paid_at);
    }

    public function test_care_stays_closed_until_the_booking_is_paid(): void
    {
        $booking = $this->booking(paid: false);
        $url = "/bookings/{$booking->id}";
        $caregiver = $this->caregiverOf($booking);
        $plan = ['recipient_name' => 'Pak Hartono', 'goals' => ['Jalan pagi']];
        $report = ['report_date' => Jakarta::today()->toDateString(), 'mood' => 4, 'activities' => 'Jalan pagi'];
        $locked = function () use ($url, $caregiver, $booking, $plan, $report): void {
            foreach ([$caregiver, User::factory()->admin()->createOne()] as $user) {
                $this->actingAs($user)->patch("$url/status", ['status' => 'active'])->assertSessionHasErrors(['booking' => __('care.payment_required')]);
            }
            $this->patch("$url/status", ['status' => 'completed'])->assertSessionHasErrors('booking');
            $this->actingAs($caregiver)->post("$url/reports", $report)->assertForbidden();
            $this->post("$url/handovers", ['reason' => 'Cuti', 'works' => 'Musik'])->assertForbidden();
            $this->get("$url/care")->assertRedirect($url);
            $this->get('/care')->assertInertia(fn ($page) => $page->component('care/empty'));
            $this->actingAs($booking->seeker)->put("$url/plan", $plan)->assertForbidden();
            $this->get($url)->assertInertia(fn ($page) => $page->where('booking.can.readCare', false)->where('booking.can.message', false));
            $this->assertSame(BookingStatus::Confirmed, $booking->refresh()->status);
        };

        $locked();
        $this->get('/dashboard')->assertInertia(fn ($page) => $page->has('toPay', 1)->where('steps.paid', false));
        $this->post("$url/messages", ['body' => 'halo'])->assertForbidden();
        $this->get("$url/chat")->assertForbidden();
        $this->post("$url/payment", ['method' => 'cash'])->assertSessionHasNoErrors();
        $locked();

        $this->actingAs($caregiver)->post("$url/payment/cash")->assertSessionHasNoErrors();
        $this->actingAs($booking->seeker)->get('/dashboard')->assertInertia(fn ($page) => $page->has('toPay', 0)->where('steps.paid', true));
        $this->post("$url/messages", ['body' => 'Sudah saya bayar'])->assertSessionHasNoErrors();
        $this->put("$url/plan", $plan)->assertSessionHasNoErrors();
        $this->actingAs($caregiver)->patch("$url/status", ['status' => 'active'])->assertSessionHasNoErrors();
        $this->post("$url/reports", $report)->assertSessionHasNoErrors();
    }

    public function test_care_that_already_runs_is_not_locked_by_an_old_unpaid_booking(): void
    {
        $booking = $this->booking(BookingStatus::Active, paid: false);
        $this->reportEveryVisit($booking);
        $this->actingAs($this->caregiverOf($booking))->get("/bookings/{$booking->id}/care")->assertOk();
        $this->patch("/bookings/{$booking->id}/status", ['status' => 'completed'])->assertSessionHasNoErrors();
        $this->actingAs($booking->seeker)->post("/bookings/{$booking->id}/payment", ['method' => 'transfer'])->assertSessionHasNoErrors();
    }

    public function test_care_is_finished_only_after_every_visit_has_a_report(): void
    {
        $this->travelTo('2026-12-23 03:00:00'); // Rabu
        $booking = $this->booking(BookingStatus::Active);
        $booking->update(['start_date' => '2026-12-14', 'days' => ['mon', 'wed'], 'weeks' => 2]);
        $url = "/bookings/{$booking->id}";
        $finish = fn (array $data = []) => $this->patch("$url/status", ['status' => 'completed', ...$data]);
        $report = fn (string $date) => $this->post("$url/reports", ['report_date' => $date, 'mood' => 4, 'activities' => 'Jalan pagi'])->assertSessionHasNoErrors();
        $refused = ['booking' => __('care.reports_missing')];

        $this->assertSame(['2026-12-14', '2026-12-16', '2026-12-21', '2026-12-23'], $booking->visitDates());
        $this->actingAs($this->caregiverOf($booking));
        $report('2026-12-14');
        $report('2026-12-15'); // di luar jadwal, tidak menggantikan kunjungan lain
        $this->get($url)->assertInertia(fn ($page) => $page->where('booking.visits', ['total' => 4, 'past' => ['2026-12-16', '2026-12-21'], 'ahead' => ['2026-12-23']]));

        // Kunjungan yang sudah lewat tetap harus dilaporkan, juga kalau berhenti lebih awal.
        $finish()->assertSessionHasErrors($refused);
        $finish(['early' => true, 'note' => 'Pindah kota'])->assertSessionHasErrors($refused);
        $report('2026-12-16');
        $report('2026-12-21');
        $finish()->assertSessionHasErrors($refused);
        $finish(['early' => true])->assertSessionHasErrors('note');
        $this->assertSame(BookingStatus::Active, $booking->refresh()->status);

        $report('2026-12-23');
        $finish()->assertSessionHasNoErrors();
        $this->assertSame(BookingStatus::Completed, $booking->refresh()->status);
        $this->actingAs($booking->seeker)->get($url)->assertInertia(fn ($page) => $page->where('booking.visits', null));
    }

    public function test_care_can_end_early_with_a_reason(): void
    {
        $booking = $this->booking(BookingStatus::Active); // semua kunjungannya masih nanti
        $this->actingAs($this->caregiverOf($booking))->patch("/bookings/{$booking->id}/status", ['status' => 'completed', 'early' => true, 'note' => 'Diganti Maya'])->assertSessionHasNoErrors();
        $this->assertSame([BookingStatus::Completed, 'Diganti Maya'], [$booking->refresh()->status, $booking->events()->sole()->note]);
    }

    public function test_chat_payment_and_plan_open_after_confirmation(): void
    {
        $booking = $this->booking(BookingStatus::Pending);
        $this->actingAs($booking->seeker);
        $this->post("/bookings/{$booking->id}/messages", ['body' => 'halo'])->assertForbidden();
        $this->post("/bookings/{$booking->id}/payment", ['method' => 'cash'])->assertForbidden();
        $this->put("/bookings/{$booking->id}/plan", ['recipient_name' => 'X', 'goals' => ['Y']])->assertForbidden();
        $booking->update(['status' => BookingStatus::Confirmed]);
        $this->post("/bookings/{$booking->id}/messages", ['body' => 'halo'])->assertSessionHasNoErrors();
        $this->assertSame($booking->seeker_id, $booking->messages()->sole()->sender_id);
    }

    public function test_an_incoming_message_shows_up_until_the_chat_is_opened(): void
    {
        $booking = $this->booking();
        $caregiver = $this->caregiverOf($booking);
        $chats = fn (User $user, int $count) => $this->actingAs($user)->get('/dashboard')->assertInertia(fn ($page) => $page->has('chats', $count));
        $say = fn (string $body) => $this->actingAs($booking->seeker)->post("/bookings/{$booking->id}/messages", ['body' => $body])->assertSessionHasNoErrors();
        $say('halo');
        $say('besok jam berapa?');

        $chats($booking->seeker, 0);
        $chats(User::factory()->caregiver()->createOne(), 0);
        $chats(User::factory()->admin()->createOne(), 0);
        $chats($caregiver, 1)->assertInertia(fn ($page) => $page->where('chats.0.count', 2)->where('chats.0.booking_id', $booking->id)->where('chats.0.sender', $booking->seeker->name));

        $this->actingAs($booking->seeker)->get("/bookings/{$booking->id}/chat")->assertOk();
        $chats($caregiver, 1);
        $this->get("/bookings/{$booking->id}/chat")->assertInertia(fn ($page) => $page->has('chats', 0)->has('messages', 2));
        $say('terima kasih');
        $chats($caregiver, 1);
        $this->put('/notifications/read')->assertRedirect();
        $chats($caregiver, 0);
    }

    public function test_the_booking_list_only_shows_bookings_the_user_may_see(): void
    {
        $mine = $this->booking();
        $this->booking();
        $count = fn (User $user, int $n) => $this->actingAs($user)->get('/bookings')->assertInertia(fn ($page) => $page->component('bookings/index')->has('bookings.data', $n)->where('counts.all', $n));
        $count($mine->seeker, 1);
        $count($this->caregiverOf($mine), 1);
        $count(User::factory()->createOne(), 0);
        $count(User::factory()->admin()->createOne(), 2);
    }
}
