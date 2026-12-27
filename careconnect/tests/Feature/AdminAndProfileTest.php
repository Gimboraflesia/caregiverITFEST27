<?php

namespace Tests\Feature;

use App\Models\User;
use App\Support\Jakarta;
use Tests\TestCase;

class AdminAndProfileTest extends TestCase
{
    public function test_application_is_rejected_fixed_and_approved(): void
    {
        $caregiver = $this->caregiver();
        $caregiver->forceFill(['application_status' => 'pending'])->save();
        $user = User::query()->findOrFail($caregiver->user_id);
        $admin = User::factory()->admin()->createOne();
        $url = "/admin/caregivers/{$caregiver->id}/application";

        $this->actingAs($admin)->patch($url, ['approve' => false])->assertSessionHasErrors('note');
        $this->patch($url, ['approve' => false, 'note' => 'Lengkapi pengalaman'])->assertSessionHasNoErrors();
        $this->assertSame('Lengkapi pengalaman', $caregiver->refresh()->application_note);
        $this->patch($url, ['approve' => true])->assertSessionHasErrors('application');
        $this->actingAs($user)->post('/caregiver/application')->assertSessionHasNoErrors();
        $this->post('/caregiver/application')->assertSessionHasErrors('application');
        $this->actingAs($admin)->patch($url, ['approve' => true])->assertSessionHasNoErrors();
        $this->assertTrue($caregiver->refresh()->isListed());
        $this->assertSame(2, $user->notifications()->count());
    }

    public function test_checks_can_only_be_verified_by_an_admin(): void
    {
        $caregiver = $this->caregiver();
        $user = User::query()->findOrFail($caregiver->user_id);
        $url = "/admin/caregivers/{$caregiver->id}/checks/identity";
        $this->actingAs($user)->post('/caregiver/checks/identity')->assertSessionHasNoErrors();
        $this->post('/caregiver/checks/identity')->assertSessionHasErrors('check');
        $this->post('/caregiver/checks/tidak-ada')->assertNotFound();
        $this->patch($url, ['approve' => true])->assertForbidden();
        $this->actingAs(User::factory()->admin()->createOne())->patch($url, ['approve' => true])->assertSessionHasNoErrors();
        $this->assertSame('verified', $caregiver->checks()->sole()->status->value);
    }

    public function test_admin_area_is_closed_to_others(): void
    {
        $target = User::factory()->createOne();
        foreach ([User::factory()->createOne(), User::factory()->caregiver()->createOne()] as $user) {
            $this->actingAs($user)->patch("/admin/users/{$target->id}/suspension", ['suspended' => true])->assertForbidden();
            $this->put('/admin/categories/elderly', [])->assertForbidden();
        }
        $this->assertNull($target->refresh()->suspended_at);
    }

    public function test_suspending_an_account_also_hides_the_caregiver(): void
    {
        $caregiver = $this->caregiver();
        $admin = User::factory()->admin()->createOne();
        $this->actingAs($admin)->patch("/admin/users/{$admin->id}/suspension", ['suspended' => true])->assertForbidden();
        $this->patch("/admin/users/{$caregiver->user_id}/suspension", ['suspended' => true])->assertSessionHasNoErrors();
        $this->assertFalse($caregiver->refresh()->isListed());
        $this->patch("/admin/caregivers/{$caregiver->id}/suspension", ['suspended' => false])->assertSessionHasNoErrors();
        $this->assertNull(User::query()->findOrFail($caregiver->user_id)->suspended_at);
    }

    public function test_complaints(): void
    {
        $booking = $this->booking();
        $this->actingAs($booking->seeker)->post("/bookings/{$booking->id}/complaints", ['category' => 'Punctuality', 'severity' => 'low', 'body' => 'terlalu singkat'])->assertSessionHasNoErrors();
        $this->post("/bookings/{$booking->id}/complaints", ['category' => 'Punctuality', 'severity' => 'low', 'body' => 'singkat'])->assertSessionHasErrors('body');
        $url = "/admin/complaints/{$booking->complaints()->sole()->id}";
        $this->patch($url, ['status' => 'review'])->assertForbidden();
        $this->actingAs(User::factory()->admin()->createOne())->patch($url, ['status' => 'resolved'])->assertSessionHasErrors('resolution');
        $this->patch($url, ['status' => 'resolved', 'resolution' => 'Sudah dibicarakan'])->assertSessionHasNoErrors();
    }

    public function test_categories_can_be_added_and_switched_off(): void
    {
        $this->actingAs(User::factory()->admin()->createOne());
        $data = ['name_en' => 'Night care', 'name_id' => 'Perawatan malam', 'active' => true, 'needs' => ['night', 'meals']];
        $this->get('/safety')->assertOk(); // Mengisi cache data acuan.
        $this->put('/admin/categories/night-care', $data)->assertSessionHasNoErrors();
        $this->put('/admin/categories/night-care', [...$data, 'active' => false])->assertSessionHasNoErrors();
        $this->assertDatabaseHas('categories', ['id' => 'night-care', 'active' => false]);
        $this->get('/safety')->assertInertia(fn ($page) => $page->where('reference.categories', fn ($all) => collect($all)->firstWhere('id', 'night-care')['active'] === false));
        $this->put('/admin/categories/Bad_Id', $data)->assertSessionHasErrors('id');
    }

    public function test_assessment_contacts_and_safety(): void
    {
        $user = User::factory()->createOne();
        $input = ['category_id' => 'recovery', 'recipient_name' => 'Oma', 'relation' => 'Parent', 'needs' => ['other'], 'days' => ['tue', 'mon'], 'start_time' => '07:00', 'hours' => 4, 'weeks' => 2, 'start_date' => Jakarta::today()->addDay()->toDateString(), 'address' => 'Jl. Contoh 1', 'budget_max' => 0];
        $this->actingAs($user)->put('/assessment', $input)->assertSessionHasErrors('recovery_other');
        $this->put('/assessment', [...$input, 'recovery_other' => 'Terapi bicara'])->assertSessionHasNoErrors();
        $this->put('/assessment', [...$input, 'recovery_other' => 'Terapi bicara', 'hours' => 6])->assertSessionHasNoErrors();
        $this->assertSame([6, ['mon', 'tue']], [$user->assessment()->sole()->hours, $user->assessment()->sole()->days]);

        $this->post('/contacts', ['email' => 'Arif@example.com'])->assertSessionHasNoErrors();
        $this->post('/contacts', ['email' => 'arif@example.com'])->assertSessionHasErrors('email');
        $contact = $user->careContacts()->sole();
        $this->put('/safety', ['item' => 2, 'done' => true])->assertSessionHasNoErrors();
        $this->put('/safety', ['item' => 2, 'done' => true])->assertSessionHasNoErrors();
        $this->assertSame(1, $user->safetyChecks()->count());

        $this->actingAs(User::factory()->createOne())->delete("/contacts/{$contact->id}")->assertForbidden();
        $this->actingAs($user)->delete("/contacts/{$contact->id}")->assertSessionHasNoErrors();
    }

    public function test_past_families_still_see_an_inactive_caregiver(): void
    {
        $booking = $this->booking();
        $booking->caregiver->forceFill(['suspended_at' => now()])->save();
        $this->assertTrue($booking->seeker->can('view', $booking->caregiver));
        $this->assertFalse(User::factory()->createOne()->can('view', $booking->caregiver));
    }
}
