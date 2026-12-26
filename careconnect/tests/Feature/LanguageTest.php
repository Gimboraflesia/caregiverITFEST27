<?php

namespace Tests\Feature;

use App\Models\Booking;
use App\Models\Caregiver;
use App\Models\User;
use Database\Seeders\DemoSeeder;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\File;
use Tests\TestCase;

class LanguageTest extends TestCase
{
    public function test_language_is_indonesian_by_default_and_remembered(): void
    {
        $this->post('/login', [])->assertSessionHasErrors(['email' => 'Email wajib diisi.']);
        $this->put('/language', ['language' => 'en'])->assertCookie('cc-language', 'en');
        $this->withCookie('cc-language', 'en')->post('/login', [])->assertSessionHasErrors(['email' => 'The email field is required.']);
        $this->put('/language', ['language' => 'fr'])->assertSessionHasErrors('language');

        $user = User::factory()->createOne();
        $this->actingAs($user)->put('/language', ['language' => 'en']);
        $this->assertSame('en', $user->refresh()->language);
        $this->get('/dashboard')->assertInertia(fn ($page) => $page->where('language', 'en'));
    }

    public function test_both_languages_have_the_same_messages(): void
    {
        $this->assertSame(array_keys(Arr::dot(require lang_path('id/care.php'))), array_keys(Arr::dot(require lang_path('en/care.php'))));
        $code = collect(File::allFiles(app_path()))->map(fn ($file) => $file->getContents())->implode('');
        preg_match_all("/done\('(\w+)'/", $code, $done);
        preg_match_all("/because\('(\w+)'/", $code, $because);
        foreach ([...array_map(fn ($k) => "care.done.$k", $done[1]), ...array_map(fn ($k) => "care.$k", $because[1])] as $key) {
            $this->assertTrue(trans()->hasForLocale($key, 'id'), $key);
        }
    }

    public function test_every_validation_rule_in_use_is_translated(): void
    {
        $code = collect(File::allFiles(app_path()))->map(fn ($file) => $file->getContents())->implode('');
        $english = array_keys(require base_path('vendor/laravel/framework/src/Illuminate/Translation/lang/en/validation.php'));
        $indonesian = require lang_path('id/validation.php');
        foreach ($english as $rule) {
            if (preg_match("/'{$rule}[:']/", $code) && ! in_array($rule, ['date', 'password', 'declined', 'can'], true)) {
                $this->assertArrayHasKey($rule, $indonesian, "Terjemahan aturan $rule belum ada");
            }
        }
    }

    public function test_demo_data_can_be_seeded_twice(): void
    {
        $this->seed(DemoSeeder::class);
        $this->seed(DemoSeeder::class);
        $this->assertSame([10, 3, 4], [Caregiver::query()->count(), Booking::query()->count(), User::query()->count()]);
        $this->post('/login', ['email' => 'pendamping@careconnect.test', 'password' => 'demo-password'])->assertRedirect('/dashboard');
        $this->get('/dashboard')->assertInertia(fn ($page) => $page->has('bookings', 2));
    }
}
