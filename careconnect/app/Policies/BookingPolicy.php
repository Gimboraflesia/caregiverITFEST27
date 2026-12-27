<?php

namespace App\Policies;

use App\Enums\BookingStatus;
use App\Enums\Role;
use App\Models\Booking;
use App\Models\User;
use App\Support\SamePerson;

class BookingPolicy
{
    public function view(User $user, Booking $booking): bool
    {
        return $user->isAdmin() || $booking->sideOf($user) !== null;
    }

    /** Status tujuannya diperiksa lagi di ChangeBookingStatus. */
    public function changeStatus(User $user, Booking $booking): bool
    {
        return $this->view($user, $booking);
    }

    /** Chat, rencana, dan laporan bersifat pribadi: admin tidak ikut membaca. */
    public function readCare(User $user, Booking $booking): bool
    {
        return $booking->sideOf($user) !== null;
    }

    /** Laporan dan serah terima sebelumnya, untuk pendamping yang sudah dipesan tetapi perawatannya belum terbuka. */
    public function previewCare(User $user, Booking $booking): bool
    {
        return $booking->sideOf($user) === Role::Caregiver
            && ($booking->status === BookingStatus::Pending || $booking->awaitsPayment())
            && SamePerson::before($booking)->isNotEmpty();
    }

    public function message(User $user, Booking $booking): bool
    {
        return $booking->sideOf($user) !== null && $booking->careIsOpen();
    }

    public function pay(User $user, Booking $booking): bool
    {
        return $booking->sideOf($user) === Role::Seeker && $booking->status->isOpen();
    }

    public function confirmCash(User $user, Booking $booking): bool
    {
        return $booking->sideOf($user) === Role::Caregiver;
    }

    public function editPlan(User $user, Booking $booking): bool
    {
        return $booking->sideOf($user) === Role::Seeker && $booking->careIsOpen();
    }

    public function acknowledgePlan(User $user, Booking $booking): bool
    {
        return $booking->sideOf($user) === Role::Caregiver;
    }

    public function report(User $user, Booking $booking): bool
    {
        return $booking->sideOf($user) === Role::Caregiver
            && $booking->status !== BookingStatus::Completed && $booking->careIsOpen();
    }

    public function handOver(User $user, Booking $booking): bool
    {
        return $booking->sideOf($user) !== null && $booking->careIsOpen();
    }

    public function giveFeedback(User $user, Booking $booking): bool
    {
        return $booking->sideOf($user) === Role::Seeker
            && in_array($booking->status, [BookingStatus::Active, BookingStatus::Completed], true);
    }

    public function complain(User $user, Booking $booking): bool
    {
        return $booking->sideOf($user) !== null;
    }
}
