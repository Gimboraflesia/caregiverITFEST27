<?php

namespace Tests\Feature;

use App\Enums\BookingStatus;
use App\Models\Booking;
use App\Models\Handover;
use App\Models\User;
use App\Support\Jakarta;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class CareTest extends TestCase
{
    /** @return array<string, mixed> */
    private function report(): array
    {
        return ['report_date' => Jakarta::today()->toDateString(), 'visit_type' => 'care', 'mood' => 4, 'activities' => 'Jalan pagi'];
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
        $this->assertSame([true, true, true, false, false], $readers($direct));
        $this->assertSame([true, true, false, true, false], $readers($open));

        $this->actingAs($other)->post("/handovers/{$direct->id}/acknowledge")->assertForbidden();
        $this->actingAs($targetUser)->post("/handovers/{$direct->id}/acknowledge")->assertSessionHasNoErrors();
        $this->post("/handovers/{$direct->id}/acknowledge")->assertForbidden();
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
