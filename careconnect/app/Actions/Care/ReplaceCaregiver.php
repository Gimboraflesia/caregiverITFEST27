<?php

namespace App\Actions\Care;

use App\Models\Booking;
use App\Models\Handover;
use App\Notifications\CareNotice;
use App\Support\SamePerson;

/**
 * Pergantian pendamping untuk orang yang sama, saat pemesanan lama masih berjalan ataupun sudah
 * selesai. Penggantinya dianggap pasti setelah pemesanannya lunas.
 */
class ReplaceCaregiver
{
    public function settled(Booking $next): void
    {
        $replaced = SamePerson::replaced($next);
        $replaced?->caregiver->notice(new CareNotice('next_caregiver', [
            'caregiver' => $next->caregiver->display_name, 'recipient' => $next->recipient_name, 'date' => $next->start_date->toDateString(),
        ], $replaced));

        $notes = Handover::query()->whereIn('booking_id', SamePerson::before($next)->modelKeys())->whereNull('acknowledged_at');
        $notes->clone()->whereNull('to_caregiver_id')->where('from_caregiver_id', '!=', $next->caregiver_id)
            ->update(['to_caregiver_id' => $next->caregiver_id]);

        $waiting = $notes->clone()->where('to_caregiver_id', $next->caregiver_id)->with('fromCaregiver')->latest('id')->first();
        if ($waiting !== null) {
            $next->caregiver->notice(new CareNotice('handover_ready', [
                'recipient' => $next->recipient_name, 'caregiver' => $waiting->fromCaregiver->display_name,
            ], $next));
        }
    }

    /** Pengganti yang sudah lunas ternyata batal, jadi catatan yang belum dibaca menunggu penerima baru. */
    public function cancelled(Booking $next): void
    {
        $replaced = SamePerson::replaced($next);
        $replaced?->caregiver->notice(new CareNotice('next_cancelled', [
            'caregiver' => $next->caregiver->display_name, 'recipient' => $next->recipient_name,
        ], $replaced));

        Handover::query()->whereIn('booking_id', SamePerson::before($next)->modelKeys())->whereNull('acknowledged_at')
            ->where('to_caregiver_id', $next->caregiver_id)->update(['to_caregiver_id' => null]);
    }
}
