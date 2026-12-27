<?php

namespace App\Actions\Care;

use App\Models\Handover;
use App\Models\User;
use App\Notifications\CareNotice;
use App\Support\Refuse;
use App\Support\SamePerson;
use Illuminate\Support\Facades\DB;

/** Menentukan penerima catatan serah terima, saat ditulis atau belakangan. */
class AssignHandover
{
    public function __invoke(User $actor, Handover $handover, int $caregiverId): void
    {
        DB::transaction(function () use ($actor, $handover, $caregiverId): void {
            $changed = Handover::query()->whereKey($handover->id)->whereNull('acknowledged_at')
                ->where(fn ($q) => $q->whereNull('to_caregiver_id')->orWhere('to_caregiver_id', '!=', $caregiverId))
                ->update(['to_caregiver_id' => $caregiverId]);

            if ($changed === 0) {
                if ($handover->refresh()->acknowledged_at !== null) {
                    Refuse::because('handover_already_read', 'to_caregiver_id');
                }

                return;
            }

            $handover->refresh();
            $booking = $handover->booking;
            $person = ['recipient' => $booking->recipient_name];

            if ($handover->fromCaregiver->user_id !== $actor->id) {
                $handover->fromCaregiver->notice(new CareNotice('next_chosen', [...$person, 'caregiver' => $handover->toCaregiver?->display_name], $booking));
            }

            // Penerima baru dikabari kalau catatannya memang sudah bisa dia buka.
            $own = SamePerson::since($booking, $caregiverId);
            if ($own !== null) {
                $own->caregiver->notice(new CareNotice('handover_ready', [...$person, 'caregiver' => $handover->fromCaregiver->display_name], $own));
            }
        });
    }
}
