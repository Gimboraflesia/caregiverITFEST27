<?php

namespace Tests\Feature;

use App\Enums\BookingStatus;
use App\Models\Booking;
use App\Models\Handover;
use App\Models\User;
use App\Support\Jakarta;
use Illuminate\Http\UploadedFile;
use Illuminate\Notifications\DatabaseNotification;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class CareTest extends TestCase
{
    /** @return array<string, mixed> */
    private function report(): array
    {
        return ['report_date' => Jakarta::today()->toDateString(), 'mood' => 4, 'activities' => 'Jalan pagi'];
    }

    public function test_a_new_plan_version_needs_a_new_acknowledgement(): void
    {
        $booking = $this->booking();
        $caregiver = $this->caregiverOf($booking);
        $save = fn () => $this->actingAs($booking->seeker)->put("/bookings/{$booking->id}/plan", ['recipient_name' => 'Pak Hartono', 'recipient_age' => 78, 'goals' => ['Jalan pagi']])->assertSessionHasNoErrors();
        $ack = fn (int $version) => $this->actingAs($caregiver)->post("/bookings/{$booking->id}/plan/acknowledge", ['version' => $version]);

        $save();
        $ack(1)->assertSessionHasNoErrors();
        $this->assertSame($caregiver->name, $booking->carePlan()->sole()->acknowledged_by);
        $save();
        $plan = $booking->carePlan()->sole();
        $this->assertSame([2, null, 2], [$plan->version, $plan->acknowledged_by, $plan->versions()->count()]);
        $ack(1)->assertSessionHasErrors('version');
        $ack(2)->assertSessionHasNoErrors();
        $this->actingAs($caregiver)->put("/bookings/{$booking->id}/plan", ['recipient_name' => 'X', 'goals' => ['Y']])->assertForbidden();
    }

    public function test_the_first_report_starts_care_and_one_date_has_one_report(): void
    {
        $booking = $this->booking();
        $this->actingAs($this->caregiverOf($booking));
        $this->post("/bookings/{$booking->id}/reports", $this->report())->assertSessionHasNoErrors();
        $this->assertSame(BookingStatus::Active, $booking->refresh()->status);
        $this->post("/bookings/{$booking->id}/reports", [...$this->report(), 'mood' => 2])->assertSessionHasNoErrors();
        $this->assertSame(2, $booking->reports()->sole()->mood);
        $this->post("/bookings/{$booking->id}/reports", [...$this->report(), 'report_date' => Jakarta::today()->addDay()->toDateString()])->assertSessionHasErrors('report_date');
        $this->post("/bookings/{$booking->id}/reports", [...$this->report(), 'incident_severity' => 'serious'])->assertSessionHasErrors('incident_text');
    }

    public function test_a_serious_incident_alerts_the_family_once(): void
    {
        $booking = $this->booking();
        $this->actingAs($this->caregiverOf($booking));
        $serious = [...$this->report(), 'incident_severity' => 'serious', 'incident_text' => 'Terjatuh di kamar mandi'];
        $this->post("/bookings/{$booking->id}/reports", $serious)->assertSessionHasNoErrors();
        $this->post("/bookings/{$booking->id}/reports", $serious)->assertSessionHasNoErrors();
        $notice = $booking->seeker->notifications()->sole();
        $this->assertSame(['serious_incident', true], [$notice->data['kind'], $notice->data['urgent']]);
    }

    public function test_report_photos_are_private_and_replaced(): void
    {
        Storage::fake('local');
        $booking = $this->booking();
        $caregiver = $this->caregiverOf($booking);
        $send = fn (UploadedFile $photo) => $this->actingAs($caregiver)->post("/bookings/{$booking->id}/reports", [...$this->report(), 'photo' => $photo]);
        $png = fn (): UploadedFile => UploadedFile::fake()->createWithContent('foto.png', (string) base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='));

        // Berkas asli, bukan fake(), supaya isinya yang diperiksa dan bukan namanya.
        $path = (string) tempnam(sys_get_temp_dir(), 'cc');
        file_put_contents($path, '<?php echo 1;');
        $send(new UploadedFile($path, 'foto.jpg', 'image/jpeg', test: true))->assertSessionHasErrors('photo');
        $send($png())->assertSessionHasNoErrors();
        $send($png())->assertSessionHasNoErrors();
        $this->assertCount(1, Storage::disk('local')->allFiles());

        $url = "/reports/{$booking->reports()->sole()->id}/photo";
        $this->actingAs($booking->seeker)->get($url)->assertOk();
        $this->actingAs(User::factory()->createOne())->get($url)->assertForbidden();
        $this->actingAs(User::factory()->admin()->createOne())->get($url)->assertForbidden();

        // Berkas yang hilang dari penyimpanan bukan galat server.
        Storage::disk('local')->delete(Storage::disk('local')->allFiles());
        $this->actingAs($booking->seeker)->get($url)->assertNotFound();
    }

    public function test_who_can_read_a_handover(): void
    {
        $booking = $this->booking();
        $author = $this->caregiverOf($booking);
        $target = $this->caregiver();
        $sibling = Booking::factory()->create(['seeker_id' => $booking->seeker_id, 'recipient_name' => ' pak hartono ', 'status' => BookingStatus::Active]);
        $send = fn (?int $to) => $this->actingAs($author)->post("/bookings/{$booking->id}/handovers", ['reason' => 'Pindah kota', 'works' => 'Musik keroncong', 'to_caregiver_id' => $to]);

        $send($booking->caregiver_id)->assertSessionHasErrors('to_caregiver_id');
        $send($target->id)->assertSessionHasNoErrors();
        $send(null)->assertSessionHasNoErrors();
        [$direct, $open] = Handover::query()->orderBy('id')->get()->all();
        $targetUser = User::query()->findOrFail($target->user_id);
        $other = User::factory()->caregiver()->createOne();

        $readers = fn (Handover $h): array => array_map(fn (User $u): bool => $u->fresh()?->can('view', $h) ?? false, [$booking->seeker, $author, $targetUser, $this->caregiverOf($sibling), $other]);
        $this->assertSame([true, true, false, true, false], $readers($direct));
        $this->assertSame([true, true, false, true, false], $readers($open));
        Booking::factory()->create(['seeker_id' => $booking->seeker_id, 'caregiver_id' => $target->id]);
        $this->assertSame([true, true, true, true, false], $readers($direct));

        $this->actingAs($other)->post("/handovers/{$direct->id}/acknowledge")->assertForbidden();
        $this->actingAs($targetUser)->post("/handovers/{$direct->id}/acknowledge")->assertSessionHasNoErrors();
        $this->post("/handovers/{$direct->id}/acknowledge")->assertForbidden();
    }

    public function test_replacing_a_caregiver_mid_booking_tells_both_caregivers(): void
    {
        $old = $this->booking(BookingStatus::Active);
        $family = $old->seeker;
        $ratna = $this->caregiverOf($old);
        $this->actingAs($ratna)->post("/bookings/{$old->id}/handovers", ['reason' => 'Ganti bulan depan', 'works' => 'Musik keroncong'])->assertSessionHasNoErrors();
        $note = Handover::query()->sole();
        $this->assertNull($note->to_caregiver_id);
        $this->assertSame(['handover_written'], $this->kinds($family));

        $next = Booking::factory()->create(['seeker_id' => $family->id, 'recipient_name' => ' pak hartono', 'status' => BookingStatus::Confirmed, 'start_date' => now()->addDays(30)->toDateString()]);
        $next->update(['status' => BookingStatus::Confirmed]);
        $maya = $this->caregiverOf($next);
        $this->actingAs($ratna)->get("/bookings/{$old->id}/care")->assertInertia(fn ($page) => $page->where('next', null));
        $this->assertSame([], $this->kinds($ratna));

        $this->actingAs($family)->post("/bookings/{$next->id}/payment", ['method' => 'transfer'])->assertSessionHasNoErrors();
        $this->assertSame(['next_caregiver'], $this->kinds($ratna));
        $this->assertSame($next->start_date->toDateString(), $ratna->notifications()->sole()->data['params']['date']);
        $this->assertSame(['handover_ready', 'payment_recorded'], $this->kinds($maya));
        $this->actingAs($ratna)->get("/bookings/{$old->id}/care")->assertInertia(fn ($page) => $page
            ->where('next.caregiver_id', $next->caregiver_id)->where('handovers.0.to_id', $next->caregiver_id)->where('handovers.0.to_can_read', true));
        $this->actingAs($maya)->get("/bookings/{$next->id}/care")->assertInertia(fn ($page) => $page
            ->has('handovers', 1)->where('handovers.0.can_acknowledge', true)->where('handovers.0.can_assign', false)->where('next', null));

        $this->actingAs($family)->patch("/bookings/{$next->id}/status", ['status' => 'cancelled'])->assertSessionHasNoErrors();
        $this->assertContains('next_cancelled', $this->kinds($ratna));
        $this->assertNull($note->refresh()->to_caregiver_id);
    }

    public function test_the_next_caregiver_can_be_chosen_later(): void
    {
        $booking = $this->booking(BookingStatus::Active);
        $author = $this->caregiverOf($booking);
        [$first, $second] = [$this->caregiver(), $this->caregiver()];
        $this->actingAs($booking->seeker)->post("/bookings/{$booking->id}/handovers", ['reason' => 'Ganti', 'works' => 'Teh manis'])->assertSessionHasNoErrors();
        $note = Handover::query()->sole();
        $assign = fn (User $by, int $to) => $this->actingAs($by)->patch("/handovers/{$note->id}", ['to_caregiver_id' => $to]);

        $assign(User::query()->findOrFail($first->user_id), $first->id)->assertForbidden();
        $assign($booking->seeker, $booking->caregiver_id)->assertSessionHasErrors('to_caregiver_id');
        $assign($booking->seeker, $first->id)->assertSessionHasNoErrors();
        $assign($booking->seeker, $first->id)->assertSessionHasNoErrors();
        $this->assertSame(['next_chosen'], $this->kinds($author));
        $this->assertSame([], $this->kinds(User::query()->findOrFail($first->user_id)));
        $assign($author, $second->id)->assertForbidden();
        $assign($booking->seeker, $second->id)->assertSessionHasNoErrors();
        $this->assertSame($second->id, $note->refresh()->to_caregiver_id);
        $this->actingAs($author)->get("/bookings/{$booking->id}/care")->assertInertia(fn ($page) => $page
            ->has('handovers', 0)->where('next.caregiver_id', $second->id)->where('next.start_date', null));

        $note->update(['acknowledged_at' => now()]);
        $assign($booking->seeker, $first->id)->assertForbidden();
    }

    /** @return list<string> */
    private function kinds(User $user): array
    {
        return $user->notifications()->get()->map(fn (DatabaseNotification $n): string => (string) $n->data['kind'])->sort()->values()->all();
    }

    public function test_a_booked_caregiver_reads_earlier_reports_and_handovers(): void
    {
        Storage::fake('local');
        $old = $this->booking(BookingStatus::Completed);
        $family = $old->seeker;
        $old->reports()->create(['report_date' => Jakarta::today(), 'mood' => 4, 'activities' => 'Jalan pagi', 'note' => '', 'incident_text' => '']);
        $old->log(BookingStatus::Completed, 'Ratna', 'urusan lama');
        $old->feedback()->create(['caregiver_id' => $old->caregiver_id, 'author_name' => 'Dewi', 'punctuality' => 1, 'communication' => 1, 'care' => 1, 'compatibility' => 1, 'accuracy' => 'close', 'comment' => 'rahasia keluarga']);
        $this->actingAs($this->caregiverOf($old))->post("/bookings/{$old->id}/handovers", ['reason' => 'Selesai', 'works' => 'Musik'])->assertSessionHasNoErrors();
        $note = Handover::query()->sole();

        $new = Booking::factory()->create(['seeker_id' => $family->id, 'recipient_name' => $old->recipient_name]);
        $someoneElse = Booking::factory()->create(['seeker_id' => $family->id, 'recipient_name' => 'Ibu Marta']);
        $maya = $this->caregiverOf($new);
        $url = "/bookings/{$new->id}/care";
        $this->actingAs($maya)->get($url)->assertDontSee('rahasia keluarga')->assertDontSee('urusan lama')->assertInertia(fn ($page) => $page
            ->where('preview', true)->has('related', 2)->has('related.0.reports', 1)->where('related.0.feedback', null)->has('handovers', 1)->where('can.handOver', false));
        $this->actingAs($family)->get($url)->assertNotFound();
        $this->actingAs($this->caregiverOf($old))->get($url)->assertForbidden();
        $this->actingAs($this->caregiverOf($someoneElse))->get("/bookings/{$someoneElse->id}/care")->assertNotFound();
        $this->assertFalse($this->caregiverOf($someoneElse)->can('view', $note));

        foreach ([BookingStatus::Declined, BookingStatus::Cancelled] as $status) {
            $new->update(['status' => $status]);
            $this->actingAs($maya)->get($url)->assertNotFound();
            $this->assertFalse($maya->fresh()?->can('view', $note->fresh()));
        }

        $new->update(['status' => BookingStatus::Confirmed]);
        $this->actingAs($family)->post("/bookings/{$new->id}/payment", ['method' => 'transfer'])->assertSessionHasNoErrors();
        $this->assertSame(['next_caregiver'], $this->kinds($this->caregiverOf($old)));
        $this->actingAs($maya)->get($url)->assertInertia(fn ($page) => $page->where('preview', false)->has('related', 2)->where('handovers.0.can_acknowledge', true));
        $this->post("/handovers/{$note->id}/acknowledge")->assertSessionHasNoErrors();
    }

    public function test_feedback_is_once_per_booking_and_updates_the_rating(): void
    {
        $booking = $this->booking();
        $input = ['punctuality' => 5, 'communication' => 4, 'care' => 5, 'compatibility' => 4, 'accuracy' => 'close'];
        $this->actingAs($booking->seeker)->post("/bookings/{$booking->id}/feedback", $input)->assertForbidden();
        $booking->update(['status' => BookingStatus::Completed]);
        $this->post("/bookings/{$booking->id}/feedback", $input)->assertSessionHasNoErrors();
        $this->post("/bookings/{$booking->id}/feedback", $input)->assertSessionHasErrors('booking');
        $this->assertSame(['rating' => 4.5, 'reviews' => 1, 'accuracy' => 100], $booking->caregiver->rating());

        $this->actingAs(User::factory()->admin()->createOne())->patch("/admin/feedback/{$booking->feedback()->sole()->id}", ['hidden' => true])->assertSessionHasNoErrors();
        $this->assertSame(0, $booking->caregiver->refresh()->rating()['reviews']);
    }
}
