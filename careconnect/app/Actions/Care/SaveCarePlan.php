<?php

namespace App\Actions\Care;

use App\Models\Booking;
use App\Models\CarePlan;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class SaveCarePlan
{
    /** @param  array<string, mixed>  $data  sudah divalidasi */
    public function __invoke(User $author, Booking $booking, array $data): CarePlan
    {
        return DB::transaction(function () use ($author, $booking, $data): CarePlan {
            Booking::query()->lockForUpdate()->findOrFail($booking->id); // dua simpanan bersamaan tidak boleh dapat versi yang sama
            $plan = $booking->carePlan()->firstOrNew();
            $plan->fill([
                'version' => $plan->version + 1,
                'recipient_name' => $data['recipient_name'],
                'recipient_age' => $data['recipient_age'] ?? null,
                'goals' => $data['goals'],
                'updated_by' => $author->name,
                'acknowledged_by' => null, // versi baru harus dibaca ulang pendamping
                'acknowledged_at' => null,
            ])->save();
            $plan->versions()->create([
                'version' => $plan->version, 'goals' => $plan->goals, 'note' => $data['note'] ?? '', 'author_name' => $author->name,
            ]);

            return $plan;
        });
    }
}
