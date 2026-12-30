<?php

namespace Tests\Feature;

use App\Enums\Role;
use App\Models\User;
use Illuminate\Routing\Middleware\ThrottleRequests;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class AccountTest extends TestCase
{
    /** @return array<string, mixed> */
    private function seeker(): array
    {
        return ['role' => 'seeker', 'name' => 'Dewi', 'email' => 'dewi@example.com', 'phone' => '+62 812 5550 0142', 'area_id' => 'tebet', 'password' => 'KataSandi1', 'password_confirmation' => 'KataSandi1'];
    }

    /** @return array<string, mixed> */
    private function caregiverInput(): array
    {
        return [
            ...$this->seeker(), 'role' => 'caregiver', 'headline' => 'Pendamping lansia', 'bio' => 'Sudah lima tahun mendampingi lansia di rumah.', 'rate' => 80000, 'years_exp' => 5,
            'availability' => ['mon' => ['morning', 'evening']], 'categories' => ['elderly'], 'skills' => ['meals', 'dementia'], 'areas' => ['tebet', 'menteng'], 'checks' => ['identity'],
        ];
    }

    public function test_the_register_form_learns_early_that_an_email_is_taken(): void
    {
        User::factory()->create(['email' => 'dewi@example.com']);

        $this->postJson(route('register.email'), ['email' => 'dewi@example.com'])->assertUnprocessable()->assertJsonValidationErrors('email');
        $this->postJson(route('register.email'), ['email' => 'bukan-email'])->assertUnprocessable();
        $this->postJson(route('register.email'), ['email' => 'baru@example.com'])->assertNoContent();
    }

    public function test_public_pages_open_and_private_pages_need_login(): void
    {
        $this->get('/')->assertOk();
        $this->get('/login')->assertOk();
        $this->get('/register')->assertOk();
        $this->get('/up')->assertOk();
        $this->get('/dashboard')->assertRedirect('/login');
    }

    public function test_a_family_can_register(): void
    {
        $this->post('/register', $this->seeker())->assertRedirect('/assessment');
        $this->assertAuthenticated();
        $user = User::query()->sole();
        $this->assertSame([Role::Seeker, 'tebet'], [$user->role, $user->area_id]);
        $this->get('/dashboard')->assertOk();
    }

    public function test_a_new_family_starts_with_care_needs_after_every_sign_in(): void
    {
        $user = User::factory()->createOne(['password' => 'Rahasia123']);
        $login = function (string $from) use ($user) {
            $this->get($from);
            $response = $this->post('/login', ['email' => $user->email, 'password' => 'Rahasia123']);
            $this->assertAuthenticated();

            return $response;
        };
        $caregiver = $this->caregiver();

        $login('/caregivers')->assertRedirect('/assessment');
        $this->post('/logout');
        $login("/caregivers/{$caregiver->id}/book")->assertRedirect("/caregivers/{$caregiver->id}/book");
        $this->post('/logout');
        $user->assessment()->create(['category_id' => 'elderly', 'recipient_name' => 'Oma', 'relation' => 'parent', 'needs' => ['meals'], 'days' => ['mon'], 'shifts' => ['morning'], 'hours' => 4, 'budget_max' => 0]);
        $login('/caregivers')->assertRedirect('/caregivers');
        $this->post('/logout');
        $login('/login')->assertRedirect('/dashboard');
    }

    public function test_a_caregiver_registers_with_a_pending_profile(): void
    {
        $this->post('/register', $this->caregiverInput())->assertRedirect('/caregiver/application');
        $caregiver = User::query()->sole()->caregiver()->firstOrFail();
        $this->assertFalse($caregiver->isListed());
        $this->assertSame(['mon' => ['morning', 'evening']], $caregiver->availability);
        $this->assertEqualsCanonicalizing(['meals', 'dementia'], $caregiver->skills->pluck('id')->all());
        $this->assertSame(['background' => 'none', 'certificate' => 'none', 'identity' => 'pending', 'references' => 'none'], $caregiver->checks->mapWithKeys(fn ($c) => [$c->kind->value => $c->status->value])->sortKeys()->all());
    }

    public function test_nobody_can_register_as_admin_or_smuggle_protected_fields(): void
    {
        $this->post('/register', [...$this->seeker(), 'role' => 'admin'])->assertSessionHasErrors('role');
        $this->post('/register', [...$this->caregiverInput(), 'application_status' => 'approved', 'base_rating' => 5])->assertRedirect();
        $this->assertFalse(User::query()->sole()->caregiver()->firstOrFail()->isListed());
    }

    public function test_a_failed_caregiver_registration_leaves_no_account(): void
    {
        $this->post('/register', [...$this->caregiverInput(), 'rate' => 5000, 'availability' => ['someday' => ['morning']]])->assertSessionHasErrors(['rate', 'availability']);
        $this->assertDatabaseEmpty('users');
    }

    public function test_login_logout_and_rate_limit(): void
    {
        $user = User::factory()->createOne();
        $this->post('/login', ['email' => strtoupper($user->email), 'password' => 'password'])->assertRedirect('/assessment');
        $this->post('/logout')->assertRedirect('/');
        $this->assertGuest();
        foreach (range(1, 5) as $_) {
            $this->post('/login', ['email' => $user->email, 'password' => 'salah']);
        }
        $this->post('/login', ['email' => $user->email, 'password' => 'password'])->assertTooManyRequests();
    }

    public function test_a_suspended_account_is_logged_out_everywhere(): void
    {
        $user = User::factory()->createOne();
        $this->actingAs($user)->get('/dashboard')->assertOk();
        $user->forceFill(['suspended_at' => now()])->save();
        $this->get('/dashboard')->assertRedirect('/login');
        $this->assertGuest();
    }

    public function test_account_details_and_password_can_be_changed(): void
    {
        $caregiver = $this->caregiver();
        $user = User::query()->findOrFail($caregiver->user_id);
        $this->actingAs($user)->get('/settings/profile')->assertOk();
        $this->patch('/settings/profile', ['name' => 'Nama Baru', 'email' => 'BARU@example.com', 'role' => 'admin'])->assertSessionHasNoErrors();
        $user->refresh();
        $this->assertSame(['Nama Baru', 'baru@example.com', Role::Caregiver], [$user->name, $user->email, $user->role]);
        $this->assertSame('Nama Baru', $caregiver->refresh()->display_name);

        $new = ['password' => 'KataSandiBaru2', 'password_confirmation' => 'KataSandiBaru2'];
        $this->put('/settings/password', ['current_password' => 'salah', ...$new])->assertSessionHasErrors('current_password');
        $this->put('/settings/password', ['current_password' => 'password', ...$new])->assertSessionHasNoErrors();
        $this->assertTrue(Hash::check('KataSandiBaru2', $user->refresh()->password));
    }

    public function test_new_passwords_follow_the_same_rules_as_the_indicator(): void
    {
        $this->withoutMiddleware(ThrottleRequests::class);
        $user = User::factory()->createOne();
        foreach (json_decode((string) file_get_contents(base_path('tests/js/data/passwords.json')), true) as $password => $level) {
            $password = (string) $password;
            $this->post('/register', [...$this->seeker(), 'email' => uniqid().'@example.com', 'password' => $password, 'password_confirmation' => $password])
                ->{$level === 'good' ? 'assertSessionHasNoErrors' : 'assertSessionHasErrors'}('password');
            auth()->logout();

            $this->actingAs($user)->put('/settings/password', ['current_password' => 'password', 'password' => $password, 'password_confirmation' => $password])
                ->{$level === 'good' ? 'assertSessionHasNoErrors' : 'assertSessionHasErrors'}('password');
            $user->forceFill(['password' => 'password'])->save();
            auth()->logout();
        }
    }
}
