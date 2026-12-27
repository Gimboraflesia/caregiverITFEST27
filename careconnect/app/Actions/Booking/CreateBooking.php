<?php

namespace App\Actions\Booking;

use App\Enums\BookingStatus;
use App\Enums\Shift;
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

        return DB::transaction(function () use ($seeker, $caregiver, $data): Booking {
            $assessment = $seeker->assessmentForBooking(lock: true) ?? Refuse::because('assessment_required');

            // Orang, jadwal, dan alamatnya diambil dari isian kebutuhan. Tarif dan biaya dihitung di server, bukan dari form.
            $booking = Booking::create([
                ...$data,
                ...$assessment->only(['recipient_name', 'recipient_age', 'needs', 'recovery_other', 'days', 'start_date', 'start_time', 'hours', 'weeks', 'area_id', 'address']),
                'shift' => Shift::at((string) $assessment->start_time),
                'notes' => $data['notes'] ?? '',
                'seeker_id' => $seeker->id,
                'seeker_name' => $seeker->name,
                'caregiver_id' => $caregiver->id,
                'rate' => $caregiver->rate,
                'est_cost' => $caregiver->rate * $assessment->hours * count($assessment->days) * (int) $assessment->weeks,
                'status' => BookingStatus::Pending,
            ]);
            $booking->payment()->create();
            $booking->log(BookingStatus::Pending, $seeker->name);
            $caregiver->notice(new CareNotice('booking_requested', ['seeker' => $seeker->name, 'recipient' => $booking->recipient_name], $booking));

            return $booking;
        });
    }
}
