<?php

namespace App\Actions\Care;

use App\Enums\BookingStatus;
use App\Models\Booking;
use App\Models\DailyReport;
use App\Models\User;
use App\Notifications\CareNotice;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class SaveDailyReport
{
    /** @param  array<string, mixed>  $data  sudah divalidasi */
    public function __invoke(User $author, Booking $booking, array $data, ?UploadedFile $photo = null): DailyReport
    {
        $path = $photo?->store("reports/{$booking->id}", ['disk' => config('filesystems.report_photos')]);

        [$report, $oldPhoto] = DB::transaction(function () use ($author, $booking, $data, $path): array {
            $booking = Booking::query()->lockForUpdate()->findOrFail($booking->id);
            $report = $booking->reports()->whereDate('report_date', $data['report_date'])->first() ?? $booking->reports()->make();
            $wasSerious = $report->incident_severity === 'serious';
            $oldPhoto = $path ? $report->photo_path : null;
            $report->fill($path ? [...$data, 'photo_path' => $path] : $data)->save();

            if ($booking->status === BookingStatus::Confirmed) {
                $booking->update(['status' => BookingStatus::Active]);
                $booking->log(BookingStatus::Active, $author->name, 'first_report');
            }

            if ($report->incident_severity === 'serious' && ! $wasSerious) {
                $booking->seeker->notify(new CareNotice('serious_incident', [
                    'caregiver' => $booking->caregiver->display_name, 'recipient' => $booking->recipient_name,
                ], $booking, urgent: true));
            }

            return [$report, $oldPhoto];
        });

        if ($oldPhoto) {
            Storage::disk(config('filesystems.report_photos'))->delete($oldPhoto);
        }

        return $report;
    }
}
