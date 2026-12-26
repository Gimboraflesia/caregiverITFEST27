<?php

namespace App\Actions\Fortify;

use App\Actions\Caregiver\SaveCaregiverProfile;
use App\Concerns\PasswordValidationRules;
use App\Concerns\ProfileValidationRules;
use App\Enums\CheckKind;
use App\Enums\CheckStatus;
use App\Enums\Role;
use App\Models\User;
use App\Support\CaregiverRules;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;
use Laravel\Fortify\Contracts\CreatesNewUsers;

class CreateNewUser implements CreatesNewUsers
{
    use PasswordValidationRules, ProfileValidationRules;

    public function __construct(private SaveCaregiverProfile $saveProfile) {}

    /** @param  array<string, mixed>  $input */
    public function create(array $input): User
    {
        $isCaregiver = ($input['role'] ?? null) === Role::Caregiver->value;

        $data = Validator::make($input, [
            ...$this->profileRules(),
            'password' => $this->passwordRules(),
            // Peran admin tidak pernah bisa diminta dari form daftar.
            'role' => ['required', Rule::enum(Role::class)->only([Role::Seeker, Role::Caregiver])],
            'phone' => ['required', 'string', 'max:30', 'regex:/^\+?[0-9 ()\-]{8,}$/'],
            ...($isCaregiver ? [
                ...CaregiverRules::profile(),
                'checks' => ['sometimes', 'array'],
                'checks.*' => ['distinct', Rule::enum(CheckKind::class)],
            ] : ['area_id' => ['required', 'exists:areas,id']]),
        ])->validate();

        return DB::transaction(function () use ($data, $isCaregiver): User {
            $user = new User([
                'name' => $data['name'],
                'email' => $data['email'],
                'password' => $data['password'],
                'phone' => $data['phone'],
                'area_id' => $data['area_id'] ?? $data['areas'][0] ?? null,
                'language' => app()->getLocale(),
            ]);
            $user->role = $isCaregiver ? Role::Caregiver : Role::Seeker;
            $user->save();

            if ($isCaregiver) {
                $caregiver = ($this->saveProfile)($user, $data);
                foreach (CheckKind::cases() as $kind) {
                    $sent = in_array($kind->value, $data['checks'] ?? [], true);
                    $caregiver->checks()->create(['kind' => $kind, 'status' => $sent ? CheckStatus::Pending : CheckStatus::None]);
                }
            }

            return $user;
        });
    }
}
