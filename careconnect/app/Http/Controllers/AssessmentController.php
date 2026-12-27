<?php

namespace App\Http\Controllers;

use App\Enums\Shift;
use App\Enums\Weekday;
use App\Models\Caregiver;
use App\Support\Jakarta;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class AssessmentController extends Controller
{
    public function edit(Request $request): Response
    {
        return Inertia::render('assessment', [
            'assessment' => $request->user()->assessment,
            'caregiver' => $this->wantedCaregiver($request)?->only(['id', 'display_name']),
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'category_id' => ['required', Rule::exists('categories', 'id')->where('active', true)],
            'recipient_name' => ['required', 'string', 'max:120'],
            'recipient_age' => ['nullable', 'integer', 'between:0,110'],
            'relation' => ['required', 'string', 'max:40'],
            'needs' => ['required', 'array', 'min:1'],
            'needs.*' => ['distinct', 'exists:needs,id'],
            'recovery_other' => ['nullable', Rule::requiredIf(in_array('other', (array) $request->input('needs'), true)), 'string', 'max:255'],
            'days' => ['required', 'array', 'min:1'],
            'days.*' => ['distinct', Rule::enum(Weekday::class)],
            'start_time' => ['required', 'date_format:H:i'],
            'hours' => ['required', 'integer', 'between:1,12'],
            'weeks' => ['required', 'integer', 'between:1,12'],
            'start_date' => ['required', 'date_format:Y-m-d', 'after:'.Jakarta::today()->toDateString()],
            'area_id' => ['nullable', 'exists:areas,id'],
            'address' => ['required', 'string', 'max:500'],
            'budget_max' => ['required', 'integer', 'between:0,1000000'],
            'notes' => ['nullable', 'string', 'max:2000'],
        ]);

        $assessment = $request->user()->assessment()->firstOrNew();
        $assessment->fill([
            ...$data, 'days' => Weekday::sort($data['days']), 'shifts' => [Shift::at($data['start_time'])], 'recovery_other' => $data['recovery_other'] ?? '', 'notes' => $data['notes'] ?? '',
        ]);
        // Isian yang sama pun dianggap baru saja dikonfirmasi, lihat User::assessmentForBooking.
        $assessment->setUpdatedAt(now())->save();
        $caregiver = $this->wantedCaregiver($request);

        return $this->done('assessment_saved', $caregiver ? route('bookings.create', $caregiver) : route('matches'));
    }

    /** Pendamping yang tadi mau dipesan (?caregiver=2), supaya keluarga kembali ke sana setelah mengisi. */
    private function wantedCaregiver(Request $request): ?Caregiver
    {
        $caregiver = Caregiver::query()->find($request->integer('caregiver'));

        return $caregiver?->isListed() ? $caregiver : null;
    }
}
