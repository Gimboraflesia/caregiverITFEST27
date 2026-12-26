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
            'seeker_phone' => '081255500142', 'address' => 'Jl. Contoh 1', 'category_id' => 'elderly', 'recipient_name' => 'Pak Hartono',
            'start_date' => Jakarta::today()->addDay()->toDateString(), 'days' => ['wed', 'mon'], 'shift' => 'morning', 'start_time' => '07:00', 'hours' => 4, 'weeks' => 3, 'area_id' => 'tebet',
        ];
    }

    public function test_a_booking_is_priced_by_the_server_and_notifies_the_caregiver(): void
    {
        $caregiver = $this->caregiver();
        $this->actingAs($seeker = User::factory()->createOne())
            ->post("/caregivers/{$caregiver->id}/bookings", [...$this->input(), 'rate' => 1, 'est_cost' => 1, 'status' => 'completed'])->assertSessionHasNoErrors();

        $booking = Booking::query()->sole();
        $this->assertEquals([80000, 80000 * 4 * 2 * 3, BookingStatus::Pending, ['mon', 'wed'], $seeker->id], [$booking->rate, $booking->est_cost, $booking->status, $booking->days, $booking->seeker_id]);
        $this->assertSame('booking_requested', $caregiver->user?->notifications()->sole()->data['kind']);
    }

    public function test_today_in_jakarta_is_too_early(): void
    {
        $this->travelTo('2026-12-26 18:00:00'); // sudah 27 Desember di Jakarta
        $caregiver = $this->caregiver();
        $this->actingAs(User::factory()->createOne());
        $this->post("/caregivers/{$caregiver->id}/bookings", [...$this->input(), 'start_date' => '2026-12-27'])->assertSessionHasErrors('start_date');
        $this->post("/caregivers/{$caregiver->id}/bookings", [...$this->input(), 'start_date' => '2026-12-28'])->assertSessionHasNoErrors();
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
        $booking = $this->booking();
        $caregiver = $this->caregiverOf($booking);
        $this->actingAs($caregiver)->post("/bookings/{$booking->id}/payment/cash")->assertSessionHasErrors('booking');
        $this->actingAs($booking->seeker)->post("/bookings/{$booking->id}/payment", ['method' => 'cash'])->assertSessionHasNoErrors();
        $this->assertSame('cash_due', $booking->payment()->sole()->status->value);
        $this->post("/bookings/{$booking->id}/payment", ['method' => 'transfer'])->assertSessionHasErrors('booking');
        $this->post("/bookings/{$booking->id}/payment/cash")->assertForbidden();
        $this->actingAs($caregiver)->post("/bookings/{$booking->id}/payment/cash")->assertSessionHasNoErrors();
        $this->assertSame('paid', $booking->payment()->sole()->status->value);

        $transfer = $this->booking();
        $this->actingAs($transfer->seeker)->post("/bookings/{$transfer->id}/payment", ['method' => 'transfer'])->assertSessionHasNoErrors();
        $this->assertNotNull($transfer->payment()->sole()->paid_at);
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
