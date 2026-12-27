<?php

namespace App\Models;

use App\Enums\Role;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Carbon;

/**
 * Peran dan status suspend sengaja tidak fillable, supaya tidak bisa ikut terkirim lewat form.
 *
 * @property int $id
 * @property Role $role
 * @property string $name
 * @property string $email
 * @property string $phone
 * @property string|null $area_id
 * @property string $language
 * @property Carbon|null $suspended_at
 * @property-read Caregiver|null $caregiver
 */
#[Fillable(['name', 'email', 'password', 'phone', 'area_id', 'language'])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    protected $attributes = ['role' => 'seeker', 'phone' => '', 'language' => 'id'];

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'role' => Role::class,
            'password' => 'hashed',
            'suspended_at' => 'datetime',
        ];
    }

    /** @return HasOne<Caregiver, $this> */
    public function caregiver(): HasOne
    {
        return $this->hasOne(Caregiver::class);
    }

    /** @return HasOne<Assessment, $this> */
    public function assessment(): HasOne
    {
        return $this->hasOne(Assessment::class);
    }

    /**
     * Satu isian kebutuhan berlaku untuk satu pemesanan. Setelah dipakai memesan, isian itu harus
     * dikonfirmasi atau diganti dulu, karena pemesanan berikutnya bisa untuk orang lain.
     */
    public function assessmentForBooking(bool $lock = false): ?Assessment
    {
        $assessment = $lock ? $this->assessment()->lockForUpdate()->first() : $this->assessment()->first();
        $lastBooking = $this->bookings()->latest('id')->first(['id', 'created_at']);

        $isFresh = $lastBooking === null || $assessment?->updated_at?->gt($lastBooking->created_at);

        return $isFresh && $assessment?->isBookable() ? $assessment : null;
    }

    /** @return HasMany<Booking, $this> */
    public function bookings(): HasMany
    {
        return $this->hasMany(Booking::class, 'seeker_id');
    }

    /** @return HasMany<CareContact, $this> */
    public function careContacts(): HasMany
    {
        return $this->hasMany(CareContact::class);
    }

    /** @return HasMany<SafetyCheck, $this> */
    public function safetyChecks(): HasMany
    {
        return $this->hasMany(SafetyCheck::class);
    }

    public function isAdmin(): bool
    {
        return $this->role === Role::Admin;
    }
}
