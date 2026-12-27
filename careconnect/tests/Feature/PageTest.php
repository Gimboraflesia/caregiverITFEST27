<?php

namespace Tests\Feature;

use App\Enums\BookingStatus;
use App\Models\Caregiver;
use App\Models\User;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

/** Siapa boleh membuka halaman apa, dan data pribadi apa yang tidak boleh ikut terkirim. */
class PageTest extends TestCase
{
    /** @return array<string, array{string, list<string>}> */
    public static function pages(): array
    {
        $all = ['seeker', 'caregiver', 'admin'];

        return collect([
            '/dashboard' => $all, '/caregivers' => $all, '/bookings' => $all, '/safety' => $all, '/settings/profile' => $all,
            '/care' => ['seeker', 'caregiver'],
            '/assessment' => ['seeker'], '/matches' => ['seeker'], '/compare' => ['seeker'], '/contacts' => ['seeker'], '/feedback' => ['seeker'],
            '/caregiver/profile' => ['caregiver'], '/caregiver/schedule' => ['caregiver'], '/caregiver/application' => ['caregiver'],
            '/admin/users' => ['admin'], '/admin/caregivers' => ['admin'], '/admin/caregivers?tab=applications' => ['admin'],
            '/admin/caregivers?tab=checks' => ['admin'], '/admin/moderation' => ['admin'], '/admin/moderation?tab=feedback' => ['admin'], '/admin/categories' => ['admin'],
        ])->map(fn (array $roles, string $url): array => [$url, $roles])->all();
    }

    /** @param  list<string>  $roles */
    #[DataProvider('pages')]
    public function test_each_page_opens_only_for_its_roles(string $url, array $roles): void
    {
        $this->get($url)->assertRedirect('/login');
        $users = ['seeker' => User::factory()->createOne(), 'caregiver' => User::factory()->caregiver()->createOne(), 'admin' => User::factory()->admin()->createOne()];
        foreach ($users as $role => $user) {
            $this->actingAs($user)->get($url)->assertStatus(in_array($role, $roles, true) ? 200 : 403);
        }
    }

    public function test_care_pages_are_private_to_both_sides(): void
    {
        $booking = $this->booking(BookingStatus::Active);
        $booking->messages()->create(['sender_id' => $booking->seeker_id, 'body' => 'rahasia keluarga']);
        $url = "/bookings/{$booking->id}";

        foreach ([$booking->seeker, $this->caregiverOf($booking)] as $side) {
            $this->actingAs($side)->get($url)->assertOk();
            $this->get("$url/care")->assertInertia(fn ($page) => $page->component('care/show')->has('related', 1));
            $this->get("$url/chat")->assertInertia(fn ($page) => $page->component('bookings/chat')->where('messages.0.body', 'rahasia keluarga')
                ->where('messages.0.mine', $side->is($booking->seeker)));
            $this->get('/care')->assertRedirect("$url/care");
        }

        foreach ([User::factory()->createOne(), User::factory()->caregiver()->createOne()] as $stranger) {
            foreach (['', '/care', '/chat'] as $page) {
                $this->actingAs($stranger)->get($url.$page)->assertForbidden();
            }
        }

        $this->actingAs(User::factory()->admin()->createOne())->get($url)->assertOk()->assertDontSee('rahasia keluarga');
        $this->get("$url/care")->assertForbidden();
        $this->get("$url/chat")->assertForbidden();
    }

    public function test_care_notes_open_after_confirmation(): void
    {
        $booking = $this->booking(BookingStatus::Pending);
        $this->actingAs($booking->seeker)->get("/bookings/{$booking->id}/care")->assertNotFound();
        $this->get("/bookings/{$booking->id}/chat")->assertForbidden();
        $this->get('/care')->assertInertia(fn ($page) => $page->component('care/empty'));
    }

    public function test_only_the_next_caregiver_sees_earlier_care(): void
    {
        $old = $this->booking(BookingStatus::Completed);
        $new = $this->booking(BookingStatus::Active);
        $new->update(['seeker_id' => $old->seeker_id, 'recipient_name' => ' '.strtoupper($old->recipient_name)]);

        $this->actingAs($old->seeker)->get("/bookings/{$new->id}/care")->assertInertia(fn ($page) => $page->has('related', 2));
        $this->actingAs($this->caregiverOf($new))->get("/bookings/{$new->id}/care")->assertInertia(fn ($page) => $page->has('related', 2));
        $this->actingAs($this->caregiverOf($old))->get("/bookings/{$old->id}/care")->assertInertia(fn ($page) => $page->has('related', 1));
    }

    public function test_public_profiles_leave_out_contact_details(): void
    {
        $caregiver = $this->caregiver();
        $user = User::query()->findOrFail($caregiver->user_id);
        $user->update(['phone' => '+62 899 7777 0001']);
        foreach (['/caregivers', "/caregivers/{$caregiver->id}", "/caregivers/{$caregiver->id}/book", "/compare?ids={$caregiver->id}"] as $url) {
            $this->actingAs($this->familyWithNeeds())->get($url)->assertOk()->assertSee($caregiver->display_name)
                ->assertDontSee($user->email)->assertDontSee($user->phone);
        }
    }

    public function test_hidden_profiles_stay_out_of_search(): void
    {
        $caregiver = $this->caregiver();
        $caregiver->forceFill(['suspended_at' => now()])->save();
        $this->actingAs(User::factory()->createOne());
        $this->get('/caregivers')->assertInertia(fn ($page) => $page->has('caregivers', 0));
        $this->get("/compare?ids={$caregiver->id}")->assertInertia(fn ($page) => $page->has('caregivers', 0));
        $this->get("/caregivers/{$caregiver->id}")->assertForbidden();
    }

    public function test_compare_keeps_the_chosen_order_and_stops_at_three(): void
    {
        $ids = collect(range(1, 4))->map(fn (): int => $this->caregiver()->id)->reverse()->values();
        $this->actingAs(User::factory()->createOne())->get('/compare?ids='.$ids->implode(',').',abc')
            ->assertInertia(fn ($page) => $page->has('caregivers', 3)->where('caregivers.0.id', $ids[0])->where('caregivers.2.id', $ids[2]));
    }

    public function test_an_unapproved_caregiver_lands_on_the_application_page(): void
    {
        $caregiver = $this->caregiver();
        $caregiver->forceFill(['application_status' => 'pending'])->save();
        $this->actingAs(User::query()->findOrFail($caregiver->user_id))->get('/dashboard')->assertRedirect('/caregiver/application');
    }

    public function test_unread_plans_reach_the_dashboard_as_a_list(): void
    {
        $first = $this->booking(BookingStatus::Active);
        $second = $this->booking(BookingStatus::Active);
        $second->update(['caregiver_id' => $first->caregiver_id, 'start_date' => $first->start_date->addWeek()]);
        $second->carePlan()->create(['version' => 1, 'recipient_name' => 'Oma', 'goals' => ['Sarapan'], 'updated_by' => 'Dewi']);
        $this->actingAs($this->caregiverOf($first))->get('/dashboard')->assertInertia(fn ($page) => $page->where('unreadPlans', [$second->id]));
    }

    public function test_availability_can_be_changed_without_touching_the_profile(): void
    {
        $caregiver = $this->caregiver();
        $this->actingAs(User::query()->findOrFail($caregiver->user_id));
        $this->put('/caregiver/availability', ['availability' => ['sun' => ['night']], 'rate' => 1])->assertSessionHasNoErrors();
        $this->assertEquals(['sun' => ['night']], $caregiver->refresh()->availability);
        $this->assertSame(80000, $caregiver->rate);
        $this->put('/caregiver/availability', ['availability' => []])->assertSessionHasErrors('availability');
        $this->put('/caregiver/availability', ['availability' => ['holiday' => ['night']]])->assertSessionHasErrors('availability');
    }

    public function test_admins_can_search_users_without_matching_case(): void
    {
        User::factory()->createOne(['name' => 'Dewi Anggraini']);
        $this->actingAs(User::factory()->admin()->createOne(['name' => 'Admin']));
        $this->get('/admin/users?q=dewi')->assertInertia(fn ($page) => $page->has('users.data', 1));
        $this->get('/admin/users?role=admin')->assertInertia(fn ($page) => $page->has('users.data', 1));
    }

    public function test_page_texts_and_areas_are_shared_with_every_page(): void
    {
        $this->get('/login')->assertInertia(fn ($page) => $page->has('reference.areas')->has('reference.needs')->has('reference.categories.0.needs'));
        $this->assertSame(0, Caregiver::query()->count());
    }
}
