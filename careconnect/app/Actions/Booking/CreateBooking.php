<?php

namespace App\Actions\Booking;

use App\Enums\BookingStatus;
use App\Enums\Weekday;
use App\Models\Booking;
use App\Models\Caregiver;
use App\Models\User;
use App\Notifications\CareNotice;
use App\Support\Refuse;
use Illuminate\Support\Facades\DB;

class CreateBooking
{
    /** @param  array<string, mixed>  $data  sudah divalidasi */
    public function __invoke(User $seeker, Caregiver $caregiver, array $data): Booking
    {
        if (! $caregiver->isListed()) {
            Refuse::because('caregiver_unavailable');
        }

        $data['days'] = Weekday::sort($data['days']);

        return DB::transaction(function () use ($seeker, $caregiver, $data): Booking {
            // Tarif dan biaya dihitung di server, bukan diambil dari form.
            $booking = Booking::create([
                ...$data,
                'notes' => $data['notes'] ?? '',
                'seeker_id' => $seeker->id,
                'seeker_name' => $seeker->name,
                'caregiver_id' => $caregiver->id,
                'rate' => $caregiver->rate,
                'est_cost' => $caregiver->rate * $data['hours'] * count($data['days']) * $data['weeks'],
                'status' => BookingStatus::Pending,
            ]);
            $booking->payment()->create();
            $booking->log(BookingStatus::Pending, $seeker->name);
            $caregiver->notice(new CareNotice('booking_requested', ['seeker' => $seeker->name, 'recipient' => $booking->recipient_name], $booking));

            return $booking;
        });
    }
}
