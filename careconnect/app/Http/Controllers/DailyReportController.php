<?php

namespace App\Http\Controllers;

use App\Actions\Care\SaveDailyReport;
use App\Models\Booking;
use App\Models\DailyReport;
use App\Support\Jakarta;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Symfony\Component\HttpFoundation\StreamedResponse;

class DailyReportController extends Controller
{
    /** Satu laporan per tanggal: mengirim ulang tanggal yang sama berarti memperbaruinya. */
    public function store(Request $request, Booking $booking, SaveDailyReport $save): RedirectResponse
    {
        Gate::authorize('report', $booking);
        $data = $request->validate([
            'report_date' => ['required', 'date_format:Y-m-d', 'before_or_equal:'.Jakarta::today()->toDateString()],
            'visit_type' => ['required', Rule::in(['care', 'appointment', 'other'])],
            'mood' => ['required', 'integer', 'between:1,5'],
            'activities' => ['nullable', 'required_without:note', 'string', 'max:2000'],
            'note' => ['nullable', 'string', 'max:2000'],
            'incident_severity' => ['nullable', Rule::in(['minor', 'serious'])],
            'incident_text' => ['nullable', 'required_with:incident_severity', 'string', 'max:2000'],
            'photo' => ['nullable', 'image', 'mimes:jpg,png,webp', 'max:5120'],
        ]);

        $save($request->user(), $booking, [
            ...Arr::except($data, 'photo'),
            'activities' => $data['activities'] ?? '',
            'note' => $data['note'] ?? '',
            'incident_severity' => $data['incident_severity'] ?? null,
            'incident_text' => $data['incident_text'] ?? '',
        ], $request->file('photo'));

        return $this->done('report_saved');
    }

    public function photo(DailyReport $report): StreamedResponse
    {
        Gate::authorize('readCare', $report->booking);
        abort_if($report->photo_path === null, 404);

        return Storage::disk(config('filesystems.report_photos'))
            ->response($report->photo_path, headers: ['Cache-Control' => 'private, max-age=3600']);
    }
}
